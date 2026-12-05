import type { Metadata } from "next";
import { Figtree, Newsreader } from "next/font/google";
import Script from "next/script";
import { publicBrand } from "@/lib/settings";
import "./globals.css";

const sans = Figtree({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-figtree",
  display: "swap",
});

const display = Newsreader({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-newsreader",
  display: "swap",
});

export const dynamic = "force-dynamic";

const description =
  "Weak Topic files the topic with the lowest self score, from 0 to 10. A tie files the name that comes first alphabetically. The number is a learner's own reading, not an exam result.";

export async function generateMetadata(): Promise<Metadata> {
  let company = "Weak Topic";
  try {
    company = (await publicBrand()).companyName;
  } catch {
    company = "Weak Topic";
  }
  return {
    metadataBase: new URL(process.env.APP_URL || "http://localhost:3000"),
    title: { default: `${company} · The lowest self score, filed`, template: `%s · ${company}` },
    description,
    applicationName: company,
    openGraph: { type: "website", siteName: company, title: company, description },
    twitter: { card: "summary", title: company, description },
    robots: { index: true, follow: true },
  };
}

const themeBoot = `(function(){try{var k="weaktopic-theme";var t=localStorage.getItem(k);if(t!=="light"&&t!=="dark"){t="light";}document.documentElement.setAttribute("data-theme",t);}catch(e){document.documentElement.setAttribute("data-theme","light");}})();`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${sans.variable} ${display.variable}`} data-theme="light" suppressHydrationWarning>
      <body>
        <Script id="theme-boot" strategy="beforeInteractive">
          {themeBoot}
        </Script>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
