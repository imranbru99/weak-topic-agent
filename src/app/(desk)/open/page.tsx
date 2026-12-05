import type { Metadata } from "next";
import { SheetBrowser } from "@/components/sheet-browser";
import { requireUser } from "@/server/session";

export const metadata: Metadata = { title: "Waiting to file" };

export default async function OpenPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  return (
    <SheetBrowser
      user={user}
      searchParams={await searchParams}
      title="Waiting"
      lede="Sheets saved since the last filing. Run WEAK_TOPIC to underline the lowest self score."
      action="/open"
      hrefBase="/sheets"
      filed="no"
    />
  );
}
