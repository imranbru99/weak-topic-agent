"use server";

import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE, sessionCookieOptions, signSession } from "@/lib/auth";
import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import type { FormState } from "@/lib/types";
import { cleanEmail, cleanText, safeNext, validEmail } from "@/lib/validators";

export async function login(_prev: FormState, formData: FormData): Promise<FormState> {
  const email = cleanEmail(formData.get("email"));
  const password = String(formData.get("password") || "");
  const next = safeNext(formData.get("next"));
  if (!validEmail(email) || !password) return { error: "Enter the email and password for this install." };

  const user = await prisma.user.findUnique({ where: { email }, include: { role: true } });
  if (!user || !user.active) return { error: "That sign-in was not accepted." };
  const match = await bcrypt.compare(password, user.passwordHash);
  if (!match) return { error: "That sign-in was not accepted." };

  const token = await signSession({ sub: user.id, email: user.email, role: user.role.name });
  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, sessionCookieOptions());
  await writeAudit(user.id, "auth.login", "User", user.id, `Signed in ${user.email}.`);
  redirect(next);
}

export async function register(_prev: FormState, formData: FormData): Promise<FormState> {
  const name = cleanText(formData.get("name"), 80);
  const email = cleanEmail(formData.get("email"));
  const password = String(formData.get("password") || "");
  if (name.length < 2) return { error: "Enter the name you want on your sheets." };
  if (!validEmail(email)) return { error: "Enter a valid email." };
  if (password.length < 8 || password.length > 72) return { error: "Use a password of 8 to 72 characters." };

  const role = await prisma.role.findUnique({ where: { name: "USER" } });
  if (!role) return { error: "The learner role is missing. Ask an admin to seed the install." };
  const clash = await prisma.user.findUnique({ where: { email } });
  if (clash) return { error: "That email already has an account." };

  const created = await prisma.user.create({
    data: {
      name,
      email,
      passwordHash: await bcrypt.hash(password, 10),
      roleId: role.id,
    },
  });
  const token = await signSession({ sub: created.id, email: created.email, role: "USER" });
  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, sessionCookieOptions());
  await writeAudit(created.id, "auth.register", "User", created.id, `Registered ${email}.`);
  redirect("/dashboard");
}

export async function logout() {
  const jar = await cookies();
  jar.delete(SESSION_COOKIE);
  redirect("/");
}
