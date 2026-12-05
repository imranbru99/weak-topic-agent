import type { Metadata } from "next";
import { PageIntro } from "@/components/bits";
import { RuleBench } from "@/components/rule-bench";
import { SELF_SCORE_LINE, TIE_LINE } from "@/lib/copy";

export const metadata: Metadata = {
  title: "The filing rule",
  description: "WEAK_TOPIC files the lowest self score. A tie files the name that comes first alphabetically.",
};

export default function MethodPage() {
  return (
    <article className="stack prose">
      <PageIntro
        kicker="WEAK_TOPIC"
        title="Lowest score, then the alphabet"
        lede="The job looks only at the topics on one sheet. It does not compare you with anyone else, and it does not read an exam paper."
      />
      <ol>
        <li>Find the lowest self score on the sheet. Scores are whole numbers from 0 to 10.</li>
        <li>Keep every topic that sits on that score.</li>
        <li>Sort those names in English alphabetical order, ignoring capitals.</li>
        <li>File the name that comes first. Leave the other scores on the sheet.</li>
      </ol>
      <div className="card">
        <h2>The sample</h2>
        <ul>
          <li>fractions — 4</li>
          <li>essays — 7</li>
          <li>graphs — 4</li>
        </ul>
        <p>
          The lowest score is 4. Fractions and graphs share it. Essays is higher, so it is not a candidate. Fractions
          comes before graphs, so the filed topic is fractions. {TIE_LINE} {SELF_SCORE_LINE}
        </p>
      </div>
      <RuleBench />
    </article>
  );
}
