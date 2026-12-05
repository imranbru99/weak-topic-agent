import type { Metadata } from "next";
import { PageIntro } from "@/components/bits";

export const metadata: Metadata = {
  title: "Boundaries",
  description: "What Weak Topic will not do with a self score.",
};

export default function BoundariesPage() {
  return (
    <article className="prose">
      <PageIntro kicker="Boundaries" title="What this desk will not become" />
      <ul>
        <li>It will not convert a self score into a grade, a rank, or a predicted mark.</li>
        <li>It will not compare two learners and file a “weak student”.</li>
        <li>It will not email, text, or push a score to a parent or a school system.</li>
        <li>It will not accept uploads of exam papers or marked scripts.</li>
        <li>It will not call a model to decide the topic. The rule is lowest score, then alphabetical name.</li>
        <li>It will not let staff change roles or delete accounts.</li>
      </ul>
      <p>If a sheet starts to feel like surveillance, stop writing scores and talk to the person who holds the admin seat.</p>
    </article>
  );
}
