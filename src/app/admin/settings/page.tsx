import type { Metadata } from "next";
import { Flash, PageIntro } from "@/components/bits";
import { getSetting } from "@/lib/settings";
import { saveSettings } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata: Metadata = { title: "Settings" };

function one(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function SettingsAdminPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("settings.write");
  const query = await searchParams;
  const [companyName, supportEmail, logName, topicFlag] = await Promise.all([
    getSetting("companyName", "Weak Topic"),
    getSetting("supportEmail", "hello@weaktopic.test"),
    getSetting("logName", "Self-score sheets"),
    getSetting("topicEnabled", "true"),
  ]);
  return (
    <div className="stack">
      <PageIntro title="Settings" lede="topicEnabled is the switch for WEAK_TOPIC. Off means a job records a skip and leaves the filed topic alone." />
      <Flash saved={one(query.saved)} error={one(query.error)} />
      <form action={saveSettings} className="card form-grid">
        <label>
          Company name
          <input name="companyName" defaultValue={companyName} maxLength={80} />
        </label>
        <label>
          Support email label
          <input name="supportEmail" type="email" defaultValue={supportEmail} />
        </label>
        <label>
          Log name
          <input name="logName" defaultValue={logName} maxLength={80} />
        </label>
        <label className="check">
          <input type="checkbox" name="topicEnabled" defaultChecked={topicFlag === "true"} />
          topicEnabled — file the lowest self score when a job runs
        </label>
        <button className="btn btn-ink" type="submit">
          Save settings
        </button>
      </form>
    </div>
  );
}
