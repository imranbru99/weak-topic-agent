import type { Metadata } from "next";
import { PageIntro } from "@/components/bits";

export const metadata: Metadata = {
  title: "FAQ",
  description: "Answers about self scores, ties, the topicEnabled flag, and what Weak Topic refuses to do.",
};

const FAQ = [
  ["Is a self score an exam result?", "No. It is how solid you feel on that topic today, from 0 to 10. The filed name is the lowest of those feelings, not a mark."],
  ["What happens when two topics have the same lowest score?", "WEAK_TOPIC files the name that comes first alphabetically. Fractions is filed ahead of graphs when both are 4."],
  ["Can I list the same topic twice?", "No. Each name is allowed once per sheet, ignoring capitals, so the tie-break has a single row to file."],
  ["Who runs the job?", "Saving queues it. An admin or a staff account can press Run due jobs, or someone with the repo can run npm run jobs."],
  ["What is topicEnabled?", "An install flag. When it is off, WEAK_TOPIC writes an audit line and does not change the filed topic."],
  ["Can staff delete my account?", "No. The delete action and the role editor both refuse anyone who is not an admin."],
  ["Do you email the filing?", "No. Notices stay on the notices page. The contact form stores a message. This install does not send mail."],
  ["Can I export the scores?", "Yes. The desk downloads your topics as CSV. Admins with export permission can download every sheet."],
];

export default function FaqPage() {
  return (
    <article className="prose">
      <PageIntro kicker="Questions" title="Straight answers" />
      {FAQ.map(([question, answer]) => (
        <section key={question}>
          <h2>{question}</h2>
          <p>{answer}</p>
        </section>
      ))}
    </article>
  );
}
