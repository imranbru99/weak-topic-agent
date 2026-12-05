import { parseDay } from "@/lib/dates";
import type { SheetFilters } from "@/lib/types";

export type TopicInput = {
  name: string;
  selfScore: number;
  comment: string;
};

export type SheetInput = {
  title: string;
  course: string;
  note: string;
  notedOn: Date;
  topics: TopicInput[];
};

export function cleanEmail(value: FormDataEntryValue | null) {
  return String(value || "").trim().toLowerCase();
}

export function validEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 120;
}

export function cleanText(value: FormDataEntryValue | null, max: number) {
  return String(value || "").replace(/\s+/g, " ").trim().slice(0, max);
}

export function slugify(value: string) {
  const slug = value
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
  return slug || "note";
}

export function safeNext(value: FormDataEntryValue | null) {
  const next = String(value || "");
  if (!next.startsWith("/") || next.startsWith("//") || next.includes("\\")) return "/dashboard";
  return next;
}

export function readFilters(params: Record<string, string | string[] | undefined>): SheetFilters {
  const one = (key: string) => {
    const value = params[key];
    return Array.isArray(value) ? value[0] || "" : value || "";
  };
  return {
    q: one("q").trim().slice(0, 80),
    course: one("course").trim().slice(0, 80),
    from: one("from"),
    to: one("to"),
    filed: one("filed"),
    ties: one("ties"),
    ownerId: one("ownerId"),
  };
}

export function parseSheet(formData: FormData): { ok: true; data: SheetInput } | { ok: false; error: string } {
  const title = cleanText(formData.get("title"), 80);
  const course = cleanText(formData.get("course"), 80);
  const note = cleanText(formData.get("note"), 500);
  const notedOn = parseDay(String(formData.get("notedOn") || ""));
  if (title.length < 2) return { ok: false, error: "Give the sheet a title." };
  if (!notedOn) return { ok: false, error: "Choose the day you wrote the scores." };

  const names = formData.getAll("topicName");
  const scores = formData.getAll("topicScore");
  const comments = formData.getAll("topicComment");
  const topics: TopicInput[] = [];
  const seen = new Set<string>();

  for (let index = 0; index < names.length; index += 1) {
    const name = cleanText(names[index] ?? null, 60);
    const comment = cleanText(comments[index] ?? null, 160);
    const rawScore = String(scores[index] ?? "").trim();
    if (!name && !comment) continue;
    if (!name) return { ok: false, error: "Every scored row needs a topic name." };
    if (!/^\d+$/.test(rawScore)) return { ok: false, error: `Give ${name} a self score from 0 to 10.` };
    const selfScore = Number(rawScore);
    if (!Number.isInteger(selfScore) || selfScore < 0 || selfScore > 10) {
      return { ok: false, error: `${name} needs a whole self score from 0 to 10.` };
    }
    const key = name.toLocaleLowerCase("en");
    if (seen.has(key)) return { ok: false, error: `“${name}” is listed twice. Use one row per topic.` };
    seen.add(key);
    topics.push({ name, selfScore, comment });
  }

  if (topics.length < 1) return { ok: false, error: "Add at least one topic." };
  if (topics.length > 12) return { ok: false, error: "A sheet holds at most 12 topics." };
  return { ok: true, data: { title, course, note, notedOn, topics } };
}
