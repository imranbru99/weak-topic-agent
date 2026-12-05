import type { Metadata } from "next";
import { headers } from "next/headers";
import { AdminShell, SiteFooter, SiteHeader } from "@/components/shells";
import { publicBrand } from "@/lib/settings";
import { requireDesk } from "@/server/session";

export const metadata: Metadata = { robots: { index: false, follow: false }, title: "Studio" };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireDesk();
  const path = (await headers()).get("x-pathname") || "";
  const brand = await publicBrand();
  return (
    <>
      <SiteHeader user={user} />
      <main id="main" className="wrap">
        <AdminShell user={user} path={path}>
          {children}
        </AdminShell>
      </main>
      <SiteFooter supportEmail={brand.supportEmail} />
    </>
  );
}
