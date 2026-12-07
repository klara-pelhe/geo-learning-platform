import "server-only";

import { clusters } from "@/lib/quiz-schema";
import { database, type Mentor } from "./data";
import { getQuestionBank } from "./question-data";
import type { QuestionProposal } from "./question-bank";
import type { AssessmentKind, AssessmentQuestion } from "./shared";

type Database = ReturnType<typeof database>;
type QueryResult<T> = { data: T | null; error: unknown };
type CountResult = { count: number | null; error: unknown };
type Dated = { id: string; mentor_email: string; created_at: string };
type AssessmentEvent = Dated & { title: string };
type InvitationEvent = Dated & { assessments: { title: string } | null };
type Proposal = Pick<QuestionProposal, "id" | "mentor_email" | "status"> & { topic: string; created_at: string };

export type DashboardMentor = Mentor & { created_at: string; decided_at: string | null };
export type DashboardActivity = { id: string; email: string; date: string; action: string; context: string; href?: string };
type Submission = {
  id: string; candidate_email: string; candidate_name: string | null; mentor_email: string; submitted_at: string;
  score: number | null; assessments: { title: string; kind: AssessmentKind; questions: AssessmentQuestion[] };
};

export const submissionsPerPage = 20;
export const mentorsPerPage = 20;
const testTitle = "[test]%";
const mentorsFields = "email,status,application,created_at,decided_at";
const proposalFields = "id,mentor_email,status,topic:entry->>topic,created_at";

function rows<T>(result: QueryResult<T[]>) {
  if (result.error) throw new Error("Could not load admin dashboard records", { cause: result.error });
  return result.data ?? [];
}

function count(result: CountResult) {
  if (result.error) throw new Error("Could not count admin dashboard records", { cause: result.error });
  return result.count ?? 0;
}

async function collect<T>(page: (from: number, to: number) => PromiseLike<QueryResult<T[]>>) {
  const pageSize = 500;
  const result: T[] = [];
  for (let from = 0; ; from += pageSize) {
    const batch = rows(await page(from, from + pageSize - 1));
    result.push(...batch);
    if (batch.length < pageSize) return result;
  }
}

function submissionsQuery(db: Database, test: boolean, head = false) {
  const fields = head ? "id,assessments!inner(title)"
    : "id,candidate_email,candidate_name,mentor_email,submitted_at,score,assessments!inner(title,kind,questions)";
  const query = db.from("assessment_invites").select(fields, { count: head ? "exact" : undefined, head })
    .not("submitted_at", "is", null);
  return test ? query.ilike("assessments.title", testTitle) : query.not("assessments.title", "ilike", testTitle);
}

export async function dashboardSubmissions(db: Database, test: boolean, page: number, limit = submissionsPerPage) {
  const start = (page - 1) * limit;
  const result = rows(await submissionsQuery(db, test)
    .order("submitted_at", { ascending: false }).order("id").range(start, start + limit).returns<Submission[]>());
  return { items: result.slice(0, limit), more: result.length > limit };
}

export async function dashboardActivity(db: Database, limit: number, email?: string) {
  const list = (table: string, fields: string) => {
    const query = db.from(table).select(fields).order("created_at", { ascending: false }).order("id").limit(limit);
    return email ? query.eq("mentor_email", email) : query;
  };
  const [assessments, invites, proposals] = await Promise.all([
    list("assessments", "id,mentor_email,title,created_at").returns<AssessmentEvent[]>(),
    list("assessment_invites", "id,mentor_email,assessments(title),created_at").returns<InvitationEvent[]>(),
    list("assessment_question_proposals", proposalFields).returns<Proposal[]>(),
  ]);
  const events: DashboardActivity[] = [
    ...rows(assessments).map((item) => ({ id: "assessment/" + item.id, email: item.mentor_email,
      date: item.created_at, action: "Created an assessment", context: item.title })),
    ...rows(invites).map((item) => ({ id: "invitation/" + item.id, email: item.mentor_email,
      date: item.created_at, action: "Invited a candidate", context: item.assessments?.title ?? "Assessment" })),
    ...rows(proposals).map((item) => ({ id: "proposal/" + item.id, email: item.mentor_email,
      date: item.created_at, action: "Submitted a question proposal",
      context: item.topic + " · " + proposalStatus[item.status],
      href: item.status === "pending" ? "/admin/questions?view=review&proposal=" + item.id : undefined })),
  ];
  return events.sort((a, b) => Date.parse(b.date) - Date.parse(a.date) || a.id.localeCompare(b.id)).slice(0, limit);
}

const proposalStatus = { pending: "Pending review", approved: "Approved", rejected: "Declined" };

