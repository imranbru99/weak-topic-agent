import type { Metadata } from "next";
import { PageIntro } from "@/components/bits";

export const metadata: Metadata = {
  title: "Terms",
  description: "Terms for using a Weak Topic install.",
};

export default function TermsPage() {
  return (
    <article className="prose">
      <PageIntro kicker="Terms" title="How to use this desk" />
      <p>
        Weak Topic is a record of self scores you choose to write. You keep the meaning of those numbers. Do not enter
        another person’s private scores unless you are their tutor on this install and they know the sheet is shared
        with staff.
      </p>
      <p>
        Do not use the filed topic as a grade, a ranking, or a disciplinary note. The product will not help you do
        that, and these terms forbid pretending that it did. Seats are opened by an admin. Misuse of a staff seat,
        including attempts to change roles or delete accounts, is refused by the server and may be audited.
      </p>
      <p>
        The install is provided as a local studio tool. Journal posts are opinion and method, not a promise about
        exam performance. Pricing pages describe seats. They are not an offer you can accept by card.
      </p>
    </article>
  );
}
