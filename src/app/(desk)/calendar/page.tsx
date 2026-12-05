import type { Metadata } from "next";
import Link from "next/link";
import { FiledName, PageIntro } from "@/components/bits";
import { sheetInclude, scopedWhere } from "@/lib/access";
import { addDays, isoDate, monthKey, monthRange, todayStamp } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { formatDay } from "@/lib/format";
import { requireUser } from "@/server/session";

export const metadata: Metadata = { title: "Calendar" };

export default async function CalendarPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  const params = await searchParams;
  const raw = Array.isArray(params.month) ? params.month[0] : params.month;
  const key = raw && /^\d{4}-\d{2}$/.test(raw) ? raw : monthKey(todayStamp());
  const range = monthRange(key);
  if (!range) {
    return <PageIntro title="Calendar" lede="That month was not a real month." />;
  }
  const sheets = await prisma.topicSheet.findMany({
    where: scopedWhere(user, { notedOn: { gte: range.start, lt: range.end } }),
    include: sheetInclude,
    orderBy: { notedOn: "asc" },
  });
  const prev = monthKey(addDays(range.start, -1));
  const next = monthKey(range.end);
  return (
    <div className="stack">
      <PageIntro title={key} lede="Sheets by the day the scores were written." />
      <p className="actions">
        <Link className="btn btn-small" href={`/calendar?month=${prev}`}>
          Previous month
        </Link>
        <Link className="btn btn-small" href={`/calendar?month=${next}`}>
          Next month
        </Link>
      </p>
      {sheets.length === 0 ? <p className="empty">No sheets in this month.</p> : null}
      <ul className="stack">
        {sheets.map((sheet) => (
          <li key={sheet.id} className="card">
            <p className="kicker">{formatDay(sheet.notedOn)}</p>
            <h2>
              <Link href={`/sheets/${sheet.id}`}>{sheet.title}</Link>
            </h2>
            <p>
              Filed topic: <FiledName name={sheet.filedName} />
            </p>
          </li>
        ))}
      </ul>
      <p className="sr-only">{isoDate(range.start)}</p>
    </div>
  );
}
