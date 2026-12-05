"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { enqueueWeakTopic, processDueJobs } from "@/lib/jobs";
import { can, isAdmin } from "@/lib/permissions";
import type { FormState } from "@/lib/types";
import { cleanEmail, cleanText, slugify, validEmail } from "@/lib/validators";
import { requireDesk, requirePermission } from "@/server/session";

function bounce(path: string): never {
  revalidatePath(path);
  revalidatePath("/admin");
  redirect(`${path}?saved=1`);
}

export async function saveUser(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requirePermission("users.write");
  const id = String(formData.get("id") || "");
  const name = cleanText(formData.get("name"), 80);
  const email = cleanEmail(formData.get("email"));
  const phone = cleanText(formData.get("phone"), 40);
  const address = cleanText(formData.get("address"), 180);
  const roleId = String(formData.get("roleId") || "");
  const active = formData.get("active") === "on";
  const notifyOnFiling = formData.get("notifyOnFiling") === "on";
  const password = String(formData.get("password") || "");

  if (name.length < 2) return { error: "Enter a name." };
  if (!validEmail(email)) return { error: "Enter a valid email." };

  const existing = id ? await prisma.user.findUnique({ where: { id }, include: { role: true } }) : null;
  if (id && !existing) return { error: "Account not found." };
  if (existing && !isAdmin(actor) && existing.role.name === "ADMIN") {
    return { error: "Staff accounts cannot edit an admin." };
  }

  let roleIdToSave = "";
  if (!isAdmin(actor)) {
    if (existing) {
      roleIdToSave = existing.roleId;
    } else {
      const member = await prisma.role.findUnique({ where: { name: "USER" } });
      if (!member) return { error: "The learner role is missing." };
      roleIdToSave = member.id;
    }
    if (roleId && roleId !== roleIdToSave) {
      return { error: "Staff accounts cannot edit roles." };
    }
  } else {
    const role = await prisma.role.findUnique({ where: { id: roleId } });
    if (!role) return { error: "Choose a role." };
    roleIdToSave = role.id;
    if (existing && existing.role.name === "ADMIN" && role.name !== "ADMIN") {
      const admins = await prisma.user.count({ where: { role: { name: "ADMIN" }, active: true, NOT: { id } } });
      if (admins < 1) return { error: "Keep at least one active admin account." };
    }
  }

  if (id && existing) {
    const clash = await prisma.user.findFirst({ where: { email, NOT: { id } } });
    if (clash) return { error: "That email is already in use." };
    if (password && (password.length < 8 || password.length > 72)) {
      return { error: "A replacement password must be 8 to 72 characters." };
    }
    if (!isAdmin(actor) && existing.role.name === "ADMIN") {
      return { error: "Staff accounts cannot edit an admin." };
    }
    await prisma.user.update({
      where: { id },
      data: {
        name,
        email,
        phone,
        address,
        roleId: roleIdToSave,
        active,
        notifyOnFiling,
        ...(password ? { passwordHash: await bcrypt.hash(password, 10) } : {}),
      },
    });
    await writeAudit(actor.id, "user.update", "User", id, `Updated ${email}.`);
    bounce(`/admin/users/${id}`);
  }

  if (password.length < 8 || password.length > 72) return { error: "Set a password of 8 to 72 characters." };
  const clash = await prisma.user.findUnique({ where: { email } });
  if (clash) return { error: "That email is already in use." };
  const created = await prisma.user.create({
    data: {
      name,
      email,
      phone,
      address,
      roleId: roleIdToSave,
      active,
      notifyOnFiling,
      passwordHash: await bcrypt.hash(password, 10),
    },
  });
  await writeAudit(actor.id, "user.create", "User", created.id, `Created ${email}.`);
  bounce(`/admin/users/${created.id}`);
}

export async function deleteUser(formData: FormData) {
  const actor = await requireDesk();
  if (actor.role !== "ADMIN" || !isAdmin(actor) || !can(actor, "users.delete")) redirect("/forbidden");
  const id = String(formData.get("id") || "");
  if (formData.get("confirm") !== "on") redirect(`/admin/users/${id}?error=confirm`);
  if (actor.id === id) redirect(`/admin/users/${id}?error=self`);
  const target = await prisma.user.findUnique({ where: { id }, include: { role: true } });
  if (!target) redirect("/admin/users");
  if (target.role.name === "ADMIN") {
    const admins = await prisma.user.count({ where: { role: { name: "ADMIN" }, active: true } });
    if (admins <= 1) redirect(`/admin/users/${id}?error=last-admin`);
  }
  await prisma.user.delete({ where: { id } });
  await writeAudit(actor.id, "user.delete", "User", id, `Deleted ${target.email}.`);
  revalidatePath("/admin/users");
  redirect("/admin/users?saved=1");
}

