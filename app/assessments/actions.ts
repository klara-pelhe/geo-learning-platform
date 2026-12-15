"use server";

import { validResponse } from "@/lib/quiz-format";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { interviews } from "@/lib/interviews";
import { levels, topics } from "@/lib/quiz-schema";
import {
  assessmentEmailCookie, assessmentReturnCookie, authClient, localReturnPath, requireAccount, requireAdmin, requireAdminHost,
} from "@/lib/assessments/auth";
import { assessmentConfig } from "@/lib/assessments/config";
import { database, getMentorAssessment, getInvite, mentorStatus } from "@/lib/assessments/data";
import { getQuestionBank, snapshotQuestions } from "@/lib/assessments/question-data";
import type { QuestionDraft } from "@/lib/assessments/question-bank";
import { deliverNotification } from "@/lib/assessments/notifications";
import { assessmentEditPath, hasExpired, isId, questionLimit, questionRequestLimit, readEmail, responseLimit, textField } from "@/lib/assessments/shared";

function config() {
  const settings = assessmentConfig();
  if (!settings) throw new Error("Assessments are not configured");
  return settings;
}

function finish(path: string, status: string): never {
  redirect(path + (path.includes("?") ? "&" : "?") + "status=" + encodeURIComponent(status));
}

async function requireMentor(next?: string) {
  const account = await requireAccount(next);
  if (account.email === config().admin || await mentorStatus(account.email) !== "approved") finish("/assessments", "denied");
  return account;
}

function signInPath(next: string) {
  return "/assessments/sign-in?next=" + encodeURIComponent(next);
}

async function canVerifyInvitation(path: string, email: string) {
  const invite = await getInvite(path.split("/").at(-1)!);
  return invite && invite.candidate_email === email && !invite.revoked_at &&
    (invite.candidate_id || !hasExpired(invite.expires_at));
}

export async function sendSignIn(form: FormData) {
  const next = localReturnPath(form.get("next"));
  const path = signInPath(next);
  const email = readEmail(form.get("email"));
  if (!email) finish(path, "invalid-email");
  if (next.startsWith("/assessments/invite/")) {
    if (!await canVerifyInvitation(next, email)) finish(path, "invalid-invite");
  } else if (email === config().admin) {
    finish(path, "sign-in-failed");
  }
  const { origin } = config();
  const client = await authClient();
  const { error } = await client.auth.signInWithOtp({
    email,
    options: { emailRedirectTo: origin + "/assessments/auth/callback" },
  });
  if (error) finish(path, "sign-in-failed");
  const store = await cookies();
  const options = {
    path: "/assessments",
    httpOnly: true,
    sameSite: "lax" as const,
    secure: origin.startsWith("https:"),
    maxAge: 60 * 60,
  };
  store.set(assessmentReturnCookie, next, options);
  store.set(assessmentEmailCookie, email, options);
  finish(path, "check-email");
}

export async function verifySignInCode(form: FormData) {
  const store = await cookies();
  const next = localReturnPath(store.get(assessmentReturnCookie)?.value);
  const path = signInPath(next);
  const email = readEmail(store.get(assessmentEmailCookie)?.value ?? null);
  if (!email) finish(path, "request-code");
  if (next.startsWith("/assessments/invite/")) {
    if (!await canVerifyInvitation(next, email)) finish(path, "invalid-invite");
  } else if (email === config().admin) {
    finish(path, "request-code");
  }
  const token = textField(form, "code", 10);
  if (!token || !/^\d{6,10}$/.test(token)) finish(path, "invalid-code");

  const client = await authClient();
  const { error } = await client.auth.verifyOtp({ email, token, type: "email" });
  if (error) finish(path, "invalid-code");
  const expired = { path: "/assessments", maxAge: 0 };
  store.set(assessmentReturnCookie, "", expired);
  store.set(assessmentEmailCookie, "", expired);
  redirect(next);
}

export async function signOut() {
  const client = await authClient();
  await client.auth.signOut({ scope: "local" });
  redirect("/assessments");
}

export async function signOutAdmin() {
  await requireAdminHost();
  const client = await authClient(true);
  await client.auth.signOut({ scope: "local" });
  redirect("/admin/sign-in");
}

export async function switchCandidateEmail(id: string) {
  if (!isId(id)) redirect("/assessments");
  const client = await authClient();
  await client.auth.signOut({ scope: "local" });
  redirect("/assessments/invite/" + id);
}

