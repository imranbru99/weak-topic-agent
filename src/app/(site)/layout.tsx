import { SiteFooter, SiteHeader } from "@/components/shells";
import { getSessionUser } from "@/server/session";
import { publicBrand } from "@/lib/settings";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  let user = null;
  let supportEmail = "hello@weaktopic.test";
  try {
    user = await getSessionUser();
    supportEmail = (await publicBrand()).supportEmail;
  } catch {
    user = null;
  }
  return (
    <>
      <SiteHeader user={user} />
      <main id="main" className="wrap">
        {children}
      </main>
      <SiteFooter supportEmail={supportEmail} />
    </>
  );
}
