import type { Metadata } from "next";
import { PageIntro } from "@/components/bits";
import { ContactForm } from "@/components/forms";
import { getSessionUser } from "@/server/session";

export const metadata: Metadata = {
  title: "Contact",
  description: "Write to the Weak Topic studio. Messages stay on this install and are not emailed.",
};

export default async function ContactPage() {
  const user = await getSessionUser();
  return (
    <article className="grid-2">
      <div>
        <PageIntro
          kicker="Studio"
          title="Write to Weak Topic"
          lede="The form stores a message for the studio desk. It does not send email."
        />
        <p>Weak Topic, 12 Green Road, Dhaka.</p>
        <p>Publisher: Imran Ahmed. For the public product notes, use the journal. For a seat on this install, use the form.</p>
        <p>Support address on the install: hello@weaktopic.test. That address is a label in settings, not a mailbox.</p>
      </div>
      <ContactForm name={user?.name || ""} email={user?.email || ""} />
    </article>
  );
}