export async function applyToMentor(form: FormData) {
  const account = await requireAccount();
  const note = textField(form, "application", 1200);
  if (!note) finish("/assessments", "invalid-application");
  const { admin, adminOrigin } = config();
  if (account.email === admin) finish("/assessments", "denied");
  const { data: mail, error } = await database().rpc("assessment_apply", {
    p_email: account.email, p_application: note, p_admin: admin, p_url: adminOrigin + "/admin",
  });
  if (error) finish("/assessments", "save-failed");
  if (mail) await deliverNotification(mail, admin);
  finish("/assessments", "application-sent");
}

export async function decideMentor(form: FormData) {
  const admin = await requireAdmin();
  const email = readEmail(form.get("email"));
  const decision = form.get("decision");
  const path = decision === "invite" || decision === "revoked" ? "/admin?view=mentors" : "/admin";
  if (!email || email === admin.email || typeof decision !== "string" ||
      !["invite", "approved", "rejected", "revoked"].includes(decision)) {
    finish(path, "invalid-mentor");
  }
  const { data: mail, error } = await database().rpc("assessment_decide_mentor", {
    p_email: email, p_decision: decision, p_admin: admin.email, p_url: config().origin + "/assessments",
  });
  if (error) finish(path, "save-failed");
  const sent = !mail || await deliverNotification(mail, admin.email);
  finish(path, sent ? "mentor-updated" : "notification-pending");
}

export async function saveAssessment(id: string | null, version: number, _status: string, form: FormData) {
  const mentor = await requireMentor(isId(id) ? assessmentEditPath(id) : undefined);
  const kind = form.get("kind");
  const title = textField(form, "title", 120);
  const selected = [...new Set(form.getAll("question"))].filter((id): id is string => typeof id === "string");
  if ((kind !== "quiz" && kind !== "interview") || !title || !selected.length || selected.length > questionLimit) {
    return "invalid-assessment";
  }
  const requestFields = form.getAll("request");
  if (requestFields.some((value) => typeof value !== "string" || value.trim().length > 2000)) return "invalid-request";
  const requests = requestFields.filter((value): value is string => typeof value === "string")
    .map((prompt) => prompt.trim()).filter(Boolean).map((prompt) => ({ kind, prompt, request: true }));
  if (requests.length > questionRequestLimit) return "request-limit";
  const saved = isId(id) ? await getMentorAssessment(id, mentor.email) : null;
  if (id !== null) {
    if (!saved || saved.kind !== kind) return "assessment-unavailable";
    if (saved.version !== version) return "assessment-stale";
  }
  const questions = await snapshotQuestions(kind, selected, saved?.questions);
  if (questions.length !== selected.length) return "questions-unavailable";
  const { data, error } = await database().rpc("assessment_save", {
    p_mentor: mentor.email, p_title: title, p_questions: questions, p_kind: kind,
    p_id: saved?.id ?? null, p_version: saved?.version ?? 0, p_requests: requests,
  });
  if (error) return "save-failed";
  if (data !== "saved") return typeof data === "string" ? data : "save-failed";
  if (requests.length) {
    revalidatePath(adminQuestions);
    revalidatePath(mentorQuestions);
    finish("/assessments", "assessment-saved-with-requests");
  }
  finish("/assessments", saved ? "assessment-updated" : "assessment-created");
}

const adminQuestions = "/admin/questions";
const mentorQuestions = "/assessments/questions";

function optionalText(form: FormData, name: string, max: number) {
  const raw = form.get(name);
  if (raw === null || raw === "") return undefined;
  const text = typeof raw === "string" ? raw.trim() : null;
  return text !== null && text.length <= max ? text || undefined : null;
}

function readQuestion(form: FormData, previous?: QuestionDraft): QuestionDraft | null {
  const kind = form.get("kind");
  const prompt = textField(form, "prompt", 2000);
  const hint = optionalText(form, "hint", 2000);
  const topic = textField(form, "topic", 150);
  if (!prompt || !topic || hint === null) return null;
  if (kind === "interview") {
    const role = interviews.find(({ id }) => id === form.get("roleId"));
    const notes = textField(form, "notes", 8000);
    return role && notes ? { kind, roleId: role.id, topic, prompt, hint, notes } : null;
  }
  const level = levels.find(({ id }) => id === form.get("level"));
  const quizTopic = topics.find((value) => value === topic);
  const quiz = previous?.kind === "quiz" ? previous : undefined;
  const interaction = quiz?.interaction;
  const context = optionalText(form, "context", 2000);
  const count = quiz?.options.length ?? 4;
  const options = Array.from({ length: count }, (_, i) => textField(form, "option" + i, 1000) ?? "");
  const raw = textField(form, "correct", 5);
  if (!raw || context === null || options.includes("")) return null;
  const correct = Number(raw);
  if (!validResponse({ options, interaction }, correct) || String(correct) !== raw) return null;
  if (interaction?.type === "boolean" && options.join("|") !== "True|False") return null;
  const explanation = textField(form, "explanation", 8000);
  const learnMore = optionalText(form, "learnMore", 8000);
  const label = textField(form, "sourceLabel", 250);
  const url = textField(form, "sourceUrl", 2000);
  if (kind !== "quiz" || !level || !quizTopic || !explanation ||
      learnMore === null || !label || !url || new Set(options.map(value => value.toLowerCase())).size !== count) return null;
  const sourceUrl = URL.parse(url);
  if (!sourceUrl || !["http:", "https:"].includes(sourceUrl.protocol)) return null;
  return { kind, level: level.id, topic: quizTopic, prompt, hint, options, correct, interaction, context, explanation, learnMore, source: { label, url } };
}

