import type { Metadata } from "next";
import { PageIntro } from "@/components/bits";
import { SheetEditor } from "@/components/sheet-editor";
import { activePeople, canWriteAll, canWriteSheets } from "@/lib/access";
import { redirect } from "next/navigation";
import { requireUser } from "@/server/session";

export const metadata: Metadata = { title: "New sheet" };

export default async function NewSheetPage() {
  const user = await requireUser();
  if (!canWriteSheets(user)) redirect("/forbidden");
  const people = canWriteAll(user) ? await activePeople() : [];
  return (
    <div className="stack">
      <PageIntro
        title="New sheet"
        lede="Score each topic from 0 to 10. Saving queues WEAK_TOPIC. The filed name appears after the job runs."
      />
      <SheetEditor people={people} canAssign={canWriteAll(user)} returnBase="/sheets" />
    </div>
  );
}
