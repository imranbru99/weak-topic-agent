import { prisma } from "@/lib/db";

export async function getSetting(key: string, fallback = "") {
  const row = await prisma.setting.findUnique({ where: { key } });
  return row?.value ?? fallback;
}

export async function topicEnabled() {
  return (await getSetting("topicEnabled", "true")) === "true";
}

export async function publicBrand() {
  const [companyName, supportEmail, logName] = await Promise.all([
    getSetting("companyName", "Weak Topic"),
    getSetting("supportEmail", "hello@weaktopic.test"),
    getSetting("logName", "Self-score sheets"),
  ]);
  return { companyName, supportEmail, logName };
}
