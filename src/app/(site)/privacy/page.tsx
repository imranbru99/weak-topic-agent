import type { Metadata } from "next";
import { PageIntro } from "@/components/bits";

export const metadata: Metadata = {
  title: "Privacy",
  description: "What Weak Topic stores on this install, and what it does not send anywhere.",
};

export default function PrivacyPage() {
  return (
    <article className="prose">
      <PageIntro kicker="Privacy" title="What stays on this install" lede="Scores, names, and messages are rows in the SQLite file for this install." />
      <p>
        An account stores your name, email, a password hash, an optional phone and address, your role, and whether you
        want an in-app notice when a topic is filed. A sheet stores the day, the title, the course, your note, each
        topic name, each self score, and the filed result after WEAK_TOPIC runs.
      </p>
      <p>
        The session is an httpOnly cookie signed with HS256. It holds your account id, email, and role, and it expires
        after seven days. Sign out deletes the cookie.
      </p>
      <p>
        Contact messages are stored for the studio to read. They are not emailed. There is no payment provider, no
        upload bucket, and no model API. CSV downloads are generated when you ask for them and are not kept as a
        separate file.
      </p>
      <p>
        Admins can delete an account, which removes that person’s sheets. Staff cannot. You can edit your own profile
        and password from the desk. To ask for a copy or a deletion if you cannot sign in, use the contact form.
      </p>
    </article>
  );
}
