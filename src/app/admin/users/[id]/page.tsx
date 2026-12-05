import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Flash, PageIntro } from "@/components/bits";
import { UserForm } from "@/components/forms";
import { prisma } from "@/lib/db";
import { isAdmin } from "@/lib/permissions";
import { deleteUser } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "Account" };

function one(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function UserPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const actor = await requirePermission("users.read");
  const { id } = await params;
  const query = await searchParams;
  const [user, roles] = await Promise.all([
    prisma.user.findUnique({ where: { id }, include: { role: true } }),
    prisma.role.findMany({ orderBy: { name: "asc" } }),
  ]);
  if (!user) notFound();
  const admin = isAdmin(actor);
  return (
    <div className="stack">
      <PageIntro title={user.name} lede={`${user.email} · ${user.role.name}`} />
      <Flash saved={one(query.saved)} error={one(query.error)} />
      {actor.permissions.includes("users.write") || admin ? (
        <UserForm
          allowRole={admin}
          roles={roles}
          user={{
            id: user.id,
            name: user.name,
            email: user.email,
            phone: user.phone,
            address: user.address,
            roleId: user.roleId,
            active: user.active,
            notifyOnFiling: user.notifyOnFiling,
          }}
        />
      ) : (
        <p className="muted">You can read this account. Editing needs the users.write permission.</p>
      )}
      {admin ? (
        <form action={deleteUser} className="card stack">
          <h2>Delete account</h2>
          <p>This removes the person and their sheets. Staff cannot reach this action.</p>
          <input type="hidden" name="id" value={user.id} />
          <label className="check">
            <input type="checkbox" name="confirm" />
            I understand this deletion is permanent
          </label>
          <button className="btn" type="submit">
            Delete account
          </button>
        </form>
      ) : (
        <p className="muted">Staff accounts cannot delete users.</p>
      )}
    </div>
  );
}
