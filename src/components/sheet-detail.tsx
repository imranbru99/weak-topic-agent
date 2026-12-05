import Link from "next/link";
import { FiledName } from "@/components/bits";
import { PrintButton } from "@/components/print-button";
import { SELF_SCORE_LINE, TIE_LINE } from "@/lib/copy";
import { formatDay, scoreLabel } from "@/lib/format";
import { deleteSheet } from "@/server/sheet-actions";
import { enqueueFiling } from "@/server/admin-actions";

export function SheetDetail({
  sheet,
  hrefBase,
  canEdit,
  canQueue,
}: {
  sheet: {
    id: string;
    title: string;
    course: string;
    note: string;
    notedOn: Date;
    filedName: string;
    filedScore: number | null;
    tieCount: number;
    filingLine: string;
    user: { name: string; email: string };
    topics: Array<{ id: string; name: string; selfScore: number; comment: string; filed: boolean }>;
  };
  hrefBase: string;
  canEdit: boolean;
  canQueue: boolean;
}) {
  return (
    <article className="stack">
      <header>
        <p className="kicker">{sheet.course || "Untitled course"} · {formatDay(sheet.notedOn)}</p>
        <h1>{sheet.title}</h1>
        <p className="muted">
          {sheet.user.name} · {sheet.user.email}
        </p>
      </header>
      {sheet.note ? <p>{sheet.note}</p> : null}
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Topic</th>
              <th>Self score</th>
              <th>What that number means here</th>
              <th>Margin</th>
            </tr>
          </thead>
          <tbody>
            {sheet.topics.map((topic) => (
              <tr key={topic.id}>
                <td>{topic.filed ? <FiledName name={topic.name} /> : topic.name}</td>
                <td>{topic.selfScore}</td>
                <td>{scoreLabel(topic.selfScore)}</td>
                <td>{topic.comment}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <section className="card stack">
        <h2>Filed topic</h2>
        {sheet.filedName ? (
          <>
            <p>
              <FiledName name={sheet.filedName} />
              {sheet.filedScore !== null ? ` at self score ${sheet.filedScore}` : ""}
            </p>
            <p>{sheet.filingLine}</p>
          </>
        ) : (
          <p>This sheet is waiting. WEAK_TOPIC has not filed a topic yet.</p>
        )}
        <p className="muted">
          {TIE_LINE} {SELF_SCORE_LINE}
        </p>
      </section>
      <div className="actions no-print">
        <PrintButton />
        {canEdit ? (
          <Link className="btn" href={`${hrefBase}/${sheet.id}/edit`}>
            Edit scores
          </Link>
        ) : null}
        {canQueue ? (
          <form action={enqueueFiling}>
            <input type="hidden" name="sheetId" value={sheet.id} />
            <button className="btn" type="submit">
              Queue WEAK_TOPIC
            </button>
          </form>
        ) : null}
      </div>
      {canEdit ? (
        <form action={deleteSheet} className="card stack no-print">
          <input type="hidden" name="id" value={sheet.id} />
          <label className="check">
            <input type="checkbox" name="confirm" />
            Delete this sheet and its topics
          </label>
          <button className="btn" type="submit">
            Delete sheet
          </button>
        </form>
      ) : null}
    </article>
  );
}
