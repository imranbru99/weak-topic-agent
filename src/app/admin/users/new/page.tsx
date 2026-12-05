import type { Metadata } from "next";
import { PageIntro } from "@/components/bits";
import { UserForm } from "@/components/forms";
import { prisma } from "@/lib/db";
import { isAdmin } from "@/lib/permissions";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "New account" };

export default async function NewUserPage() {
  const actor = await requirePermission("users.write");
  const roles = await prisma.role.findMany({ orderBy: { name: "asc" } });
  return (
    <div className="stack">
      <PageIntro title="New account" lede="Staff can open a learner account. Only an admin can choose another role." />
      <UserForm roles={roles} allowRole={isAdmin(actor)} />
    </div>
  );
}
