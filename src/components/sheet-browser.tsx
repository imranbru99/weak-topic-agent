import { PageIntro } from "@/components/bits";
import { SheetFiltersForm, SheetTable } from "@/components/sheet-table";
import { activePeople, seesAllSheets } from "@/lib/access";
import { loadSheets } from "@/lib/load-sheets";
import type { SessionUser } from "@/lib/types";
import { readFilters } from "@/lib/validators";

export async function SheetBrowser({
  user,
  searchParams,
  title,
  lede,
  action,
  hrefBase,
  filed,
  ties,
}: {
  user: SessionUser;
  searchParams: Record<string, string | string[] | undefined>;
  title: string;
  lede: string;
  action: string;
  hrefBase: string;
  filed?: string;
  ties?: string;
}) {
  const filters = readFilters(searchParams);
  if (filed) filters.filed = filed;
  if (ties) filters.ties = ties;
  const showPeople = seesAllSheets(user);
  const [rows, people] = await Promise.all([loadSheets(user, filters), showPeople ? activePeople() : Promise.resolve(undefined)]);
  return (
    <>
      <PageIntro title={title} lede={lede} />
      <SheetFiltersForm action={action} filters={filters} people={showPeople ? people : undefined} />
      <SheetTable rows={rows} hrefBase={hrefBase} showPerson={showPeople} />
    </>
  );
}
