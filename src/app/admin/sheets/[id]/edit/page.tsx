import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { PageIntro } from "@/components/bits";
import { SheetEditor } from "@/components/sheet-editor";
import { activePeople, canEditSheet } from "@/lib/access";
import { isoDate } from "@/lib/dates";
import { loadSheet } from "@/lib/load-sheets";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "Edit sheet" };

export default async function AdminEditSheetPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requirePermission("sheets.read.all");
  const { id } = await params;
  const sheet = await loadSheet(id);
  if (!sheet) notFound();
  if (!canEditSheet(user, sheet.userId)) redirect("/forbidden");
  const people = await activePeople();
  return (
    <div className="stack">
      <PageIntro title={`Edit ${sheet.title}`} lede="Saving clears the filing and queues WEAK_TOPIC." />
      <SheetEditor
        people={people}
        canAssign
        returnBase="/admin/sheets"
        sheet={{
          id: sheet.id,
          title: sheet.title,
          course: sheet.course,
          note: sheet.note,
          notedOn: isoDate(sheet.notedOn),
          ownerId: sheet.userId,
          topics: sheet.topics.map((topic) => ({
            name: topic.name,
            selfScore: String(topic.selfScore),
            comment: topic.comment,
          })),
        }}
      />
    </div>
  );
}
