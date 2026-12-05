import type { Metadata } from "next";
import { PageIntro } from "@/components/bits";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "Export" };

export default async function AdminExportPage() {
  await requirePermission("export.sheets");
  return (
    <article className="prose">
      <PageIntro
        title="Every sheet as CSV"
        lede="One row per topic. The filed column marks the name WEAK_TOPIC chose. Self scores stay self scores."
      />
      <p>
        <a className="btn btn-ink" href="/api/sheets/export?scope=all">
          Download all sheets
        </a>
      </p>
    </article>
  );
}
