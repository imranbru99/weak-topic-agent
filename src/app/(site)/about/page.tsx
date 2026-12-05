import type { Metadata } from "next";
import { PageIntro } from "@/components/bits";

export const metadata: Metadata = {
  title: "About",
  description: "Weak Topic is a paper desk for self scores, published by Imran Ahmed from a studio in Dhaka.",
};

export default function AboutPage() {
  return (
    <article className="prose">
      <PageIntro
        kicker="The studio"
        title="A notebook that underlines one topic"
        lede="Weak Topic is a small install for learners who want a fair way to choose what to study next."
      />
      <p>
        The studio sits at 12 Green Road, Dhaka. Leila Marsh keeps the admin seat. Jonah Pell keeps the staff seat for
        tutor groups. Learners such as Mara Ellison keep their own sheets. The product is published by Imran Ahmed.
      </p>
      <p>
        The page is paper coloured, in daylight or in night paper. One red pencil line runs under the header and again
        under the filed topic. Nothing else on the desk uses that red, because a page of red starts to look like a set
        of alarms. A self score is not an alarm.
      </p>
      <p>
        Accounts are ADMIN, STAFF, and USER. Staff can edit sheets, run WEAK_TOPIC, and write the journal. Staff cannot
        edit roles or delete users. Those two actions are refused in the server actions even if a form is altered.
      </p>
      <p>
        Notices stay inside the install. There is no email delivery, no card checkout, no file upload, and no live
        model. The rule is ordinary comparison: lowest score, then alphabetical name.
      </p>
    </article>
  );
}
