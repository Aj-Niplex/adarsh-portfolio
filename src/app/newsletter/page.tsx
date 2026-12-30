import type { Metadata } from "next";
import Link from "next/link";
import { DooIcon } from "@/components/doodles/DooIcon";
import { NewsletterForm } from "@/components/NewsletterForm";
import { pageMeta } from "@/lib/meta";

export const metadata: Metadata = {
  ...pageMeta({
    title: "Newsletter",
    description: "Product updates about NiPlex-Harness, NiPlex-MCP, NiPlex Play, Vanshi, ThreadForge-MCP, Rei-kun-Bot and Niplex Research AI.",
    path: "/newsletter"
  }),
  robots: { index: false, follow: true }
};

export default function NewsletterPage() {
  return (
    <main className="container page">
      <p className="crumbs"><Link href="/">Home</Link> / Newsletter</p>
      <div className="page-head">
        <span className="pill pill-accent"><DooIcon name="envelope-default" size={13} aria-hidden /> Rare dispatches</span>
      </div>
      <h1>Newsletter</h1>
      <p className="lead">Updates on NiPlex-Harness, NiPlex-MCP, NiPlex Play, Vanshi, ThreadForge-MCP, Rei-kun-Bot and Niplex Research AI. No account needed, just an email address.</p>
      <div className="signup-card">
        <NewsletterForm tone="page" />
        <ul className="signup-points">
          <li>The emails are about these projects only, and they are sent rarely.</li>
          <li>The address is kept with the wording you agreed to and the date, only for these emails.</li>
          <li>
            You can leave any time on the <Link href="/unsubscribe">unsubscribe page</Link>. The address is deleted with it.
          </li>
        </ul>
      </div>
      <p className="signup-more">
        Want an account for the assistant as well? <Link href="/signup">Sign up here</Link>.
      </p>
    </main>
  );
}