export async function saveRole(formData: FormData) {
  const actor = await requireDesk();
  if (actor.role !== "ADMIN" || !isAdmin(actor) || !can(actor, "roles.write")) redirect("/forbidden");
  const id = String(formData.get("id") || "");
  const description = cleanText(formData.get("description"), 400);
  const permissionIds = formData.getAll("permissionId").map((value) => String(value));
  const role = await prisma.role.findUnique({ where: { id } });
  if (!role) redirect("/admin/roles");
  if (description.length < 8) redirect(`/admin/roles/${id}?error=description`);
  if (role.name === "ADMIN" && permissionIds.length === 0) {
    redirect(`/admin/roles/${id}?error=admin-empty`);
  }

  const permissions = await prisma.permission.findMany({ where: { id: { in: permissionIds } } });
  await prisma.rolePermission.deleteMany({ where: { roleId: id } });
  if (permissions.length) {
    await prisma.rolePermission.createMany({
      data: permissions.map((permission) => ({ roleId: id, permissionId: permission.id })),
    });
  }
  await prisma.role.update({ where: { id }, data: { description } });
  await writeAudit(actor.id, "role.update", "Role", id, `Updated ${role.name} permissions (${permissions.length}).`);
  revalidatePath(`/admin/roles/${id}`);
  revalidatePath("/admin/roles");
  redirect(`/admin/roles/${id}?saved=1`);
}

export async function saveSettings(formData: FormData) {
  const actor = await requirePermission("settings.write");
  const entries: Array<[string, string]> = [
    ["companyName", cleanText(formData.get("companyName"), 80) || "Weak Topic"],
    ["supportEmail", cleanEmail(formData.get("supportEmail")) || "hello@weaktopic.test"],
    ["logName", cleanText(formData.get("logName"), 80) || "Self-score sheets"],
    ["topicEnabled", formData.get("topicEnabled") === "on" ? "true" : "false"],
  ];
  if (!validEmail(entries[1][1])) redirect("/admin/settings?error=email");
  for (const [key, value] of entries) {
    await prisma.setting.upsert({
      where: { key },
      update: { value },
      create: { key, value },
    });
  }
  await writeAudit(actor.id, "settings.update", "Setting", null, `topicEnabled=${entries[3][1]}.`);
  revalidatePath("/");
  revalidatePath("/admin/settings");
  revalidatePath("/dashboard");
  revalidatePath("/guide");
  redirect("/admin/settings?saved=1");
}

export async function enqueueFiling(formData: FormData) {
  const actor = await requirePermission("jobs.process");
  const sheetId = String(formData.get("sheetId") || "");
  const sheet = await prisma.topicSheet.findUnique({ where: { id: sheetId }, include: { user: true } });
  if (!sheet) redirect("/admin/jobs?error=sheet");
  const job = await enqueueWeakTopic(sheetId, actor.id);
  await writeAudit(
    actor.id,
    "job.enqueue",
    "Job",
    job?.id || sheetId,
    job ? `Queued WEAK_TOPIC for “${sheet.title}”.` : `WEAK_TOPIC was already queued for “${sheet.title}”.`,
  );
  revalidatePath("/admin/jobs");
  redirect(job ? `/admin/jobs/${job.id}?saved=1` : "/admin/jobs?error=duplicate");
}

export async function processJobs() {
  const actor = await requirePermission("jobs.process");
  const summary = await processDueJobs();
  await writeAudit(
    actor.id,
    "job.process",
    "Job",
    null,
    `Processed ${summary.processed}. Completed ${summary.completed}. Failed ${summary.failed}.`,
  );
  revalidatePath("/admin/jobs");
  revalidatePath("/dashboard");
  revalidatePath("/sheets");
  revalidatePath("/filed");
  revalidatePath("/open");
  revalidatePath("/admin/filings");
  redirect(`/admin/jobs?saved=1&processed=${summary.processed}&completed=${summary.completed}&failed=${summary.failed}`);
}

export async function savePost(_prev: FormState, formData: FormData): Promise<FormState> {
  const actor = await requirePermission("blog.write");
  const id = String(formData.get("id") || "");
  const title = cleanText(formData.get("title"), 140);
  const excerpt = cleanText(formData.get("excerpt"), 240);
  const content = String(formData.get("content") || "").trim().slice(0, 20000);
  const authorName = cleanText(formData.get("authorName"), 80) || actor.name;
  const published = formData.get("published") === "on";
  let slug = slugify(String(formData.get("slug") || title));
  if (title.length < 4) return { error: "Give the post a title." };
  if (excerpt.length < 12) return { error: "Write a short excerpt." };
  if (content.length < 40) return { error: "Write the post before saving." };

  if (id) {
    const clash = await prisma.blogPost.findFirst({ where: { slug, NOT: { id } } });
    if (clash) slug = `${slug}-${id.slice(-4)}`;
    await prisma.blogPost.update({
      where: { id },
      data: { title, excerpt, content, authorName, slug, published },
    });
    await writeAudit(actor.id, "blog.update", "BlogPost", id, `Updated “${title}”.`);
    revalidatePath("/blog");
    revalidatePath(`/blog/${slug}`);
    bounce(`/admin/blog/${id}`);
  }

  const clash = await prisma.blogPost.findUnique({ where: { slug } });
  if (clash) slug = `${slug}-${Date.now().toString().slice(-4)}`;
  const created = await prisma.blogPost.create({
    data: { title, excerpt, content, authorName, slug, published },
  });
  await writeAudit(actor.id, "blog.create", "BlogPost", created.id, `Created “${title}”.`);
  revalidatePath("/blog");
  bounce(`/admin/blog/${created.id}`);
}

