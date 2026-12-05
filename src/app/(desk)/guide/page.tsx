import type { Metadata } from "next";
import { PageIntro } from "@/components/bits";
import { SCORE_ANCHORS, SELF_SCORE_LINE, TIE_LINE } from "@/lib/copy";
import { topicEnabled } from "@/lib/settings";

export const metadata: Metadata = { title: "Guide" };

export default async function GuidePage() {
  const enabled = await topicEnabled();
  return (
    <article className="prose">
      <PageIntro title="How to log a sheet" lede="Write what you feel, not what you hope a marker would give you." />
      <p>
        topicEnabled is {enabled ? "on" : "off"} on this install. {TIE_LINE} {SELF_SCORE_LINE}
      </p>
      <ol>
        <li>Name the sheet after the sitting, such as Saturday study list.</li>
        <li>Add each topic once. Pick the anchor that matches today.</li>
        <li>Save. The filing clears until WEAK_TOPIC runs.</li>
        <li>Read the underlined name, then spend the next block of time on that topic only.</li>
      </ol>
      <ul className="score-list">
        {SCORE_ANCHORS.map((anchor) => (
          <li key={anchor.score}>
            <strong>{anchor.score}</strong>
            <span>{anchor.line}</span>
          </li>
        ))}
      </ul>
    </article>
  );
}
