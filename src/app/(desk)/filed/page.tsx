import type { Metadata } from "next";
import { SheetBrowser } from "@/components/sheet-browser";
import { requireUser } from "@/server/session";

export const metadata: Metadata = { title: "Filed topics" };

export default async function FiledPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  return (
    <SheetBrowser
      user={user}
      searchParams={await searchParams}
      title="Filed"
      lede="Sheets where WEAK_TOPIC has already underlined a topic."
      action="/filed"
      hrefBase="/sheets"
      filed="yes"
    />
  );
}