export async function proposeQuestion(form: FormData) {
  const mentor = await requireMentor(mentorQuestions);
  const path = mentorQuestions + (form.get("kind") === "interview" ? "?kind=interview" : "");
  const entry = readQuestion(form);
  if (!entry) finish(path, "invalid-question");
  const { error } = await database().rpc("assessment_propose_question", { p_mentor: mentor.email, p_entry: entry });
  revalidatePath(adminQuestions);
  finish(path, error ? "save-failed" : "question-proposed");
}

export async function saveQuestion(id: string | null, version: number, form: FormData) {
  await requireAdmin(adminQuestions);
  const kind = form.get("kind") === "interview" ? "interview" : "quiz";
  const path = adminQuestions + "?kind=" + kind;
  const editPath = path + (id ? "&edit=" + encodeURIComponent(id) : "&add=1");
  const item = id ? (await getQuestionBank()).bank.get(id) : undefined;
  const entry = readQuestion(form, item?.entry);
  if (!entry) finish(editPath, "invalid-question");
  const db = database();
  if (id) {
    if (!item || item.version !== version || item.archived || item.entry.kind !== entry.kind) finish(path, "question-stale");
    if (version > 0) {
      const { data, error } = await db.from("assessment_question_bank").update({ entry, version: version + 1 })
        .eq("id", id).eq("version", version).select("id").maybeSingle();
      if (error || !data) finish(editPath, error ? "save-failed" : "question-stale");
    } else {
      const { error } = await db.from("assessment_question_bank").insert({ id, entry });
      if (error) finish(editPath, error.code === "23505" ? "question-stale" : "save-failed");
    }
  } else {
    const { error } = await db.from("assessment_question_bank").insert({ id: crypto.randomUUID(), entry });
    if (error) finish(editPath, "save-failed");
  }
  revalidatePath("/");
  revalidatePath("/assessments");
  finish(path, "question-saved");
}

export async function setQuestionArchived(id: string, version: number, archived: boolean) {
  await requireAdmin(adminQuestions);
  const { bank } = await getQuestionBank();
  const item = bank.get(id);
  if (!item) finish(adminQuestions, "question-stale");
  const path = adminQuestions + "?kind=" + item.entry.kind + (archived ? "" : "&archived=1");
  if (item.version !== version || item.archived === archived) finish(path, "question-stale");
  const db = database();
  if (version > 0) {
    const { data, error } = await db.from("assessment_question_bank").update({ archived, version: version + 1 })
      .eq("id", id).eq("version", version).select("id").maybeSingle();
    if (error || !data) finish(path, error ? "save-failed" : "question-stale");
  } else {
    const { error } = await db.from("assessment_question_bank").insert({ id, entry: item.entry, archived });
    if (error) finish(path, error.code === "23505" ? "question-stale" : "save-failed");
  }
  revalidatePath("/");
  revalidatePath("/assessments");
  finish(path, archived ? "question-removed" : "question-restored");
}

export async function decideQuestion(id: string, form: FormData) {
  await requireAdmin(adminQuestions);
  const path = adminQuestions + "?view=review";
  const decision = form.get("decision");
  if (!isId(id) || (decision !== "approved" && decision !== "rejected")) finish(path, "invalid-question");
  const { data, error } = await database().rpc("assessment_decide_question", { p_id: id, p_decision: decision });
  if (error || !data) finish(path, error ? "save-failed" : "proposal-reviewed");
  refreshQuestionProposals(decision === "approved");
  finish(path, decision === "approved" ? "question-approved" : "question-rejected");
}

function refreshQuestionProposals(published: boolean) {
  if (published) revalidatePath("/");
  revalidatePath("/assessments");
  revalidatePath(mentorQuestions);
}

