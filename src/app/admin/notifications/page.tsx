import type { Metadata } from "next";
import { Flash, PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { deleteNotification } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "All notices" };

function one(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function AdminNoticesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("notifications.read");
  const query = await searchParams;
  const notes = await prisma.notification.findMany({
    orderBy: { createdAt: "desc" },
    take: 80,
    include: { user: true },
  });
  return (
    <div className="stack">
      <PageIntro title="All notices" lede="In-app notes across accounts. Deleting one does not email anyone." />
      <Flash saved={one(query.saved)} />
      {notes.map((note) => (
        <article key={note.id} className="card stack">
          <p className="kicker">
            {formatWhen(note.createdAt)} · {note.user.name} · {note.read ? "Read" : "Unread"}
          </p>
          <h2>{note.title}</h2>
          <p>{note.body}</p>
          <form action={deleteNotification}>
            <input type="hidden" name="id" value={note.id} />
            <button className="btn btn-small" type="submit">
              Delete notice
            </button>
          </form>
        </article>
      ))}
      {notes.length === 0 ? <p className="empty">No notices.</p> : null}
    </div>
  );
}
