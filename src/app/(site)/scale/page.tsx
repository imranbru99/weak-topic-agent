import type { Metadata } from "next";
import { PageIntro } from "@/components/bits";
import { SCORE_ANCHORS } from "@/lib/copy";

export const metadata: Metadata = {
  title: "The 0 to 10 scale",
  description: "What each self score means on a Weak Topic sheet. None of these numbers is an exam mark.",
};

export default function ScalePage() {
  return (
    <article className="prose">
      <PageIntro
        kicker="Self scores"
        title="What the numbers mean"
        lede="Use the line that matches how the topic feels today. A 4 means you can start and then stall. It does not mean you scored 4 on a test."
      />
      <ul className="score-list">
        {SCORE_ANCHORS.map((anchor) => (
          <li key={anchor.score}>
            <strong>{anchor.score}</strong>
            <span>{anchor.line}</span>
          </li>
        ))}
      </ul>
      <p>
        Write the score you would still agree with if a tutor read it back. If two topics feel the same, give them the
        same number and let the alphabet break the tie. If one of them truly needs the hour, lower it by one point and
        save the sheet again.
      </p>
    </article>
  );
}
