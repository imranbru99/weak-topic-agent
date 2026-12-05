import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Flash, PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { isAdmin } from "@/lib/permissions";
import { saveRole } from "@/server/admin-actions";
import { requireDesk } from "@/server/session";

export const metadata: Metadata = { title: "Role" };

function one(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function RolePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const actor = await requireDesk();
  const { id } = await params;
  const query = await searchParams;
  const [role, permissions] = await Promise.all([
    prisma.role.findUnique({ where: { id }, include: { permissions: true } }),
    prisma.permission.findMany({ orderBy: { key: "asc" } }),
  ]);
  if (!role) notFound();
  const held = new Set(role.permissions.map((row) => row.permissionId));
  const admin = isAdmin(actor);
  return (
    <div className="stack">
      <PageIntro title={role.name} lede={admin ? "Changes apply the next time that person loads a page." : "Staff can read this role. The save action refuses anyone who is not an admin."} />
      <Flash saved={one(query.saved)} error={one(query.error)} />
      {admin ? (
        <form action={saveRole} className="card stack">
          <input type="hidden" name="id" value={role.id} />
          <label>
            Description
            <textarea name="description" defaultValue={role.description} required minLength={8} />
          </label>
          {permissions.map((permission) => (
            <label key={permission.id} className="check">
              <input type="checkbox" name="permissionId" value={permission.id} defaultChecked={held.has(permission.id)} />
              <span>
                <strong>{permission.name}</strong> — {permission.description}
              </span>
            </label>
          ))}
          <button className="btn btn-ink" type="submit">
            Save role
          </button>
        </form>
      ) : (
        <ul>
          {permissions
            .filter((permission) => held.has(permission.id))
            .map((permission) => (
              <li key={permission.id}>
                {permission.name}: {permission.description}
              </li>
            ))}
        </ul>
      )}
    </div>
  );
}
