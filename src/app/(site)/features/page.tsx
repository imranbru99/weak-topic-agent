import type { Metadata } from "next";
import { PageIntro } from "@/components/bits";

export const metadata: Metadata = {
  title: "Features",
  description: "Sheets, the WEAK_TOPIC job, CSV export, a journal, and a studio desk with role limits.",
};

const FEATURES = [
  ["Sheets", "A dated page with a course, a note, and up to twelve topics. Each topic has one self score."],
  ["WEAK_TOPIC", "A queued job files the lowest score. Ties break to the alphabetical name. The flag is topicEnabled."],
  ["Desk views", "Filed sheets, sheets still waiting, ties, a month calendar, and a board of underlined names."],
  ["CSV", "Download one row per topic, with the filed name and the tie count, for your sheets or for the whole install."],
  ["Notices", "An in-app note when the filed name changes. Nothing is emailed."],
  ["Studio", "Accounts, roles, audit, journal, quotes, pricing copy, and a media register of paths. No uploads."],
  ["Night paper", "A dark and light theme on the same paper palette, with the red line kept as a line."],
  ["Roles", "Admins edit roles and delete accounts. Staff server actions refuse both."],
];

export default function FeaturesPage() {
  return (
    <article>
      <PageIntro kicker="On this install" title="What the desk actually does" lede="Every feature is a record of scores you typed. None of them predicts a grade." />
      <div className="grid-2">
        {FEATURES.map(([title, body]) => (
          <section key={title} className="card">
            <h2>{title}</h2>
            <p>{body}</p>
          </section>
        ))}
      </div>
    </article>
  );
}
