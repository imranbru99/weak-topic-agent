"use client";

import { useMemo, useState } from "react";
import { describeFiling, pickWeakTopic } from "@/lib/rule";

type Row = { name: string; selfScore: string };

const START: Row[] = [
  { name: "fractions", selfScore: "4" },
  { name: "essays", selfScore: "7" },
  { name: "graphs", selfScore: "4" },
];

export function RuleBench() {
  const [rows, setRows] = useState<Row[]>(START);
  const outcome = useMemo(() => {
    const topics = rows
      .map((row) => ({ name: row.name.trim(), selfScore: Number(row.selfScore) }))
      .filter((row) => row.name);
    if (!topics.length) return { error: "Add a topic name." };
    try {
      const picked = pickWeakTopic(topics);
      return { line: describeFiling(topics, picked), name: picked.name };
    } catch (error) {
      return { error: error instanceof Error ? error.message : "The rule could not file a topic." };
    }
  }, [rows]);

  return (
    <div className="stack card">
      <h2>Try the rule on this page</h2>
      <p className="muted">This runs in the browser on the numbers you type. It does not call a model, and it does not save a sheet.</p>
      {rows.map((row, index) => (
        <div className="topic-row" key={index}>
          <label>
            Topic
            <input
              value={row.name}
              maxLength={60}
              onChange={(event) =>
                setRows((current) => current.map((item, i) => (i === index ? { ...item, name: event.target.value } : item)))
              }
            />
          </label>
          <label>
            Self score
            <input
              value={row.selfScore}
              inputMode="numeric"
              onChange={(event) =>
                setRows((current) => current.map((item, i) => (i === index ? { ...item, selfScore: event.target.value } : item)))
              }
            />
          </label>
          <span />
          <button type="button" className="btn btn-small" onClick={() => setRows((current) => current.filter((_, i) => i !== index))}>
            Remove
          </button>
        </div>
      ))}
      {rows.length < 12 ? (
        <button type="button" className="btn" onClick={() => setRows((current) => [...current, { name: "", selfScore: "5" }])}>
          Add a topic
        </button>
      ) : null}
      {"error" in outcome ? (
        <p className="flash flash-bad" role="alert">
          {outcome.error}
        </p>
      ) : (
        <p>
          Filed topic: <span className="red-line">{outcome.name}</span>. {outcome.line}
        </p>
      )}
    </div>
  );
}
