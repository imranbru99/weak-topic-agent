import type { Metadata } from "next";
import Link from "next/link";
import { FiledName, PageIntro } from "@/components/bits";
import { loadSheets } from "@/lib/load-sheets";
import { requireUser } from "@/server/session";

export const metadata: Metadata = { title: "Board" };

export default async function BoardPage() {
  const user = await requireUser();
  const rows = await loadSheets(user, { q: "", course: "", from: "", to: "", filed: "", ties: "", ownerId: "" });
  return (
    <div className="stack">
      <PageIntro title="Board" lede="Each card is a sheet. The red line is the filed topic, when the job has run." />
      <div className="grid-3">
        {rows.map((sheet) => (
          <article key={sheet.id} className="card">
            <h2>
              <Link href={`/sheets/${sheet.id}`}>{sheet.title}</Link>
            </h2>
            <ul className="example">
              {sheet.topics.map((topic) => (
                <li key={topic.name}>
                  <span>{topic.filed ? <FiledName name={topic.name} /> : topic.name}</span>
                  <span>{topic.selfScore}</span>
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
      {rows.length === 0 ? <p className="empty">The board is empty.</p> : null}
    </div>
  );
}