export async function deletePost(formData: FormData) {
  const actor = await requirePermission("blog.write");
  const id = String(formData.get("id") || "");
  const post = await prisma.blogPost.findUnique({ where: { id } });
  if (!post) redirect("/admin/blog");
  await prisma.blogPost.delete({ where: { id } });
  await writeAudit(actor.id, "blog.delete", "BlogPost", id, `Deleted “${post.title}”.`);
  revalidatePath("/blog");
  redirect("/admin/blog?saved=1");
}

export async function saveTestimonial(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = String(formData.get("id") || "");
  const name = cleanText(formData.get("name"), 80);
  const role = cleanText(formData.get("role"), 80);
  const quote = cleanText(formData.get("quote"), 400);
  const published = formData.get("published") === "on";
  const sortOrder = Number(formData.get("sortOrder") || 0);
  if (name.length < 2 || quote.length < 12) redirect("/admin/testimonials?error=fields");
  const data = { name, role, quote, published, sortOrder: Number.isFinite(sortOrder) ? sortOrder : 0 };
  if (id) {
    await prisma.testimonial.update({ where: { id }, data });
  } else {
    await prisma.testimonial.create({ data });
  }
  await writeAudit(actor.id, "testimonial.save", "Testimonial", id || null, `Saved quote from ${name}.`);
  revalidatePath("/");
  revalidatePath("/admin/testimonials");
  redirect("/admin/testimonials?saved=1");
}

export async function deleteTestimonial(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = String(formData.get("id") || "");
  await prisma.testimonial.delete({ where: { id } });
  await writeAudit(actor.id, "testimonial.delete", "Testimonial", id, "Deleted a quote.");
  revalidatePath("/");
  redirect("/admin/testimonials?saved=1");
}

export async function savePlan(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = String(formData.get("id") || "");
  const name = cleanText(formData.get("name"), 60);
  const price = cleanText(formData.get("price"), 40);
  const period = cleanText(formData.get("period"), 40);
  const description = cleanText(formData.get("description"), 240);
  const features = String(formData.get("features") || "").trim().slice(0, 1000);
  const highlighted = formData.get("highlighted") === "on";
  const sortOrder = Number(formData.get("sortOrder") || 0);
  if (name.length < 2 || !price || features.length < 4) redirect("/admin/pricing?error=fields");
  const data = {
    name,
    price,
    period: period || "per install",
    description,
    features,
    highlighted,
    sortOrder: Number.isFinite(sortOrder) ? sortOrder : 0,
  };
  if (id) await prisma.pricingPlan.update({ where: { id }, data });
  else await prisma.pricingPlan.create({ data });
  await writeAudit(actor.id, "plan.save", "PricingPlan", id || null, `Saved plan ${name}.`);
  revalidatePath("/pricing");
  redirect("/admin/pricing?saved=1");
}

export async function deletePlan(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = String(formData.get("id") || "");
  await prisma.pricingPlan.delete({ where: { id } });
  await writeAudit(actor.id, "plan.delete", "PricingPlan", id, "Deleted a plan.");
  revalidatePath("/pricing");
  redirect("/admin/pricing?saved=1");
}

export async function saveMedia(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = String(formData.get("id") || "");
  const name = cleanText(formData.get("name"), 80);
  const path = cleanText(formData.get("path"), 160);
  const mime = cleanText(formData.get("mime"), 80);
  const note = cleanText(formData.get("note"), 240);
  if (name.length < 2 || !path.startsWith("/")) redirect("/admin/media?error=fields");
  const data = { name, path, mime: mime || "image/svg+xml", note };
  if (id) await prisma.mediaAsset.update({ where: { id }, data });
  else await prisma.mediaAsset.create({ data });
  await writeAudit(actor.id, "media.save", "MediaAsset", id || null, `Saved media ${name}.`);
  redirect("/admin/media?saved=1");
}

export async function deleteMedia(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = String(formData.get("id") || "");
  await prisma.mediaAsset.delete({ where: { id } });
  await writeAudit(actor.id, "media.delete", "MediaAsset", id, "Deleted a media note.");
  redirect("/admin/media?saved=1");
}

export async function deleteMessage(formData: FormData) {
  const actor = await requirePermission("messages.read");
  const id = String(formData.get("id") || "");
  await prisma.contactMessage.delete({ where: { id } });
  await writeAudit(actor.id, "message.delete", "ContactMessage", id, "Deleted a contact message.");
  redirect("/admin/contacts?saved=1");
}

export async function deleteNotification(formData: FormData) {
  const actor = await requirePermission("notifications.read");
  const id = String(formData.get("id") || "");
  await prisma.notification.delete({ where: { id } });
  await writeAudit(actor.id, "notification.delete", "Notification", id, "Deleted a notice.");
  redirect("/admin/notifications?saved=1");
}
