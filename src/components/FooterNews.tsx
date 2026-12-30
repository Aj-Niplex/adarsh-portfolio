"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { NewsletterForm } from "./NewsletterForm";

/** The newsletter box at the bottom of every page. The newsletter page has its own form and the unsubscribe page is for leaving, so both leave it out. */
export function FooterNews() {
  const pathname = usePathname();
  if (pathname === "/newsletter" || pathname === "/unsubscribe") return null;
  return (
    <div className="container footer-news" role="region" aria-labelledby="footer-news-title">
      <div className="footer-news-copy">
        <h2 id="footer-news-title">Product updates and releases</h2>
        <p>
          Updates from NiPlex-Harness, NiPlex-MCP, NiPlex Play, Vanshi, ThreadForge-MCP, Rei-kun-Bot, and Niplex Research AI.{" "}
          <Link href="/newsletter">More about it</Link>.
        </p>
      </div>
      <NewsletterForm />
    </div>
  );
}
