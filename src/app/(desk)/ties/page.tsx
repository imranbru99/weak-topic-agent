import type { Metadata } from "next";
import { SheetBrowser } from "@/components/sheet-browser";
import { requireUser } from "@/server/session";

export const metadata: Metadata = { title: "Ties" };

export default async function TiesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  return (
    <SheetBrowser
      user={user}
      searchParams={await searchParams}
      title="Ties"
      lede="Sheets where more than one topic shared the lowest self score. The filed name is the one that comes first alphabetically."
      action="/ties"
      hrefBase="/sheets"
      ties="yes"
    />
  );
}
