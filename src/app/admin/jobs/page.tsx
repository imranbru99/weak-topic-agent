import type { Metadata } from "next";
import Link from "next/link";
import { Flash, PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { enqueueFiling, processJobs } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "Jobs" };

function one(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function JobsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const actor = await requirePermission("jobs.read");
  const query = await searchParams;
  const [jobs, sheets] = await Promise.all([
    prisma.job.findMany({ orderBy: { createdAt: "desc" }, take: 40, include: { createdBy: true } }),
    prisma.topicSheet.findMany({ orderBy: { notedOn: "desc" }, include: { user: true }, take: 30 }),
  ]);
  const canRun = actor.role === "ADMIN" || actor.permissions.includes("jobs.process");
  return (
    <div className="stack">
      <PageIntro title="WEAK_TOPIC queue" lede="Run due jobs here, or from the repository with npm run jobs. The same handler files the lowest self score." />
      <Flash
        saved={one(query.saved)}
        error={one(query.error)}
        processed={one(query.processed)}
        completed={one(query.completed)}
        failed={one(query.failed)}
      />
      {canRun ? (
        <form action={processJobs}>
          <button className="btn btn-ink" type="submit">
            Run due jobs
          </button>
        </form>
      ) : null}
      {canRun ? (
        <form action={enqueueFiling} className="card form-grid">
          <label>
            Queue a sheet
            <select name="sheetId" required defaultValue="">
              <option value="" disabled>
                Choose a sheet
              </option>
              {sheets.map((sheet) => (
                <option key={sheet.id} value={sheet.id}>
                  {sheet.title} · {sheet.user.name}
                </option>
              ))}
            </select>
          </label>
          <button className="btn" type="submit">
            Queue WEAK_TOPIC
          </button>
        </form>
      ) : null}
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>When</th>
              <th>Type</th>
              <th>Status</th>
              <th>By</th>
            </tr>
          </thead>
          <tbody>
            {jobs.map((job) => (
              <tr key={job.id}>
                <td>
                  <Link href={`/admin/jobs/${job.id}`}>{formatWhen(job.createdAt)}</Link>
                </td>
                <td>{job.type}</td>
                <td>{job.status}</td>
                <td>{job.createdBy?.name || "System"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
