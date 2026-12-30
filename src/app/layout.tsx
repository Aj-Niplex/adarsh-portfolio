import type { Metadata, Viewport } from "next";
import { Instrument_Sans, JetBrains_Mono, Patrick_Hand } from "next/font/google";
import "./globals.css";
import { AssistantGate } from "@/components/AssistantGate";
import { ConsentBanner } from "@/components/ConsentBanner";
import { DocsSearchModal } from "@/components/docs/DocsSearchModal";
import { JsonLd } from "@/components/JsonLd";
import { Footer, Header } from "@/components/SiteChrome";
import { SHARE_IMAGE } from "@/lib/meta";
import { META_DESCRIPTION, SITE } from "@/lib/site";

const instrumentSans = Instrument_Sans({
  subsets: ["latin"],
  variable: "--f-sans",
  display: "swap",
  preload: true
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--f-mono",
  display: "swap",
  preload: true
});

const patrickHand = Patrick_Hand({
  subsets: ["latin"],
  weight: "400",
  variable: "--f-hand",
  display: "swap",
  preload: true
});

const fontVars = [instrumentSans, jetbrainsMono, patrickHand].map((f) => f.variable).join(" ");

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: `${SITE.name} (${SITE.alias}) · AI agents and MCP servers`,
    template: `%s · ${SITE.name}`
  },
  description: META_DESCRIPTION,
  applicationName: SITE.alias,
  authors: [{ name: SITE.name, url: SITE.github }],
  creator: SITE.name,
  keywords: [
    "Adarsh Jaiswal",
    "AJ NiPlex",
    "Aj-Niplex",
    "NiPlex",
    "NiPlex-Harness",
    "NiPlex Play",
    "Vanshi",
    "ThreadForge-MCP",
    "Rei-kun-Bot",
    "Niplex Research AI",
    "MCP server",
    "Model Context Protocol",
    "AI agents"
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: SITE.alias,
    locale: "en_IN",
    url: SITE.url,
    title: `${SITE.name} (${SITE.alias})`,
    description: META_DESCRIPTION,
    images: [SHARE_IMAGE]
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE.name} (${SITE.alias})`,
    description: META_DESCRIPTION,
    images: [SHARE_IMAGE.url]
  },
  icons: { icon: "/logos/niplex-logo.png", apple: "/logos/niplex-logo.png" },
  robots: { index: true, follow: true },
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION || undefined,
    other: process.env.BING_SITE_VERIFICATION
      ? { "msvalidate.01": process.env.BING_SITE_VERIFICATION }
      : undefined
  }
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fdfaf2" },
    { media: "(prefers-color-scheme: dark)", color: "#121215" }
  ]
};

const personId = `${SITE.url}/#person`;

const identity = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${SITE.url}/#website`,
      url: SITE.url,
      name: `${SITE.name} (${SITE.alias})`,
      description: META_DESCRIPTION,
      inLanguage: "en",
      publisher: { "@id": personId }
    },
    {
      "@type": "Person",
      "@id": personId,
      name: SITE.name,
      alternateName: [SITE.alias, SITE.handle, SITE.brand],
      url: SITE.url,
      image: `${SITE.url}/logos/adarsh-mark.jpeg`,
      jobTitle: "AI agent and MCP developer",
      description:
        "Independent developer in India who builds AI agent systems and Model Context Protocol (MCP) servers, including NiPlex-Harness, NiPlex Play, Vanshi, and ThreadForge-MCP.",
      brand: {
        "@type": "Brand",
        name: SITE.brand,
        slogan: SITE.tagline,
        logo: `${SITE.url}/logos/niplex-logo.png`
      },
      address: { "@type": "PostalAddress", addressCountry: "IN" },
      knowsAbout: [
        "Model Context Protocol (MCP)",
        "AI agents",
        "Discord and Telegram bots",
        "Sandboxed code execution",
        "Human-in-the-loop approvals",
        "Multi-model fallback"
      ],
      sameAs: [SITE.github, SITE.linkedin, SITE.pagesSite, SITE.obsidian]
    }
  ]
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-mode="dark" className={fontVars} suppressHydrationWarning>
      <head>
        <meta name="color-scheme" content="dark light" />
        <script
          dangerouslySetInnerHTML={{
            __html:
              "(function(){var d=document.documentElement,m=null;try{m=localStorage.getItem('mode')}catch(e){}if(m!=='light'&&m!=='dark'){m=window.matchMedia&&window.matchMedia('(prefers-color-scheme: light)').matches?'light':'dark'}d.dataset.mode=m;var meta=document.querySelector('meta[name=\"color-scheme\"]');if(meta)meta.content=m;})();"
          }}
        />
        <JsonLd data={identity} />
      </head>
      <body>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <Header />
        <div id="main">{children}</div>
        <Footer />
        <DocsSearchModal />
        <AssistantGate />
        <ConsentBanner />
      </body>
    </html>
  );
}
