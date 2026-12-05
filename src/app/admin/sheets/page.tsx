import type { Metadata } from "next";
import Link from "next/link";
import { SheetBrowser } from "@/components/sheet-browser";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "All sheets" };

export default async function AdminSheetsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requirePermission("sheets.read.all");
  return (
    <div className="stack">
      <p>
        <Link className="btn btn-ink" href="/admin/sheets/new">
          New sheet
        </Link>
      </p>
      <SheetBrowser
        user={user}
        searchParams={await searchParams}
        title="All sheets"
        lede="Every learner on this install. Open a row to queue WEAK_TOPIC again."
        action="/admin/sheets"
        hrefBase="/admin/sheets"
      />
    </div>
  );
}
