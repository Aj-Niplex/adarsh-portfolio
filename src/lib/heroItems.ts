// Cards for the scroll hero. Everything here comes from the project data, so the cards can
// never say something the project pages do not say.
import { projects, TIERS } from "./projects";

export type HeroItem = {
  id: string;
  kicker: string;
  title: string;
  text: string;
  href: string;
  count?: string;
  countLabel?: string;
  logo?: { src: string; alt: string };
};

const GROUP = /^(.+?), (\d+) tools?: (.+)$/;

function sentence(text: string) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function heroItems(): HeroItem[] {
  const items: HeroItem[] = projects.map((p) => ({
    id: p.slug,
    kicker: TIERS[p.tier].title,
    title: p.name,
    text: p.tagline,
    href: "/projects/" + p.slug,
    logo: p.logo
  }));

  return items;
}
