"use client";

import { useState, type DragEvent } from "react";
import { decodeChoices, displayOrder, instruction, validResponse, type QuizItem } from "@/lib/quiz-format";

export function QuestionDetails({ item }: { item: QuizItem }) {
  const mode = item.interaction;
  return <>
    {item.context && <p className="quiz-context">{item.context}</p>}
    {mode?.type === "data" && (
      <table className="quiz-data">
        <thead><tr>{mode.table[0].map((cell, i) => <th scope="col" key={i}>{cell}</th>)}</tr></thead>
        <tbody>{mode.table.slice(1).map(([label, ...cells], i) => (
          <tr key={i}><th scope="row">{label}</th>{cells.map((cell, j) => <td key={j}>{cell}</td>)}</tr>
        ))}</tbody>
      </table>
    )}
  </>;
}

type InputProps = {
  item: QuizItem;
  seed: string;
  value: string | null;
  change: (value: string | null) => void;
  solution?: number;
};

export function CompoundInput({ item, seed, value, change, solution }: InputProps) {
  const mode = item.interaction;
  const locked = solution !== undefined;
  const key = locked ? decodeChoices(solution) : [];
  const order = displayOrder(item, seed);
  const picked = value && value !== "-1" ? value.split("").map(d => Number(d) - 1) : [];
  function update(next: number[]) {
    if (!locked) change(next.length ? next.map(i => i + 1).join("") : null);
  }
  function drag(event: DragEvent, i: number) {
    event.dataTransfer.setData("application/x-quiz-choice", seed + ":" + i);
  }
  function drop(event: DragEvent, assign: (index: number) => void) {
    event.preventDefault();
    const data = event.dataTransfer.getData("application/x-quiz-choice");
    const i = order.find(i => data === seed + ":" + i);
    if (i !== undefined) assign(i);
  }
  if (mode?.type === "match") {
    const { labels } = mode;
    function assign(row: number, choice: number) {
      const next = labels.map((_, i) => picked[i] ?? -1);
      const previous = next.indexOf(choice);
      if (choice >= 0 && previous >= 0) next[previous] = next[row];
      next[row] = choice;
      update(next);
    }
    return <div className="answer-options quiz-compound">
      {!locked && <div className="quiz-drag-bank" aria-hidden="true">
        {order.map(i => <span draggable key={i} onDragStart={e => drag(e, i)}>{item.options[i]}</span>)}
      </div>}
      {mode.labels.map((label, i) => (
        <label key={label} onDragOver={e => e.preventDefault()} onDrop={e => drop(e, choice => assign(i, choice))}
          className={"answer-option quiz-match" + (locked ? key[i] === picked[i] ? " option-submitted option-correct" : " option-submitted option-wrong" : "")}>
          <span>{label}</span>
          {locked ? <span>{item.options[picked[i]] ?? "No answer"} {key[i] === picked[i] ? "✓" : "✗ " + item.options[key[i]]}</span>
            : <select aria-label={label} value={picked[i] ?? -1} onChange={e => assign(i, Number(e.target.value))}>
              <option value="-1">Choose a definition</option>
              {order.map(j => <option key={j} value={j}>{item.options[j]}</option>)}
            </select>}
        </label>
      ))}
    </div>;
  }
  const multiple = mode?.type === "multiple";
  const full = multiple && picked.length === mode.count;
  const rows = multiple ? order : [...picked, ...order.filter(i => !picked.includes(i))];
  return <div className="answer-options quiz-compound">
    {rows.map((i, position) => {
      const active = picked.includes(i);
      const right = multiple ? key.includes(i) : key[position] === i && active;
      const status = right ? "Correct" : active ? "Incorrect" : "";
      const style = locked
        ? " option-submitted" + (right ? " option-correct" : active ? " option-wrong" : "")
        : active ? " option-selected" : "";
      const content = <>
        <span className="answer-text">{item.options[i]}</span>
        {locked && status && <span className="answer-feedback-icon">{status}</span>}
      </>;
      if (multiple) return (
        <label key={i} className={"answer-option" + style}>
          <input type="checkbox" checked={active} disabled={locked || (full && !active)}
            onChange={() => update(active ? picked.filter(j => j !== i) : [...picked, i].sort((a,b) => a-b))} />
          {content}
        </label>
      );
      return (
        <button key={i} type="button" aria-pressed={active} disabled={locked} className={"answer-option" + style}
          draggable={!locked} onDragStart={e => drag(e, i)} onDragOver={e => e.preventDefault()}
          onDrop={e => drop(e, j => {
            const next = picked.filter(v => v !== j);
            next.splice(position, 0, j);
            update(next);
          })}
          onClick={() => update(active ? picked.filter(j => j !== i) : [...picked, i])}>
          <span className="answer-letter">{active ? position + 1 : "–"}</span>
          {content}
        </button>
      );
    })}
  </div>;
}

// The candidate receives the display fields only. Grading stays on the server.
export function AssessmentInput({ item, name, seed }: { item: QuizItem; name: string; seed: string }) {
  const [value, change] = useState<string | null>(null);
  const [invalid, setInvalid] = useState(false);
  const complete = value !== null && validResponse(item, Number(value));
  return <>
    <p>{instruction(item)}</p>
    <CompoundInput {...{ item, seed, value, change }} />
    <input type="hidden" name={name} value={complete ? value : ""} />
    {invalid && !complete && <p role="alert">Finish this question before submitting.</p>}
    <input className="sr-only" tabIndex={-1} aria-label="Complete this question" required type="checkbox" checked={complete}
      onChange={() => {}} onInvalid={event => {
        event.preventDefault();
        setInvalid(true);
        const form = event.currentTarget.form;
        if (form?.querySelector("input:invalid, textarea:invalid, select:invalid") === event.currentTarget) {
          event.currentTarget.closest("fieldset")?.querySelector<HTMLElement>(".quiz-compound :is(select,button,input)")?.focus();
        }
      }} />
  </>;
}
