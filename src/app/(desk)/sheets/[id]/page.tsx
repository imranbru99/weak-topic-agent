import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Flash } from "@/components/bits";
import { SheetDetail } from "@/components/sheet-detail";
import { canEditSheet, canViewSheet } from "@/lib/access";
import { loadSheet } from "@/lib/load-sheets";
import { can } from "@/lib/permissions";
import { requireUser } from "@/server/session";

export const metadata: Metadata = { title: "Sheet" };

export default async function SheetPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  const { id } = await params;
  const query = await searchParams;
  const sheet = await loadSheet(id);
  if (!sheet || !canViewSheet(user, sheet.userId)) notFound();
  return (
    <div className="stack">
      <Flash saved={one(query.saved)} error={one(query.error)} />
      <SheetDetail sheet={sheet} hrefBase="/sheets" canEdit={canEditSheet(user, sheet.userId)} canQueue={can(user, "jobs.process")} />
    </div>
  );
}

function one(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}
