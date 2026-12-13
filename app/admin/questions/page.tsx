import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/assessments/auth";
import { assessmentConfig } from "@/lib/assessments/config";
import { database } from "@/lib/assessments/data";
import type { QuestionProposal } from "@/lib/assessments/question-bank";
import { getQuestionBank, questionGroup } from "@/lib/assessments/question-data";
import { isId } from "@/lib/assessments/shared";
import { approveQuestionRequest, decideQuestion, saveQuestion, setQuestionArchived } from "../../assessments/actions";
import { QuestionForm } from "../../assessments/question-form";
import { AdminDashboard } from "../admin-dashboard";
import { StatusMessage } from "../../assessments/ui";

const path = "/admin/questions";
const pageSize = 20;

export default async function AdminQuestionsPage({ searchParams }: {
  searchParams: Promise<{ status?: string; view?: string; kind?: string; q?: string; group?: string; archived?: string; page?: string; edit?: string; add?: string; complete?: string; proposal?: string }>;
}) {
  const settings = assessmentConfig();
  if (!settings) notFound();
  const [account, params] = await Promise.all([requireAdmin(path), searchParams]);
  const reviewing = params.view === "review";
  const page = /^\d{1,5}$/.test(params.page ?? "") ? Math.max(1, Number(params.page)) : 1;

  return (
    <AdminDashboard view="Question bank" home={settings.origin} email={account.email}>
      <div className="assessment-stack">
        <nav aria-label="Question bank" className="assessment-row assessment-wrap">
          <Link href={path} aria-current={!reviewing ? "page" : undefined} className="assessment-button secondary">Published bank</Link>
          <Link href={path + "?view=review"} aria-current={reviewing ? "page" : undefined} className="assessment-button secondary">Mentor proposals</Link>
        </nav>
        <StatusMessage status={params.status} />
        {reviewing ? <ProposalReview page={page} complete={params.complete} proposal={isId(params.proposal) ? params.proposal : undefined} />
          : <ManageBank params={params} page={page} />}
      </div>
    </AdminDashboard>
  );
}

async function ManageBank({ params, page }: {
  params: { kind?: string; q?: string; group?: string; archived?: string; edit?: string; add?: string };
  page: number;
}) {
  const kind = params.kind === "interview" ? "interview" : "quiz";
  const archived = params.archived === "1";
  const query = params.q?.slice(0, 150).trim() || "";
  const group = params.group?.slice(0, 150) || "";
  const { bank } = await getQuestionBank();
  const entries = [...bank.values()].filter((item) => item.entry.kind === kind && item.archived === archived);
  const groups = [...new Set(entries.map(({ entry }) => questionGroup(entry)))];
  const filtered = entries.filter((item) => {
    const { prompt, topic } = item.entry;
    return (!group || !groups.includes(group) || questionGroup(item.entry) === group) &&
      (prompt + " " + topic).toLowerCase().includes(query.toLowerCase());
  });
  const current = Math.min(page, Math.max(1, Math.ceil(filtered.length / pageSize)));
  const visible = filtered.slice((current - 1) * pageSize, current * pageSize);
  const item = params.edit ? bank.get(params.edit) : undefined;
  const editing = item && item.entry.kind === kind && !item.archived ? item : undefined;
  const adding = !archived && params.add === "1";
  const base = new URLSearchParams({ kind });
  if (archived) base.set("archived", "1");
  if (query) base.set("q", query);
  if (group) base.set("group", group);
  if (current > 1) base.set("page", String(current));
  const listUrl = path + "?" + base.toString();
  const plural = kind === "quiz" ? "quiz questions" : "interview questions";

  return (
    <>
      <section className="assessment-card assessment-stack">
        <div className="assessment-heading">
          <h2>{archived ? "Removed questions" : "Published questions"}</h2>
          {!archived ? <Link href={listUrl + "&add=1"} className="assessment-button">Add question</Link> : null}
        </div>
        <nav aria-label="Question type" className="assessment-row assessment-wrap">
          <Link href={path + "?kind=quiz" + (archived ? "&archived=1" : "")} aria-current={kind === "quiz" ? "page" : undefined}
            className="assessment-button secondary">Quiz questions</Link>
          <Link href={path + "?kind=interview" + (archived ? "&archived=1" : "")} aria-current={kind === "interview" ? "page" : undefined}
            className="assessment-button secondary">Interview questions</Link>
        </nav>
        <form action={path} className="assessment-row assessment-wrap">
          <input name="kind" type="hidden" value={kind} />
          {archived ? <input name="archived" type="hidden" value="1" /> : null}
          <label>Search<input name="q" type="search" defaultValue={query} maxLength={150} /></label>
          <label>{kind === "quiz" ? "Difficulty" : "Interview role"}
            <select name="group" defaultValue={group}>
              <option value="">All</option>
              {groups.map((value) => <option key={value}>{value}</option>)}
            </select>
          </label>
          <button className="assessment-button secondary">Filter</button>
          <Link href={path + "?kind=" + kind + (archived ? "" : "&archived=1")}>
            {archived ? "Show published questions" : "Show removed questions"}
          </Link>
        </form>
      </section>
      {editing || adding ? (
        <section className="assessment-card assessment-stack">
          <div className="assessment-heading">
            <h2>{editing ? "Edit question" : kind === "quiz" ? "Add quiz question" : "Add interview question"}</h2>
            <Link href={listUrl}>Close editor</Link>
          </div>
          <QuestionForm key={editing ? editing.id + ":" + editing.version : kind} kind={kind} entry={editing?.entry}
            action={saveQuestion.bind(null, editing?.id ?? null, editing?.version ?? 0)}
            submit={editing ? "Save changes" : "Publish question"} />
        </section>
      ) : null}
      <section className="assessment-card assessment-stack" aria-label="Matching questions">
        <p>{filtered.length} {plural}{query || group ? " match your filters" : ""}</p>
        {visible.map((question) => (
          <div className="assessment-list-row assessment-wrap" key={question.id}>
            <div><strong>{question.entry.prompt}</strong><p>{questionGroup(question.entry)} · {question.entry.topic}</p></div>
            <div className="assessment-row">
              {!archived ? <Link href={listUrl + "&edit=" + encodeURIComponent(question.id)}>Edit</Link> : null}
              <form action={setQuestionArchived.bind(null, question.id, question.version, !archived)}>
                <button className="assessment-button secondary">{archived ? "Restore" : "Remove"}</button>
              </form>
            </div>
          </div>
        ))}
        <QuestionPages url={listUrl} current={current} more={current * pageSize < filtered.length} />
      </section>
    </>
  );
}

