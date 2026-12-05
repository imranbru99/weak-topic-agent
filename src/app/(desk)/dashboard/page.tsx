import type { Metadata } from "next";
import Link from "next/link";
import { FiledName } from "@/components/bits";
import { SheetTable } from "@/components/sheet-table";
import { prisma } from "@/lib/db";
import { loadSheets } from "@/lib/load-sheets";
import { topicEnabled } from "@/lib/settings";
import { requireUser } from "@/server/session";

export const metadata: Metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const user = await requireUser();
  const [enabled, recent, openCount, noticeCount] = await Promise.all([
    topicEnabled(),
    loadSheets(user, { q: "", course: "", from: "", to: "", filed: "", ties: "", ownerId: "" }),
    prisma.topicSheet.count({ where: { userId: user.id, filedName: "" } }),
    prisma.notification.count({ where: { userId: user.id, read: false } }),
  ]);
  const latestFiled = recent.find((sheet) => sheet.filedName);
  return (
    <div className="stack">
      <header>
        <p className="kicker">Desk</p>
        <h1>Hello, {user.name.split(" ")[0]}</h1>
        <p className="lede">
          Filing is {enabled ? "on" : "paused"} because topicEnabled is {enabled ? "true" : "false"}. You have {openCount}{" "}
          sheet{openCount === 1 ? "" : "s"} waiting and {noticeCount} unread notice{noticeCount === 1 ? "" : "s"}.
        </p>
      </header>
      <section className="card">
        <h2>Latest filed topic</h2>
        {latestFiled ? (
          <p>
            <Link href={`/sheets/${latestFiled.id}`}>{latestFiled.title}</Link> filed{" "}
            <FiledName name={latestFiled.filedName} />
            {latestFiled.filedScore !== null ? ` at ${latestFiled.filedScore}` : ""}.
          </p>
        ) : (
          <p>Nothing is filed yet. Write a sheet and run WEAK_TOPIC.</p>
        )}
        <p>
          <Link className="btn btn-ink" href="/sheets/new">
            New sheet
          </Link>
        </p>
      </section>
      <section>
        <h2>Recent sheets</h2>
        <SheetTable rows={recent.slice(0, 8)} hrefBase="/sheets" showPerson={user.role !== "USER"} />
      </section>
    </div>
  );
}
