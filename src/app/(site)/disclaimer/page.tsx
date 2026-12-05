import type { Metadata } from "next";
import { Disclaimer } from "@/components/disclaimer";
import { PageIntro } from "@/components/bits";

export const metadata: Metadata = {
  title: "Disclaimer",
  description: "Weak Topic files a study priority from self scores. It does not mark exams or measure ability.",
};

export default function DisclaimerPage() {
  return (
    <article className="prose">
      <PageIntro kicker="Disclaimer" title="A study priority, not a verdict" />
      <Disclaimer />
      <p>
        A low self score can mean the topic is new, the explanation was rushed, or you were tired when you wrote the
        number. It cannot tell a school what you are capable of. Teachers who want attainment data should use their
        own marked work, kept somewhere else.
      </p>
      <p>
        The alphabetical tie-break is a bookkeeping rule so the sheet has one underlined name. It is not a judgment
        that the earlier name is more important in the world.
      </p>
    </article>
  );
}
