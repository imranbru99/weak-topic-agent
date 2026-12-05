import type { Metadata } from "next";
import { Flash, PageIntro } from "@/components/bits";
import { ProfileForm } from "@/components/forms";
import { requireUser } from "@/server/session";

export const metadata: Metadata = { title: "Profile" };

export default async function ProfilePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  const query = await searchParams;
  const saved = Array.isArray(query.saved) ? query.saved[0] : query.saved;
  return (
    <div className="stack">
      <PageIntro title="Profile" lede={`${user.email} · ${user.role}`} />
      <Flash saved={saved} />
      <ProfileForm name={user.name} phone={user.phone} address={user.address} notifyOnFiling={user.notifyOnFiling} />
    </div>
  );
}
