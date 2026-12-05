import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { deleteMessage } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "Message" };

export default async function MessagePage({ params }: { params: Promise<{ id: string }> }) {
  await requirePermission("messages.read");
  const { id } = await params;
  const message = await prisma.contactMessage.findUnique({ where: { id } });
  if (!message) notFound();
  return (
    <article className="stack prose">
      <PageIntro title={message.subject} lede={`${message.name} · ${message.email} · ${formatWhen(message.createdAt)}`} />
      <p>{message.message}</p>
      <form action={deleteMessage}>
        <input type="hidden" name="id" value={message.id} />
        <button className="btn" type="submit">
          Delete message
        </button>
      </form>
      <p>
        <Link href="/admin/contacts">All messages</Link>
      </p>
    </article>
  );
}
