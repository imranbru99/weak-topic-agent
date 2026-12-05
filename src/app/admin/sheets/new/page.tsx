import type { Metadata } from "next";
import { PageIntro } from "@/components/bits";
import { SheetEditor } from "@/components/sheet-editor";
import { activePeople } from "@/lib/access";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "New sheet" };

export default async function AdminNewSheetPage() {
  await requirePermission("sheets.write.all");
  const people = await activePeople();
  return (
    <div className="stack">
      <PageIntro title="New sheet for a learner" lede="Choose who the scores belong to. Saving queues WEAK_TOPIC." />
      <SheetEditor people={people} canAssign returnBase="/admin/sheets" />
    </div>
  );
}
