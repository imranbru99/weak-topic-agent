"use client";

import { useActionState, useState } from "react";
import { SCORE_ANCHORS } from "@/lib/copy";
import type { FormState } from "@/lib/types";
import { saveSheet } from "@/server/sheet-actions";

type Row = { name: string; selfScore: string; comment: string };
type Person = { id: string; name: string; email: string };

export function SheetEditor({
  sheet,
  people,
  canAssign,
  returnBase,
}: {
  sheet?: {
    id: string;
    title: string;
    course: string;
    note: string;
    notedOn: string;
    ownerId: string;
    topics: Row[];
  };
  people: Person[];
  canAssign: boolean;
  returnBase: "/sheets" | "/admin/sheets";
}) {
  const [state, action, pending] = useActionState(saveSheet, {} as FormState);
  const [rows, setRows] = useState<Row[]>(
    sheet?.topics.length
      ? sheet.topics
      : [
          { name: "", selfScore: "4", comment: "" },
          { name: "", selfScore: "7", comment: "" },
          { name: "", selfScore: "4", comment: "" },
        ],
  );

  function patch(index: number, next: Partial<Row>) {
    setRows((current) => current.map((row, i) => (i === index ? { ...row, ...next } : row)));
  }

  return (
    <form action={action} className="stack">
      {state.error ? (
        <p className="flash flash-bad" role="alert">
          {state.error}
        </p>
      ) : null}
      {sheet ? <input type="hidden" name="id" value={sheet.id} /> : null}
      <input type="hidden" name="returnBase" value={returnBase} />
      <div className="form-grid card">
        <label>
          Sheet title
          <input name="title" required maxLength={80} defaultValue={sheet?.title || ""} placeholder="Saturday study list" />
        </label>
        <label>
          Course
          <input name="course" maxLength={80} defaultValue={sheet?.course || ""} placeholder="Mixed subjects" />
        </label>
        <label>
          Day the scores were written
          <input name="notedOn" type="date" required defaultValue={sheet?.notedOn || new Date().toISOString().slice(0, 10)} />
        </label>
        {canAssign ? (
          <label>
            Learner
            <select name="ownerId" defaultValue={sheet?.ownerId || people[0]?.id || ""}>
              {people.map((person) => (
                <option key={person.id} value={person.id}>
                  {person.name} · {person.email}
                </option>
              ))}
            </select>
          </label>
        ) : (
          <input type="hidden" name="ownerId" value={sheet?.ownerId || ""} />
        )}
        <label>
          Note for yourself
          <textarea name="note" maxLength={500} defaultValue={sheet?.note || ""} placeholder="What this sitting was for." />
        </label>
      </div>
      <div className="stack">
        <h2>Topics and self scores</h2>
        <p className="muted">0 is a new name. 10 means you could teach it from memory. These are not exam marks.</p>
        {rows.map((row, index) => (
          <div className="topic-row" key={index}>
            <label>
              Topic name
              <input
                name="topicName"
                value={row.name}
                maxLength={60}
                onChange={(event) => patch(index, { name: event.target.value })}
                placeholder={index === 0 ? "fractions" : index === 1 ? "essays" : "graphs"}
              />
            </label>
            <label>
              Self score
              <select name="topicScore" value={row.selfScore} onChange={(event) => patch(index, { selfScore: event.target.value })}>
                {SCORE_ANCHORS.map((anchor) => (
                  <option key={anchor.score} value={anchor.score}>
                    {anchor.score} — {anchor.line}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Margin note
              <input
                name="topicComment"
                value={row.comment}
                maxLength={160}
                onChange={(event) => patch(index, { comment: event.target.value })}
              />
            </label>
            {rows.length > 1 ? (
              <button
                type="button"
                className="btn btn-small"
                onClick={() => setRows((current) => current.filter((_, i) => i !== index))}
              >
                Remove
              </button>
            ) : (
              <span />
            )}
          </div>
        ))}
        {rows.length < 12 ? (
          <button
            type="button"
            className="btn"
            onClick={() => setRows((current) => [...current, { name: "", selfScore: "5", comment: "" }])}
          >
            Add a topic
          </button>
        ) : null}
      </div>
      <button className="btn btn-ink" type="submit" disabled={pending}>
        {pending ? "Saving" : "Save and queue WEAK_TOPIC"}
      </button>
    </form>
  );
}
