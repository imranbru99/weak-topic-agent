import type { Metadata } from "next";
import { Flash, PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { markAllNotifications, markNotification } from "@/server/account-actions";
import { requireUser } from "@/server/session";

export const metadata: Metadata = { title: "Notices" };

export default async function NoticesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  const query = await searchParams;
  const saved = Array.isArray(query.saved) ? query.saved[0] : query.saved;
  const notes = await prisma.notification.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 50 });
  return (
    <div className="stack">
      <PageIntro title="Notices" lede="These stay on the install. Weak Topic does not email them." />
      <Flash saved={saved} />
      {notes.some((note) => !note.read) ? (
        <form action={markAllNotifications}>
          <button className="btn" type="submit">
            Mark all read
          </button>
        </form>
      ) : null}
      {notes.length === 0 ? <p className="empty">No notices yet. A filing writes one when your preference is on.</p> : null}
      {notes.map((note) => (
        <article key={note.id} className="card stack">
          <p className="kicker">
            {formatWhen(note.createdAt)} · {note.read ? "Read" : "Unread"}
          </p>
          <h2>{note.title}</h2>
          <p>{note.body}</p>
          {note.read ? null : (
            <form action={markNotification}>
              <input type="hidden" name="id" value={note.id} />
              <button className="btn btn-small" type="submit">
                Mark read
              </button>
            </form>
          )}
        </article>
      ))}
    </div>
  );
}
