"use client";

import Link from "next/link";
import { useActionState, useDeferredValue, useRef, useState } from "react";
import { proposalLabels, type QuestionRequestSummary } from "@/lib/assessments/question-bank";
import { questionLimit, questionRequestLimit, type AssessmentKind, type QuestionChoice } from "@/lib/assessments/shared";
import { saveAssessment } from "./actions";
import { StatusMessage } from "./ui";

type SavedAssessment = {
  id: string;
  title: string;
  kind: AssessmentKind;
  version: number;
  questions: Omit<QuestionChoice, "group">[];
};

function QuestionRequests({ sent }: { sent: QuestionRequestSummary[] }) {
  const remaining = Math.max(0, questionRequestLimit - sent.length);
  const [drafts, setDrafts] = useState(remaining ? [""] : []);
  const focusIndex = useRef(-1);
  const filled = drafts.filter((value) => value.trim()).length;
  return (
    <details className="assessment-proposal">
      <summary>Request new questions ({sent.length + filled} of {questionRequestLimit})</summary>
      <div className="assessment-stack">
        {remaining ? <p>Enter one question per field. Saving the assessment sends these requests for super-admin review.</p>
          : <p>This assessment has reached its limit of {questionRequestLimit} requests.</p>}
        {sent.length ? (
          <ul className="assessment-stack" aria-label="Sent requests">
            {sent.map(({ id, prompt, status }) => (
              <li key={id} className="assessment-list-row assessment-wrap"><span>{prompt}</span><small>{proposalLabels[status]}</small></li>
            ))}
          </ul>
        ) : null}
        {drafts.slice(0, remaining).map((draft, index) => (
          <label key={index}>New question {sent.length + index + 1}
            <textarea name="request" value={draft} maxLength={2000} rows={2}
              ref={(field) => {
                if (field && focusIndex.current === index) {
                  field.focus();
                  focusIndex.current = -1;
                }
              }}
              onChange={(event) => {
                const value = event.target.value;
                setDrafts((previous) => previous.map((item, position) => position === index ? value : item));
              }} />
          </label>
        ))}
        {drafts.length < remaining ? <button type="button" className="assessment-button secondary"
          onClick={() => {
            focusIndex.current = drafts.length;
            setDrafts((previous) => [...previous, ""]);
          }}>Add another request</button> : null}
      </div>
    </details>
  );
}

