import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/components/bits";

export const metadata: Metadata = {
  title: "Forbidden",
  description: "This Weak Topic seat cannot open that page.",
  robots: { index: false, follow: false },
};

export default function ForbiddenPage() {
  return (
    <article className="prose">
      <PageIntro kicker="Seat limit" title="That page is closed" lede="Your account is signed in, and this action is outside the seat." />
      <p>
        Learners can open their own sheets. Staff can open the studio except for role editing and account deletion.
        Those two stay with an admin, and the server actions refuse them for everyone else.
      </p>
      <p>
        <Link href="/dashboard">Return to the desk</Link>
      </p>
    </article>
  );
}
