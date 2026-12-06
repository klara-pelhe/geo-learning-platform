"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { assessmentEmailCookie, assessmentReturnCookie, authClient, localReturnPath, requireAccount } from "@/lib/assessments/auth";
import { assessmentConfig } from "@/lib/assessments/config";
import { database, getAssessment, getInvite, mentorStatus, snapshotQuestions } from "@/lib/assessments/data";
import { deliverNotification } from "@/lib/assessments/notifications";
import { hasExpired, isId, questionLimit, readEmail, responseLimit, textField } from "@/lib/assessments/shared";

function config() {
  const settings = assessmentConfig();
  if (!settings) throw new Error("Assessments are not configured");
  return settings;
}

function finish(path: string, status: string): never {
  redirect(path + (path.includes("?") ? "&" : "?") + "status=" + encodeURIComponent(status));
}

async function requireMentor() {
  const account = await requireAccount();
  if (await mentorStatus(account.email) !== "approved") finish("/assessments", "denied");
  return account;
}

async function requireAdmin() {
  const account = await requireAccount("/assessments/admin");
  if (!account.admin) finish("/assessments", "denied");
  return account;
}

export async function sendSignIn(form: FormData) {
  const next = localReturnPath(form.get("next"));
  const path = "/assessments/sign-in?next=" + encodeURIComponent(next);
  const email = readEmail(form.get("email"));
  if (!email) finish(path, "invalid-email");

  if (next.startsWith("/assessments/invite/")) {
    const invite = await getInvite(next.split("/").at(-1)!);
    if (!invite || invite.candidate_email !== email || invite.revoked_at ||
        (!invite.candidate_id && hasExpired(invite.expires_at))) {
      finish(path, "invalid-invite");
    }
  }

  const client = await authClient();
  const callback = new URL("/assessments/auth/callback", config().origin);
  const { error } = await client.auth.signInWithOtp({ email, options: { emailRedirectTo: callback.toString() } });
  if (error) finish(path, "sign-in-failed");
  const store = await cookies();
  const options = {
    path: "/assessments",
    httpOnly: true,
    sameSite: "lax" as const,
    secure: callback.protocol === "https:",
    maxAge: 60 * 60,
  };
  store.set(assessmentReturnCookie, next, options);
  store.set(assessmentEmailCookie, email, options);
  finish(path, "check-email");
}

export async function verifySignInCode(form: FormData) {
  const store = await cookies();
  const next = localReturnPath(store.get(assessmentReturnCookie)?.value);
  const path = "/assessments/sign-in?next=" + encodeURIComponent(next);
  const email = readEmail(store.get(assessmentEmailCookie)?.value ?? null);
  if (!email) finish(path, "request-code");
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

export async function applyToMentor(form: FormData) {
  const account = await requireAccount();
  const note = textField(form, "application", 1200);
  if (!note) finish("/assessments", "invalid-application");
  const { admin, origin } = config();
  const { data: mail, error } = await database().rpc("assessment_apply", {
    p_email: account.email, p_application: note, p_admin: admin, p_url: origin + "/assessments/admin",
  });
  if (error) finish("/assessments", "save-failed");
  if (mail) await deliverNotification(mail, admin);
  finish("/assessments", "application-sent");
}

export async function decideMentor(form: FormData) {
  const admin = await requireAdmin();
  const path = "/assessments/admin";
  const email = readEmail(form.get("email"));
  const decision = form.get("decision");
  if (!email || typeof decision !== "string" || !["invite", "approved", "rejected", "revoked"].includes(decision)) {
    finish(path, "invalid-mentor");
  }
  const { data: mail, error } = await database().rpc("assessment_decide_mentor", {
    p_email: email, p_decision: decision, p_admin: admin.email, p_url: config().origin + "/assessments",
  });
  if (error) finish(path, "save-failed");
  const sent = !mail || await deliverNotification(mail, admin.email);
  finish(path, sent ? "mentor-updated" : "notification-pending");
}

export async function createAssessment(form: FormData) {
  const mentor = await requireMentor();
  const kind = form.get("kind");
  const title = textField(form, "title", 120);
  const selected = [...new Set(form.getAll("question"))].filter((id): id is string => typeof id === "string");
  if ((kind !== "quiz" && kind !== "interview") || !title || !selected.length || selected.length > questionLimit) {
    finish("/assessments", "invalid-assessment");
  }
  const questions = snapshotQuestions(kind, selected);
  if (questions.length !== selected.length) finish("/assessments", "invalid-assessment");
  const { error } = await database().from("assessments").insert({ mentor_email: mentor.email, kind, title, questions });
  finish("/assessments", error ? "save-failed" : "assessment-created");
}

export async function inviteCandidate(form: FormData) {
  const mentor = await requireMentor();
  const id = form.get("assessment");
  const email = readEmail(form.get("email"));
  if (!isId(id) || !email) finish("/assessments", "invalid-invitation");
  const { data: invite, error } = await database().rpc("assessment_create_invite", {
    p_assessment: id, p_mentor: mentor.email, p_email: email, p_url: config().origin,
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
  const name = textField(form, "name", 100);
  if (!name) finish(path, "invalid-name");
  const { data, error } = await database().rpc("assessment_accept_invite", {
    p_id: id, p_user: account.id, p_email: account.email, p_name: name,
  });
  finish(path, error || !data ? "invitation-unavailable" : "accepted");
}

export async function submitAssessment(form: FormData) {
  const id = form.get("id");
  if (!isId(id)) redirect("/assessments");
  const path = "/assessments/invite/" + id;
  const account = await requireAccount(path);
  const invite = await getInvite(id);
  if (!invite || invite.candidate_id !== account.id || invite.revoked_at) finish(path, "invitation-unavailable");
  if (invite.submitted_at) finish(path, "submitted");
  const assessment = await getAssessment(invite.assessment_id);
  const answers: Record<string, string> = {};
  let score = 0;
  for (const question of assessment.questions) {
    const answer = textField(form, "answer/" + question.id, responseLimit);
    if (!answer) finish(path, "invalid-response");
    if ("options" in question) {
      if (!question.options.some((_, index) => String(index) === answer)) finish(path, "invalid-response");
      if (Number(answer) === question.correct) score++;
    }
    answers[question.id] = answer;
  }

  const settings = config();
  const { data: recipient, error } = await database().rpc("assessment_submit", {
    p_id: id, p_user: account.id, p_answers: answers, p_score: assessment.kind === "quiz" ? score : null,
    p_admin: settings.admin, p_url: settings.origin,
  });
  if (error) finish(path, "save-failed");
  if (recipient) await deliverNotification("assessment-completed/" + id, recipient);
  finish(path, "submitted");
}

export async function retryNotification(form: FormData) {
  const account = await requireAccount();
  const path = account.admin && form.get("admin") === "true" ? "/assessments/admin" : "/assessments";
  if (!account.admin && await mentorStatus(account.email) !== "approved") finish(path, "denied");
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
