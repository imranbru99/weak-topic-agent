import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/components/bits";

export const metadata: Metadata = {
  title: "Server error",
  description: "What to do when a Weak Topic page fails on the server.",
};

export default function ServerErrorPage() {
  return (
    <article className="prose">
      <PageIntro
        kicker="If a page fails"
        title="Server error"
        lede="This page explains a failure. It is not a broken route, and it is not a test crash."
      />
      <p>
        When the install cannot finish a request, you may see a short error screen with a chance to try again. Check
        that the database file is present, then reload the page you wanted. Sheets you already saved stay in SQLite.
      </p>
      <p>
        If the failure repeats, sign in as an admin and read the audit log, or write to the studio from the contact
        page once the public pages respond again. Include the time and the page address. Do not send passwords.
      </p>
      <p>
        <Link href="/">Back to the paper page</Link>
      </p>
    </article>
  );
}