function activityRows<T>(db: Database, table: string, fields: string, filter: { emails: string[] } | { since: string }) {
  return collect<T>((from, to) => {
    const query = db.from(table).select(fields).order("id").range(from, to);
    return ("emails" in filter ? query.in("mentor_email", filter.emails) : query.gte("created_at", filter.since)).returns<T[]>();
  });
}

const activityTables = ["assessments", "assessment_invites", "assessment_question_proposals"];

export async function dashboardOverview(db: Database, now: Date) {
  const since = (days: number) => new Date(now.getTime() - days * 86_400_000).toISOString();
  const [applications, proposals, proposalCount, recentSubmissions, openInvites, activity, contributions, { bank }] = await Promise.all([
    collect<DashboardMentor>((from, to) => db.from("assessment_mentors").select(mentorsFields)
      .eq("status", "pending").order("created_at").order("email").range(from, to).returns<DashboardMentor[]>()),
    db.from("assessment_question_proposals").select(proposalFields).eq("status", "pending")
      .order("created_at").order("id").limit(5).returns<Proposal[]>(),
    db.from("assessment_question_proposals").select("id", { count: "exact", head: true }).eq("status", "pending"),
    submissionsQuery(db, false, true).gte("submitted_at", since(7)),
    db.from("assessment_invites").select("id", { count: "exact", head: true }).is("candidate_id", null)
      .is("revoked_at", null).gt("expires_at", now.toISOString()),
    dashboardActivity(db, 5),
    Promise.all(activityTables.map((table) => activityRows<{ mentor_email: string }>(db, table, "mentor_email", { since: since(30) }))),
    getQuestionBank(),
  ]);
  const coverage = new Map(clusters.map(({ id }) => [id, 0]));
  for (const { archived, entry } of bank.values()) {
    if (!archived && entry.kind === "quiz") coverage.set(entry.topic, (coverage.get(entry.topic) ?? 0) + 1);
  }
  return {
    applications, proposals: rows(proposals), proposalCount: count(proposalCount), recentSubmissions: count(recentSubmissions),
    openInvites: count(openInvites), activity, contributors: new Set(contributions.flat().map(({ mentor_email }) => mentor_email)).size,
    coverage: [...coverage],
  };
}

type MentorActivityRow = Pick<Dated, "mentor_email" | "created_at">;
type MentorInvitationRow = MentorActivityRow & { submitted_at: string | null; assessments: { title: string } | null };

export async function dashboardMentors(db: Database, page: number, email: string | null) {
  const start = (page - 1) * mentorsPerPage;
  const [directory, selected] = await Promise.all([
    db.from("assessment_mentors").select(mentorsFields).order("email").range(start, start + mentorsPerPage).returns<DashboardMentor[]>(),
    email ? db.from("assessment_mentors").select(mentorsFields).eq("email", email).maybeSingle<DashboardMentor>() : null,
  ]);
  if (selected?.error) throw new Error("Could not load mentor activity", { cause: selected.error });
  const result = rows(directory);
  const visible = result.slice(0, mentorsPerPage);
  const filter = { emails: visible.map((mentor) => mentor.email) };
  const [assessments, invites, proposals, timeline] = await Promise.all([
    visible.length ? activityRows<MentorActivityRow>(db, "assessments", "mentor_email,created_at", filter) : [],
    visible.length ? activityRows<MentorInvitationRow>(db, "assessment_invites", "mentor_email,created_at,submitted_at,assessments(title)", filter) : [],
    visible.length ? activityRows<MentorActivityRow>(db, "assessment_question_proposals", "mentor_email,created_at", filter) : [],
    selected?.data ? dashboardActivity(db, 20, selected.data.email) : [],
  ]);
  const people = visible.map((mentor) => {
    const authored = proposals.filter((item) => item.mentor_email === mentor.email);
    const assigned = invites.filter((item) => item.mentor_email === mentor.email);
    const latest = [
      ...assessments.filter((item) => item.mentor_email === mentor.email).map((item) => ({ date: item.created_at, action: "Created an assessment" })),
      ...assigned.map((item) => ({ date: item.created_at, action: "Invited a candidate" })),
      ...authored.map((item) => ({ date: item.created_at, action: "Submitted a question proposal" })),
    ].reduce<{ date: string; action: string } | null>((last, event) => !last || Date.parse(event.date) > Date.parse(last.date) ? event : last, null);
    return { ...mentor, latest, proposals: authored.length,
      submissions: assigned.filter((item) => item.submitted_at && !/^\[test\]/i.test(item.assessments?.title ?? "")).length };
  });
  return { people, more: result.length > mentorsPerPage, selected: selected?.data, timeline };
}

export async function dashboardMail(db: Database, email: string) {
  return rows(await db.from("assessment_mail").select("id,recipient,subject").eq("owner_email", email)
    .is("sent_at", null).order("created_at", { ascending: false }).returns<{ id: string; recipient: string; subject: string }[]>());
}
