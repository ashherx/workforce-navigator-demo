import type { Metadata } from "next";
import Link from "next/link";
import "@fontsource-variable/overpass";
import "@fontsource-variable/public-sans";
import "./globals.css";

export const metadata: Metadata = {
  title: "Next Stop, a workforce navigator demo",
  description: "A demo that turns a job seeker's situation into an ordered plan. Uses sample data only.",
  robots: { index: false },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a className="skip" href="#main">Skip to main content</a>
        <p className="demo-note">
          Demo by Outstep. All services, phone numbers and wages are made up. Please don’t enter personal details.
        </p>
        <header className="top">
          <Link href="/" className="brand">
            <svg width="34" height="18" viewBox="0 0 34 18" aria-hidden="true">
              <path d="M4 9h26" stroke="currentColor" strokeWidth="4" />
              <circle cx="7" cy="9" r="5" fill="#fff" stroke="currentColor" strokeWidth="3" />
              <circle cx="27" cy="9" r="6" fill="var(--sun)" stroke="currentColor" strokeWidth="3" />
            </svg>
            Next Stop
          </Link>
          <nav aria-label="Main">
            <Link href="/">Find my next steps</Link>
            <Link href="/staff">Staff view</Link>
          </nav>
        </header>
        <main id="main">{children}</main>
      </body>
    </html>
  );
}
