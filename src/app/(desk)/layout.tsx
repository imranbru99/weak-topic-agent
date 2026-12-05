import { headers } from "next/headers";
import { DeskShell, SiteFooter, SiteHeader } from "@/components/shells";
import { publicBrand } from "@/lib/settings";
import { requireUser } from "@/server/session";

export const metadata = { robots: { index: false, follow: false } };

export default async function DeskLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const path = (await headers()).get("x-pathname") || "";
  const brand = await publicBrand();
  return (
    <>
      <SiteHeader user={user} />
      <main id="main" className="wrap">
        <DeskShell user={user} path={path}>
          {children}
        </DeskShell>
      </main>
      <SiteFooter supportEmail={brand.supportEmail} />
    </>
  );
}
