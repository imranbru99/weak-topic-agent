import type { Metadata } from "next";
import { PageIntro } from "@/components/bits";
import { requireUser } from "@/server/session";

export const metadata: Metadata = { title: "CSV" };

export default async function ExportPage() {
  await requireUser();
  return (
    <article className="prose">
      <PageIntro
        title="Download your scores"
        lede="The file has one row per topic: day, sheet, course, learner, topic, self score, whether that row was filed, and the sheet’s filed name."
      />
      <p>
        <a className="btn btn-ink" href="/api/sheets/export">
          Download CSV
        </a>
      </p>
      <p>This download is your own sheets. Admins with export permission use the studio CSV for every learner.</p>
    </article>
  );
}
