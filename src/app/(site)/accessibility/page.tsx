import type { Metadata } from "next";
import { PageIntro } from "@/components/bits";

export const metadata: Metadata = {
  title: "Accessibility",
  description: "Keyboard access, contrast, and the day and night paper themes on Weak Topic.",
};

export default function AccessibilityPage() {
  return (
    <article className="prose">
      <PageIntro kicker="Access" title="Using the paper page" />
      <p>
        The desk is HTML forms and tables. Every control has a visible label. Focus is an ink outline, so the red
        pencil line is not the only way to see where you are. A skip link moves to the main content.
      </p>
      <p>
        Day paper uses dark ink on a warm sheet. Night paper uses light ink on a dark sheet. Choose either with the
        theme button. The choice is stored in this browser. The red line remains a line in both themes, including
        under the filed topic name.
      </p>
      <p>
        Self scores are available as text, not only as a bar. The scale page spells out what each number means. If a
        page is hard to use, write through the contact form and name the page.
      </p>
    </article>
  );
}
