import Link from "next/link";
import { Disclaimer } from "@/components/disclaimer";
import { Logo } from "@/components/bits";
import { ThemeToggle } from "@/components/theme-toggle";
import type { SessionUser } from "@/lib/types";
import { logout } from "@/server/auth-actions";

const SITE = [
  ["/how-it-works", "How it works"],
  ["/method", "The rule"],
  ["/scale", "Scale"],
  ["/blog", "Journal"],
  ["/pricing", "Pricing"],
];

const DESK = [
  ["/dashboard", "Dashboard"],
  ["/sheets", "Sheets"],
  ["/sheets/new", "New sheet"],
  ["/filed", "Filed"],
  ["/open", "Waiting"],
  ["/ties", "Ties"],
  ["/calendar", "Calendar"],
  ["/board", "Board"],
  ["/export", "CSV"],
  ["/guide", "Guide"],
  ["/notifications", "Notices"],
  ["/profile", "Profile"],
  ["/settings", "Preferences"],
];

const ADMIN = [
  ["/admin", "Studio"],
  ["/admin/sheets", "Sheets"],
  ["/admin/filings", "Filings"],
  ["/admin/charts", "Charts"],
  ["/admin/users", "Accounts"],
  ["/admin/roles", "Roles"],
  ["/admin/permissions", "Permissions"],
  ["/admin/jobs", "Jobs"],
  ["/admin/audit", "Audit"],
  ["/admin/settings", "Settings"],
  ["/admin/blog", "Journal"],
  ["/admin/notifications", "Notices"],
  ["/admin/contacts", "Messages"],
  ["/admin/testimonials", "Quotes"],
  ["/admin/pricing", "Pricing"],
  ["/admin/media", "Media"],
  ["/admin/export", "CSV"],
];

function onPath(path: string, href: string) {
  if (href === "/admin" || href === "/dashboard" || href === "/sheets") {
    return path === href;
  }
  return path === href || path.startsWith(`${href}/`);
}

export function SiteHeader({ user }: { user: SessionUser | null }) {
  return (
    <header className="pencil-bar">
      <div className="bar-inner">
        <Logo />
        <nav className="nav-links" aria-label="Public">
          {SITE.map(([href, label]) => (
            <Link key={href} href={href}>
              {label}
            </Link>
          ))}
        </nav>
        <ThemeToggle />
        {user ? (
          <>
            <Link className="btn btn-small" href="/dashboard">
              Desk
            </Link>
            {user.role !== "USER" ? (
              <Link className="btn btn-small" href="/admin">
                Studio
              </Link>
            ) : null}
            <form action={logout}>
              <button className="btn btn-small" type="submit">
                Sign out
              </button>
            </form>
          </>
        ) : (
          <>
            <Link className="btn btn-small" href="/login">
              Sign in
            </Link>
            <Link className="btn btn-small btn-ink" href="/register">
              Open a sheet
            </Link>
          </>
        )}
      </div>
    </header>
  );
}

export function SiteFooter({ supportEmail }: { supportEmail: string }) {
  const links = [
    ["/about", "About"],
    ["/features", "Features"],
    ["/faq", "FAQ"],
    ["/contact", "Contact"],
    ["/privacy", "Privacy"],
    ["/terms", "Terms"],
    ["/disclaimer", "Disclaimer"],
    ["/boundaries", "Boundaries"],
    ["/accessibility", "Accessibility"],
    ["/server-error", "Server error"],
  ];
  return (
    <footer className="footer">
      <div className="footer-inner stack">
        <nav className="footer-links" aria-label="Footer">
          {links.map(([href, label]) => (
            <Link key={href} href={href}>
              {label}
            </Link>
          ))}
        </nav>
        <Disclaimer />
        <p>
          Studio notes stay on this install. Write to {supportEmail} through the contact form. Published by Imran Ahmed.
        </p>
      </div>
    </footer>
  );
}

export function DeskShell({ user, path, children }: { user: SessionUser; path: string; children: React.ReactNode }) {
  return (
    <div className="desk">
      <nav className="side" aria-label="Desk">
        {DESK.map(([href, label]) => (
          <Link key={href} href={href} aria-current={onPath(path, href) ? "page" : undefined}>
            {label}
          </Link>
        ))}
        {user.role !== "USER" ? <Link href="/admin">Studio</Link> : null}
      </nav>
      <div>{children}</div>
    </div>
  );
}

export function AdminShell({ user, path, children }: { user: SessionUser; path: string; children: React.ReactNode }) {
  return (
    <div className="desk">
      <nav className="side" aria-label="Studio">
        {ADMIN.map(([href, label]) => (
          <Link key={href} href={href} aria-current={onPath(path, href) ? "page" : undefined}>
            {label}
          </Link>
        ))}
        <Link href="/dashboard">Learner desk</Link>
        <span className="muted">
          {user.name}
          <br />
          {user.role}
        </span>
      </nav>
      <div>{children}</div>
    </div>
  );
}