export async function approveQuestionRequest(id: string, form: FormData) {
  await requireAdmin(adminQuestions);
  const path = adminQuestions + "?view=review";
  if (!isId(id)) finish(path, "invalid-question");
  const entry = readQuestion(form);
  const editor = path + "&complete=" + id;
  if (!entry) finish(editor, "invalid-question");
  const { data, error } = await database().rpc("assessment_approve_question_request", { p_id: id, p_entry: entry });
  if (error) finish(editor, "save-failed");
  if (!data) finish(path, "proposal-reviewed");
  refreshQuestionProposals(true);
  finish(path, "question-approved");
}

export async function inviteCandidate(form: FormData) {
  const mentor = await requireMentor();
  const id = form.get("assessment");
  const email = readEmail(form.get("email"));
  const name = optionalText(form, "name", 100);
  if (!isId(id) || !email || name === null) finish("/assessments", "invalid-invitation");
  const { data: invite, error } = await database().rpc("assessment_create_invite", {
    p_assessment: id, p_mentor: mentor.email, p_email: email, p_url: config().origin, p_name: name ?? null,
  });
  if (error || !invite) finish("/assessments", "save-failed");
  const sent = await deliverNotification("candidate-invite/" + invite, mentor.email);
  finish("/assessments", sent ? "invitation-sent" : "invitation-created");
}

export async function revokeInvitation(form: FormData) {
  const mentor = await requireMentor();
  const id = form.get("id");
  if (!isId(id)) finish("/assessments", "invalid-invitation");
  const { data, error } = await database().from("assessment_invites").update({ revoked_at: new Date().toISOString() })
    .eq("id", id).eq("mentor_email", mentor.email).is("candidate_id", null).is("revoked_at", null)
    .select("id").maybeSingle();
  finish("/assessments", error || !data ? "invitation-unavailable" : "invitation-revoked");
}

export async function acceptInvite(form: FormData) {
  const id = form.get("id");
  if (!isId(id)) redirect("/assessments");
  const path = "/assessments/invite/" + id;
  const account = await requireAccount(path);
  const { data, error } = await database().rpc("assessment_accept_invite", {
    p_id: id, p_user: account.id, p_email: account.email,
  });
  finish(path, error || !data ? "invitation-unavailable" : "accepted");
}

export async function submitAssessment(form: FormData) {
  const id = form.get("id");
  if (!isId(id)) redirect("/assessments");
  const path = "/assessments/invite/" + id;
  const account = await requireAccount(path);
  const invite = await getInvite(id);
  if (!invite || invite.candidate_id !== account.id || invite.candidate_email !== account.email || invite.revoked_at) {
    finish(path, "invitation-unavailable");
  }
  if (invite.submitted_at) finish(path, "submitted");
  const assessment = invite.assessment_snapshot;
  const answers: Record<string, string> = {};
  let score = 0;
  for (const question of assessment.questions) {
    const answer = textField(form, "answer/" + question.id, responseLimit);
    if (!answer) finish(path, "invalid-response");
    if ("options" in question) {
      if (String(Number(answer)) !== answer || !validResponse(question, Number(answer))) finish(path, "invalid-response");
      if (Number(answer) === question.correct) score++;
    }
    answers[question.id] = answer;
  }

  const settings = config();
  const { data: recipient, error } = await database().rpc("assessment_submit", {
    p_id: id, p_user: account.id, p_answers: answers, p_score: assessment.kind === "quiz" ? score : null,
    p_email: account.email, p_admin: settings.admin, p_url: settings.origin, p_admin_url: settings.adminOrigin,
  });
  if (error) finish(path, "save-failed");
  if (recipient) await deliverNotification("assessment-completed/" + id, recipient);
  finish(path, recipient ? "submitted" : "invitation-unavailable");
}

export async function retryNotification(form: FormData) {
  const account = await requireMentor();
  const path = "/assessments";
  const id = textField(form, "id", 150);
  if (!id) finish(path, "notification-pending");
  if (id.startsWith("candidate-invite/")) {
    const inviteId = id.slice("candidate-invite/".length);
    const invite = isId(inviteId) ? await getInvite(inviteId) : null;
    if (!invite || invite.mentor_email !== account.email || invite.revoked_at ||
        invite.candidate_id || hasExpired(invite.expires_at)) {
      finish(path, "invitation-unavailable");
    }
  }
  const sent = await deliverNotification(id, account.email);
  finish(path, sent ? "notification-sent" : "notification-pending");
}

export async function retryAdminNotification(form: FormData) {
  const account = await requireAdmin();
  const id = textField(form, "id", 150);
  const sent = id && await deliverNotification(id, account.email);
  finish("/admin", sent ? "notification-sent" : "notification-pending");
}
