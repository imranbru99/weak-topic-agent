import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { topicEnabled } from "@/lib/settings";
import { requireDesk } from "@/server/session";

export const metadata: Metadata = { title: "Studio" };

export default async function AdminHome() {
  await requireDesk();
  const [users, sheets, openJobs, unread, enabled, audits] = await Promise.all([
    prisma.user.count(),
    prisma.topicSheet.count(),
    prisma.job.count({ where: { status: "pending" } }),
    prisma.notification.count({ where: { read: false } }),
    topicEnabled(),
    prisma.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 6, include: { actor: true } }),
  ]);
  return (
    <div className="stack">
      <header>
        <p className="kicker">Studio</p>
        <h1>Weak Topic</h1>
        <p className="lede">
          topicEnabled is {enabled ? "on" : "off"}. {openJobs} WEAK_TOPIC job{openJobs === 1 ? "" : "s"} waiting.
        </p>
      </header>
      <div className="grid-3">
        <article className="card stat">
          <b>{users}</b>Accounts
        </article>
        <article className="card stat">
          <b>{sheets}</b>Sheets
        </article>
        <article className="card stat">
          <b>{unread}</b>Unread notices
        </article>
      </div>
      <p className="actions">
        <Link className="btn btn-ink" href="/admin/jobs">
          Run jobs
        </Link>
        <Link className="btn" href="/admin/sheets/new">
          New sheet
        </Link>
      </p>
      <section>
        <h2>Recent audit</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>When</th>
                <th>Action</th>
                <th>Detail</th>
              </tr>
            </thead>
            <tbody>
              {audits.map((row) => (
                <tr key={row.id}>
                  <td>{row.actor?.name || "System"}</td>
                  <td>{row.action}</td>
                  <td>{row.detail}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
