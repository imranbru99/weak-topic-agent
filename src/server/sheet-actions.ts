"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { canEditSheet, canWriteAll, canWriteSheets, resolveOwnerId } from "@/lib/access";
import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { enqueueWeakTopic } from "@/lib/jobs";
import type { FormState } from "@/lib/types";
import { parseSheet } from "@/lib/validators";
import { requireUser } from "@/server/session";

function refreshSheets() {
  revalidatePath("/dashboard");
  revalidatePath("/sheets");
  revalidatePath("/filed");
  revalidatePath("/open");
  revalidatePath("/ties");
  revalidatePath("/board");
  revalidatePath("/calendar");
  revalidatePath("/admin");
  revalidatePath("/admin/sheets");
  revalidatePath("/admin/filings");
  revalidatePath("/admin/jobs");
}

export async function saveSheet(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requireUser();
  if (!canWriteSheets(actor)) redirect("/forbidden");

  const parsed = parseSheet(formData);
  if (!parsed.ok) return { error: parsed.error };

  const id = String(formData.get("id") || "");
  const requestedOwner = String(formData.get("ownerId") || "");
  const ownerId = await resolveOwnerId(actor, requestedOwner);
  if (!ownerId) return { error: "Choose an active learner for this sheet." };

  if (id) {
    const existing = await prisma.topicSheet.findUnique({ where: { id } });
    if (!existing) return { error: "That sheet is no longer on the desk." };
    if (!canEditSheet(actor, existing.userId)) redirect("/forbidden");
    const nextOwner = canWriteAll(actor) ? ownerId : existing.userId;

    await prisma.$transaction(async (tx) => {
      await tx.topic.deleteMany({ where: { sheetId: id } });
      await tx.topicSheet.update({
        where: { id },
        data: {
          userId: nextOwner,
          title: parsed.data.title,
          course: parsed.data.course,
          note: parsed.data.note,
          notedOn: parsed.data.notedOn,
          filedName: "",
          filedScore: null,
          tieCount: 0,
          filingLine: "",
          topics: { create: parsed.data.topics },
        },
      });
    });
    await enqueueWeakTopic(id, actor.id);
    await writeAudit(actor.id, "sheet.update", "TopicSheet", id, `Updated “${parsed.data.title}” and queued WEAK_TOPIC.`);
    refreshSheets();
    redirect(`${returnBase(formData)}/${id}?saved=1`);
  }

  const created = await prisma.topicSheet.create({
    data: {
      userId: ownerId,
      title: parsed.data.title,
      course: parsed.data.course,
      note: parsed.data.note,
      notedOn: parsed.data.notedOn,
      topics: { create: parsed.data.topics },
    },
  });
  await enqueueWeakTopic(created.id, actor.id);
  await writeAudit(actor.id, "sheet.create", "TopicSheet", created.id, `Created “${parsed.data.title}” and queued WEAK_TOPIC.`);
  refreshSheets();
  redirect(`${returnBase(formData)}/${created.id}?saved=1`);
}

function returnBase(formData: FormData) {
  return String(formData.get("returnBase") || "") === "/admin/sheets" ? "/admin/sheets" : "/sheets";
}

export async function deleteSheet(formData: FormData) {
  const actor = await requireUser();
  const id = String(formData.get("id") || "");
  const sheet = await prisma.topicSheet.findUnique({ where: { id } });
  if (!sheet) redirect("/sheets");
  if (!canEditSheet(actor, sheet.userId)) redirect("/forbidden");
  if (formData.get("confirm") !== "on") redirect(`/sheets/${id}?error=confirm`);
  await prisma.topicSheet.delete({ where: { id } });
  await writeAudit(actor.id, "sheet.delete", "TopicSheet", id, `Deleted “${sheet.title}”.`);
  refreshSheets();
  redirect("/sheets?saved=1");
}
