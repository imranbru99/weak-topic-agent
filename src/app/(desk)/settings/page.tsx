import type { Metadata } from "next";
import { Flash, PageIntro } from "@/components/bits";
import { PasswordForm } from "@/components/forms";
import { topicEnabled } from "@/lib/settings";
import { requireUser } from "@/server/session";

export const metadata: Metadata = { title: "Preferences" };

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  const query = await searchParams;
  const saved = Array.isArray(query.saved) ? query.saved[0] : query.saved;
  const enabled = await topicEnabled();
  return (
    <div className="stack">
      <PageIntro
        title="Preferences"
        lede={`Notices are ${user.notifyOnFiling ? "on" : "off"} for your account. topicEnabled for the install is ${enabled ? "on" : "off"}. Only an admin changes the install flag.`}
      />
      <Flash saved={saved} />
      <h2>Password</h2>
      <PasswordForm />
    </div>
  );
}