async function ProposalReview({ page, complete, proposal }: { page: number; complete?: string; proposal?: string }) {
  const db = database();
  const fields = "id,entry,mentor_email,status";
  const pending = db.from("assessment_question_proposals").select(fields).eq("status", "pending");
  const [proposals, selected] = await Promise.all([
    (proposal ? pending.eq("id", proposal) : pending.order("created_at", { ascending: false }).order("id")
      .range((page - 1) * pageSize, page * pageSize)).returns<QuestionProposal[]>(),
    isId(complete) ? db.from("assessment_question_proposals").select(fields)
      .eq("id", complete).eq("status", "pending").not("assessment_id", "is", null).maybeSingle<QuestionProposal>() : null,
  ]);
  if (proposals.error || selected?.error) throw new Error("Could not load question proposals", { cause: proposals.error ?? selected?.error });
  const data = proposals.data ?? [];
  const request = selected?.data;
  const reviewUrl = path + "?view=review";
  const pageUrl = reviewUrl + (proposal ? "&proposal=" + proposal : page > 1 ? "&page=" + page : "");
  return (
    <section className="assessment-card assessment-stack">
      <h2>Pending review</h2>
      {proposal ? <Link href={reviewUrl}>View all pending proposals</Link> : null}
      {request && "request" in request.entry ? (
        <section className="assessment-card assessment-stack" id="complete-request">
          <div className="assessment-heading">
            <h2>Complete question request</h2>
            <Link href={pageUrl}>Close editor</Link>
          </div>
          <QuestionForm key={request.id} kind={request.entry.kind} prompt={request.entry.prompt}
            action={approveQuestionRequest.bind(null, request.id)} submit="Approve and publish" />
        </section>
      ) : complete !== undefined ? <StatusMessage status="proposal-reviewed" /> : null}
      {!data.length ? <p>{proposal ? "This proposal is no longer pending." : "No pending proposals on this page."}</p> : null}
      {data.slice(0, pageSize).map(({ id, entry, mentor_email }) => "request" in entry ? (
        <div className="assessment-list-row assessment-wrap" key={id}>
          <div><strong>{entry.prompt}</strong><p>{mentor_email} · {entry.kind === "quiz" ? "Quiz request" : "Interview request"}</p></div>
          <div className="assessment-row assessment-wrap">
            <Link className="assessment-button" href={pageUrl + "&complete=" + id + "#complete-request"}>Complete question</Link>
            <form action={decideQuestion.bind(null, id)}>
              <button name="decision" value="rejected" className="assessment-button secondary">Decline</button>
            </form>
          </div>
        </div>
      ) : (
        <details className="assessment-proposal" key={id} open={proposal === id || undefined}>
          <summary>{entry.prompt}</summary>
          <p>{mentor_email} · {questionGroup(entry)} · {entry.topic}</p>
          {entry.kind === "quiz" ? (
            <>
              <ol type="A">
                {entry.options.map((option, index) => <li key={option}>{option}{index === entry.correct ? " (correct)" : ""}</li>)}
              </ol>
              <p className="assessment-written">{entry.explanation}</p>
              <p><a href={entry.source.url}>{entry.source.label}</a></p>
              {entry.learnMore ? <p className="assessment-written">{entry.learnMore}</p> : null}
            </>
          ) : <p className="assessment-written">{entry.notes}</p>}
          {entry.hint ? <p className="assessment-written">Hint · {entry.hint}</p> : null}
          <form action={decideQuestion.bind(null, id)} className="assessment-row assessment-wrap">
            <button name="decision" value="approved" className="assessment-button">Approve and publish</button>
            <button name="decision" value="rejected" className="assessment-button secondary">Decline</button>
          </form>
        </details>
      ))}
      {!proposal ? <QuestionPages url={reviewUrl} current={page} more={data.length > pageSize} /> : null}
    </section>
  );
}

function QuestionPages({ url, current, more }: { url: string; current: number; more: boolean }) {
  function pageUrl(page: number) {
    const params = new URLSearchParams(url.split("?")[1]);
    params.set("page", String(page));
    return path + "?" + params.toString();
  }
  return current > 1 || more ? (
    <nav aria-label="Question pages" className="assessment-row assessment-wrap">
      {current > 1 ? <Link href={pageUrl(current - 1)}>Previous page</Link> : null}
      <span>Page {current}</span>
      {more ? <Link href={pageUrl(current + 1)}>Next page</Link> : null}
    </nav>
  ) : null;
}
