import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Flash } from "@/components/bits";
import { SheetDetail } from "@/components/sheet-detail";
import { canEditSheet } from "@/lib/access";
import { loadSheet } from "@/lib/load-sheets";
import { can } from "@/lib/permissions";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "Sheet" };

function one(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function AdminSheetPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requirePermission("sheets.read.all");
  const { id } = await params;
  const query = await searchParams;
  const sheet = await loadSheet(id);
  if (!sheet) notFound();
  return (
    <div className="stack">
      <Flash saved={one(query.saved)} error={one(query.error)} />
      <SheetDetail
        sheet={sheet}
        hrefBase="/admin/sheets"
        canEdit={canEditSheet(user, sheet.userId)}
        canQueue={can(user, "jobs.process")}
      />
    </div>
  );
}
