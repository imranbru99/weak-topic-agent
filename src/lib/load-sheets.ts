import { filterWhere, scopedWhere, seesAllSheets, sheetInclude } from "@/lib/access";
import { prisma } from "@/lib/db";
import type { SessionUser, SheetFilters } from "@/lib/types";

export async function loadSheets(user: SessionUser, filters: SheetFilters) {
  const extra = filterWhere({
    ...filters,
    ownerId: seesAllSheets(user) ? filters.ownerId : "",
  });
  return prisma.topicSheet.findMany({
    where: scopedWhere(user, extra),
    include: sheetInclude,
    orderBy: [{ notedOn: "desc" }, { title: "asc" }],
  });
}

export async function loadSheet(id: string) {
  return prisma.topicSheet.findUnique({ where: { id }, include: sheetInclude });
}
