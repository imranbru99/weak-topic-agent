import type { Prisma } from "@prisma/client";
import { parseDay } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import type { SessionUser, SheetFilters } from "@/lib/types";

export function seesAllSheets(user: SessionUser) {
  return can(user, "sheets.read.all");
}

export function canWriteAll(user: SessionUser) {
  return can(user, "sheets.write.all");
}

export function canWriteSheets(user: SessionUser) {
  return canWriteAll(user) || can(user, "sheets.write.own");
}

export function canReadSheets(user: SessionUser) {
  return seesAllSheets(user) || can(user, "sheets.read.own");
}

export function sheetWhere(user: SessionUser): Prisma.TopicSheetWhereInput {
  if (seesAllSheets(user)) return {};
  return { userId: user.id };
}

export function scopedWhere(
  user: SessionUser,
  extra: Prisma.TopicSheetWhereInput = {},
): Prisma.TopicSheetWhereInput {
  return { AND: [sheetWhere(user), extra] };
}

export function filterWhere(filters: SheetFilters): Prisma.TopicSheetWhereInput {
  const where: Prisma.TopicSheetWhereInput = {};
  if (filters.q) {
    where.OR = [
      { title: { contains: filters.q } },
      { course: { contains: filters.q } },
      { filedName: { contains: filters.q } },
      { topics: { some: { name: { contains: filters.q } } } },
    ];
  }
  if (filters.course) where.course = { contains: filters.course };
  const notedOn: Prisma.DateTimeFilter = {};
  if (filters.from) {
    const day = parseDay(filters.from);
    if (day) notedOn.gte = day;
  }
  if (filters.to) {
    const day = parseDay(filters.to);
    if (day) {
      const end = new Date(day.getTime());
      end.setUTCDate(end.getUTCDate() + 1);
      notedOn.lt = end;
    }
  }
  if (notedOn.gte || notedOn.lt) where.notedOn = notedOn;
  if (filters.filed === "yes") where.filedName = { not: "" };
  if (filters.filed === "no") where.filedName = "";
  if (filters.ties === "yes") where.tieCount = { gt: 1 };
  if (filters.ownerId) where.userId = filters.ownerId;
  return where;
}

export function canEditSheet(user: SessionUser, ownerId: string) {
  if (canWriteAll(user)) return true;
  return ownerId === user.id && can(user, "sheets.write.own");
}

export function canViewSheet(user: SessionUser, ownerId: string) {
  if (seesAllSheets(user)) return true;
  return ownerId === user.id && can(user, "sheets.read.own");
}

export async function resolveOwnerId(actor: SessionUser, requested: string) {
  if (!canWriteAll(actor)) return actor.id;
  if (!requested || requested === actor.id) return actor.id;
  const person = await prisma.user.findFirst({ where: { id: requested, active: true } });
  return person ? person.id : null;
}

export async function activePeople() {
  return prisma.user.findMany({
    where: { active: true },
    orderBy: { name: "asc" },
    select: { id: true, name: true, email: true },
  });
}

export const sheetInclude = {
  topics: { orderBy: { name: "asc" as const } },
  user: { select: { name: true, email: true } },
} satisfies Prisma.TopicSheetInclude;