export function AssessmentBuilder({ catalog, requests, saved }: {
  catalog: Record<AssessmentKind, QuestionChoice[]>;
  requests: QuestionRequestSummary[];
  saved?: SavedAssessment;
}) {
  const [status, save, saving] = useActionState(saveAssessment.bind(null, saved?.id ?? null, saved?.version ?? 0), "");
  const [title, setTitle] = useState(saved?.title ?? "");
  const [kind, setKind] = useState<AssessmentKind>(saved?.kind ?? "quiz");
  const [group, setGroup] = useState("");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(() => saved?.questions.map(({ id }) => id) ?? []);
  const [selectedOnly, setSelectedOnly] = useState(false);
  const query = useDeferredValue(search.trim().toLowerCase());
  const savedById = new Map(saved?.questions.map((item) => [item.id, item]));
  const entries = catalog[kind].map((item) => ({ ...item, ...savedById.get(item.id) }));
  const byId = new Map(entries.map((item) => [item.id, item]));
  const groups = [...new Set(entries.map((item) => item.group))];
  const selectedIds = new Set(selected);
  const items = selectedOnly ? selected.flatMap((id) => {
    const published = byId.get(id);
    if (published) return [published];
    const previous = savedById.get(id);
    return previous ? [{ ...previous, group: "Saved question · Removed from the bank" }] : [];
  }) : entries.filter((item) => (!group || item.group === group) &&
    (!query || (item.prompt + " " + item.topic).toLowerCase().includes(query)));

  function changeKind(value: AssessmentKind) {
    setKind(value);
    setGroup("");
    setSearch("");
    setSelected([]);
    setSelectedOnly(false);
  }

  function toggle(id: string) {
    setSelected((ids) => ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id].slice(0, questionLimit));
  }

  return (
    <section className="assessment-card assessment-stack" id="assessment-builder" aria-labelledby="assessment-builder-title">
      <div className="assessment-heading">
        <h2 id="assessment-builder-title">{saved ? "Edit assessment" : "Create an assessment"}</h2>
        {saved ? <Link href="/assessments#saved-assessments">Cancel editing</Link> : null}
      </div>
      {saved ? <p>Changes apply to future invitations. Candidates with an existing invitation keep their original questions.</p> : null}
      <form action={save} className="assessment-stack">
        <fieldset disabled={saving} className="assessment-stack min-w-0">
          <div className="assessment-grid">
            <label>Assessment title<input name="title" value={title} onChange={(event) => setTitle(event.target.value)} maxLength={120} required /></label>
            {saved ? <input type="hidden" name="kind" value={kind} /> : (
              <div className="assessment-field">
                <label htmlFor="assessment-kind">Type</label>
                <select id="assessment-kind" name="kind" value={kind} onChange={(event) => changeKind(event.target.value as AssessmentKind)}>
                  <option value="quiz">Quiz</option><option value="interview">Interview simulation</option>
                </select>
              </div>
            )}
          </div>
          <div className="assessment-heading">
            <div className="assessment-row assessment-wrap" role="group" aria-label="Question view">
              <button type="button" className="assessment-button secondary" aria-pressed={!selectedOnly}
                onClick={() => setSelectedOnly(false)}>Browse question bank</button>
              <button type="button" className="assessment-button secondary" aria-pressed={selectedOnly}
                onClick={() => setSelectedOnly(true)}>Selected questions</button>
            </div>
            <p role="status">{selected.length} selected · Maximum {questionLimit}</p>
          </div>
          {!selectedOnly ? (
            <>
              <div className="assessment-grid">
                <label>Find questions<input type="search" value={search} onChange={(event) => setSearch(event.target.value)} /></label>
                <div className="assessment-field">
                  <label htmlFor="assessment-group">{kind === "quiz" ? "Difficulty" : "Interview role"}</label>
                  <select id="assessment-group" value={group} onChange={(event) => setGroup(event.target.value)}>
                    <option value="">{kind === "quiz" ? "All difficulties" : "All interview roles"}</option>
                    {groups.map((value) => <option key={value}>{value}</option>)}
                  </select>
                </div>
              </div>
              <div className="assessment-heading">
                <p>{items.length} of {entries.length} questions shown.{items.length ? " Scroll to browse the list." : ""}</p>
                {group || search ? <button type="button" className="assessment-button secondary"
                  onClick={() => { setGroup(""); setSearch(""); }}>Clear filters</button> : null}
              </div>
            </>
          ) : null}
          <div className="assessment-question-picker" role="group" aria-label={selectedOnly ? "Selected questions" : "Available questions"}>
            {items.length ? items.map((item) => (
              <label key={item.id} className="assessment-option">
                <input type="checkbox" checked={selectedIds.has(item.id)} onChange={() => toggle(item.id)}
                  disabled={!selectedIds.has(item.id) && selected.length >= questionLimit} />
                <span>{item.prompt}<small>{item.group} · {item.topic}</small></span>
              </label>
            )) : <p>{selectedOnly ? "No questions selected yet." : "No questions match these filters."}</p>}
          </div>
          {selected.map((id) => <input key={id} type="hidden" name="question" value={id} />)}
          <QuestionRequests key={kind} sent={requests} />
          <StatusMessage status={status} />
          <button className="assessment-button" disabled={!selected.length || saving}>
            {saving ? "Saving…" : saved ? "Save changes" : "Save assessment"}
          </button>
        </fieldset>
      </form>
    </section>
  );
}
