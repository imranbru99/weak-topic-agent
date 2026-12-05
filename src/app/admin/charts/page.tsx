import type { Metadata } from "next";
import { PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { countFiledNames, scoreHistogram } from "@/lib/stats";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "Charts" };

export default async function ChartsPage() {
  await requirePermission("sheets.read.all");
  const [topics, sheets] = await Promise.all([
    prisma.topic.findMany({ select: { selfScore: true } }),
    prisma.topicSheet.findMany({ select: { filedName: true } }),
  ]);
  const buckets = scoreHistogram(topics.map((topic) => topic.selfScore));
  const max = Math.max(1, ...buckets.map((bucket) => bucket.count));
  const filed = countFiledNames(sheets.map((sheet) => sheet.filedName));
  return (
    <div className="stack">
      <PageIntro title="Charts" lede="How the self scores sit, and which names have been filed. Still not exam results." />
      <section className="card">
        <h2>Self scores</h2>
        <div className="bar-chart">
          {buckets.map((bucket) => (
            <div className="bar-row" key={bucket.score}>
              <span>{bucket.score}</span>
              <div className="bar-track">
                <div className="bar-fill" style={{ width: `${(bucket.count / max) * 100}%` }} />
              </div>
              <span>{bucket.count}</span>
            </div>
          ))}
        </div>
      </section>
      <section className="card">
        <h2>Filed names</h2>
        {filed.length === 0 ? <p>No filings yet.</p> : null}
        <ul>
          {filed.map((row) => (
            <li key={row.name}>
              <span className="red-line">{row.name}</span> · {row.count}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
