import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAccount } from "@/lib/assessments/auth";
import { assessmentConfig } from "@/lib/assessments/config";
import { database, mentorStatus } from "@/lib/assessments/data";
import type { QuestionProposal } from "@/lib/assessments/question-bank";
import { proposeQuestion } from "../actions";
import { QuestionForm } from "../question-form";
import { AccountHeader, StatusMessage } from "../ui";

const path = "/assessments/questions";
const proposalLabels = { pending: "Awaiting review", approved: "Approved", rejected: "Declined" };
const pageSize = 20;

export default async function ProposeQuestionPage({ searchParams }: {
  searchParams: Promise<{ kind?: string; status?: string; page?: string }>;
}) {
  const settings = assessmentConfig();
  if (!settings) notFound();
  const [account, params] = await Promise.all([requireAccount(path), searchParams]);
  if (account.email === settings.admin || await mentorStatus(account.email) !== "approved") notFound();
  const kind = params.kind === "interview" ? "interview" : "quiz";
  const page = /^\d{1,5}$/.test(params.page ?? "") ? Math.max(1, Number(params.page)) : 1;
  const { data, error } = await database().from("assessment_question_proposals").select("id,entry,status")
    .eq("mentor_email", account.email).order("created_at", { ascending: false }).order("id")
    .range((page - 1) * pageSize, page * pageSize).returns<Omit<QuestionProposal, "mentor_email">[]>();
  if (error) throw new Error("Could not load your question proposals", { cause: error });
  const paginationUrl = path + "?kind=" + kind + "&page=";

  return (
    <div className="assessment-stack">
      <Link href="/assessments">Back to Mentor dashboard</Link>
      <AccountHeader title="Propose a question" email={account.email} />
      <StatusMessage status={params.status} />
      <section className="assessment-card assessment-stack">
        <nav className="assessment-row assessment-wrap" aria-label="Question type">
          <Link href={path} className="assessment-button secondary" aria-current={kind === "quiz" ? "page" : undefined}>Quiz question</Link>
          <Link href={path + "?kind=interview"} className="assessment-button secondary" aria-current={kind === "interview" ? "page" : undefined}>Interview question</Link>
        </nav>
        <p>Approved questions join the shared bank and become available to all mentors.</p>
        <QuestionForm key={kind} kind={kind} action={proposeQuestion} submit="Send for review" />
      </section>
      <section className="assessment-card assessment-stack">
        <h2>Your proposals</h2>
        {data.length ? data.slice(0, pageSize).map(({ id, entry, status }) => (
          <div className="assessment-list-row assessment-wrap" key={id}>
            <strong>{entry.prompt}</strong><span>{proposalLabels[status]}</span>
          </div>
        )) : <p>No proposals on this page.</p>}
        {page > 1 || data.length > pageSize ? (
          <nav className="assessment-row assessment-wrap" aria-label="Your proposal pages">
            {page > 1 ? <Link href={paginationUrl + (page - 1)}>Previous page</Link> : null}
            <span>Page {page}</span>
            {data.length > pageSize ? <Link href={paginationUrl + (page + 1)}>Next page</Link> : null}
          </nav>
        ) : null}
      </section>
    </div>
  );
}
