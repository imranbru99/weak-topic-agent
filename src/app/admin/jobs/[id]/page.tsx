import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Flash, PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "Job" };

function one(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function JobPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("jobs.read");
  const { id } = await params;
  const query = await searchParams;
  const job = await prisma.job.findUnique({ where: { id }, include: { createdBy: true } });
  if (!job) notFound();
  return (
    <article className="stack prose">
      <PageIntro title={job.type} lede={`${job.status} · ${formatWhen(job.createdAt)} · ${job.createdBy?.name || "System"}`} />
      <Flash saved={one(query.saved)} />
      <p>Attempts: {job.attempts}</p>
      <h2>Payload</h2>
      <p>{job.payload}</p>
      {job.result ? (
        <>
          <h2>Result</h2>
          <p>{job.result}</p>
        </>
      ) : null}
      {job.lastError ? (
        <>
          <h2>Error</h2>
          <p>{job.lastError}</p>
        </>
      ) : null}
      <p>
        <Link href="/admin/jobs">Back to the queue</Link>
      </p>
    </article>
  );
}
