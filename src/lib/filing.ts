import { writeAudit } from "@/lib/audit";
import { isoDate } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { describeFiling, pickWeakTopic } from "@/lib/rule";
import { topicEnabled } from "@/lib/settings";

export const JOB_TYPE = "WEAK_TOPIC";

export function parseSheetPayload(payload: string) {
  let parsed: { sheetId?: string };
  try {
    parsed = JSON.parse(payload) as { sheetId?: string };
  } catch {
    throw new Error("Job payload is not valid JSON.");
  }
  if (!parsed.sheetId || typeof parsed.sheetId !== "string") {
    throw new Error("Job payload is missing sheetId.");
  }
  return { sheetId: parsed.sheetId };
}

export async function applyWeakTopic(sheetId: string, actorId: string | null) {
  const sheet = await prisma.topicSheet.findUnique({
    where: { id: sheetId },
    include: { topics: true, user: true },
  });
  if (!sheet) throw new Error("That topic sheet is no longer on the desk.");

  const when = isoDate(sheet.notedOn);
  if (!(await topicEnabled())) {
    const detail = `Skipped ${when} “${sheet.title}” for ${sheet.user.email} because topicEnabled is off. The filed topic was left unchanged.`;
    await writeAudit(actorId, "sheet.skip", "TopicSheet", sheetId, detail);
    return detail;
  }

  const scores = sheet.topics.map((topic) => ({ name: topic.name, selfScore: topic.selfScore }));
  const picked = pickWeakTopic(scores);
  const line = describeFiling(scores, picked);
  const winner = sheet.topics.find((topic) => topic.name === picked.name && topic.selfScore === picked.selfScore);
  if (!winner) throw new Error("The chosen topic is no longer on the sheet.");

  const previous = sheet.filedName;
  await prisma.$transaction([
    prisma.topic.updateMany({ where: { sheetId }, data: { filed: false } }),
    prisma.topic.update({ where: { id: winner.id }, data: { filed: true } }),
    prisma.topicSheet.update({
      where: { id: sheetId },
      data: {
        filedName: picked.name,
        filedScore: picked.selfScore,
        tieCount: picked.tieCount,
        filingLine: line,
      },
    }),
  ]);

  const detail = `WEAK_TOPIC for ${sheet.user.email} on ${when}. ${sheet.title}. ${line}`;
  await writeAudit(actorId, "sheet.file", "TopicSheet", sheetId, detail);

  if (picked.name !== previous && sheet.user.notifyOnFiling && sheet.user.active) {
    await prisma.notification.create({
      data: {
        userId: sheet.userId,
        title: picked.tieCount > 1 ? "Tie filed by alphabet" : "Weak topic filed",
        body: `${when} · ${sheet.title} · ${line}`,
      },
    });
  }

  return detail;
}
