import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { PageIntro } from "@/components/bits";
import { SheetEditor } from "@/components/sheet-editor";
import { activePeople, canEditSheet, canViewSheet, canWriteAll } from "@/lib/access";
import { isoDate } from "@/lib/dates";
import { loadSheet } from "@/lib/load-sheets";
import { requireUser } from "@/server/session";

export const metadata: Metadata = { title: "Edit sheet" };

export default async function EditSheetPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  const sheet = await loadSheet(id);
  if (!sheet || !canViewSheet(user, sheet.userId)) notFound();
  if (!canEditSheet(user, sheet.userId)) redirect("/forbidden");
  const people = canWriteAll(user) ? await activePeople() : [];
  return (
    <div className="stack">
      <PageIntro title={`Edit ${sheet.title}`} lede="Saving clears the filed name and queues WEAK_TOPIC again." />
      <SheetEditor
        people={people}
        canAssign={canWriteAll(user)}
        returnBase="/sheets"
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
