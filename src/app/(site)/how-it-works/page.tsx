import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/components/bits";

export const metadata: Metadata = {
  title: "How it works",
  description: "Write self scores, save the sheet, and let WEAK_TOPIC file the lowest topic.",
};

export default function HowPage() {
  return (
    <article className="prose">
      <PageIntro
        kicker="Three moves"
        title="How a sheet becomes a filed topic"
        lede="You write the scores. The job files one name. You study that name before the topics that already feel steady."
      />
      <ol>
        <li>Open a sheet and name the day. Add each topic once. Give it a whole self score from 0 to 10.</li>
        <li>Save. The desk clears any previous filing and queues a WEAK_TOPIC job for that sheet.</li>
        <li>
          Run the queue from the studio button, or from the command <code>npm run jobs</code>. When topicEnabled is on,
          the job files the lowest score. A tie files the name that comes first alphabetically.
        </li>
      </ol>
      <p>
        The sample sheet is fractions 4, essays 7, graphs 4. The filed topic is fractions. Read the worked rule on the{" "}
        <Link href="/method">method page</Link>, and the meaning of each number on the <Link href="/scale">scale</Link>.
      </p>
      <p>
        If topicEnabled is off, the job still runs, writes an audit line, and leaves the filed name as it was. Only an
        admin can change that flag.
      </p>
    </article>
  );
}
