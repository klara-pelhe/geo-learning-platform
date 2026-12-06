"use client";

import Link from "next/link";
import { useDeferredValue, useState } from "react";
import { useFormStatus } from "react-dom";
import { createAssessment } from "./actions";
import { questionLimit, type AssessmentKind } from "@/lib/assessments/shared";

type Item = { id: string; group: string; topic: string; prompt: string };

function SaveAssessment({ hasSelection }: { hasSelection: boolean }) {
  const { pending } = useFormStatus();
  return <button className="assessment-button" disabled={!hasSelection || pending}>{pending ? "Saving…" : "Save assessment"}</button>;
}

export function AssessmentBuilder({ catalog }: { catalog: Record<AssessmentKind, Item[]> }) {
  const [kind, setKind] = useState<AssessmentKind>("quiz");
  const [group, setGroup] = useState("");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const [selectedOnly, setSelectedOnly] = useState(false);
  const query = useDeferredValue(search.trim().toLowerCase());
  const entries = catalog[kind];
  const groups = [...new Set(entries.map((item) => item.group))];
  const selectedIds = new Set(selected);
  const items = entries.filter((item) => (!selectedOnly || selectedIds.has(item.id)) && (!group || item.group === group) &&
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
    <section className="assessment-card assessment-stack">
      <div className="assessment-heading">
        <h2>Create an assessment</h2>
        <Link href="/assessments/questions">Propose a question</Link>
      </div>
      <form action={createAssessment} className="assessment-stack">
        <div className="assessment-grid">
          <label>Assessment title<input name="title" maxLength={120} required /></label>
          <div className="assessment-field">
            <label htmlFor="assessment-kind">Type</label>
            <select id="assessment-kind" name="kind" value={kind} onChange={(event) => changeKind(event.target.value as AssessmentKind)}>
              <option value="quiz">Quiz</option><option value="interview">Interview simulation</option>
            </select>
          </div>
          <label>Find questions<input type="search" value={search} onChange={(event) => setSearch(event.target.value)} /></label>
          <div className="assessment-field">
            <label htmlFor="assessment-group">{kind === "quiz" ? "Difficulty" : "Interview role"}</label>
            <select id="assessment-group" value={group} onChange={(event) => setGroup(event.target.value)}>
              <option value="">All</option>
              {groups.map((value) => <option key={value}>{value}</option>)}
            </select>
          </div>
        </div>
        <div className="assessment-heading">
          <p role="status">{selected.length} of {questionLimit} questions selected · {items.length} of {entries.length} available shown</p>
          <label className="assessment-option">
            <input type="checkbox" checked={selectedOnly} onChange={(event) => setSelectedOnly(event.target.checked)} />
            Show selected only
          </label>
        </div>
        <div className="assessment-question-picker" role="group" aria-label="Available questions">
          {items.length ? items.map((item) => (
            <label key={item.id} className="assessment-option">
              <input type="checkbox" checked={selectedIds.has(item.id)} onChange={() => toggle(item.id)}
                disabled={!selectedIds.has(item.id) && selected.length >= questionLimit} />
              <span>{item.prompt}<small>{item.group} · {item.topic}</small></span>
            </label>
          )) : <p>No questions match these filters.</p>}
        </div>
        {selected.map((id) => <input key={id} type="hidden" name="question" value={id} />)}
        <SaveAssessment hasSelection={selected.length > 0} />
      </form>
    </section>
  );
}
