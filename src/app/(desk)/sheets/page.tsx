import type { Metadata } from "next";
import { SheetBrowser } from "@/components/sheet-browser";
import { requireUser } from "@/server/session";

export const metadata: Metadata = { title: "Sheets" };

export default async function SheetsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  return (
    <SheetBrowser
      user={user}
      searchParams={await searchParams}
      title="Sheets"
      lede="Every sheet you can read, with the topic WEAK_TOPIC filed when the job has run."
      action="/sheets"
      hrefBase="/sheets"
    />
  );
}
