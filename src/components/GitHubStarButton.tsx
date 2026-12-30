import { DooIcon } from "@/components/doodles/DooIcon";
import { SITE } from "@/lib/site";

export interface GitHubStarButtonProps {
  href: string;
  label?: string;
  stars?: number;
  compact?: boolean;
}

export function GitHubStarButton({
  href,
  label = "Star on GitHub",
  stars,
  compact = false
}: GitHubStarButtonProps) {
  const showCount = typeof stars === "number" && Number.isFinite(stars) && stars >= 0;
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className={compact ? "gh-btn is-compact" : "gh-btn"}
    >
      <DooIcon name="star" size={compact ? 14 : 15} className="gh-btn-icon" aria-hidden />
      <span className="gh-btn-label">{label}</span>
      {showCount ? <span className="gh-btn-count">{stars.toLocaleString("en-IN")}</span> : null}
    </a>
  );
}

export interface GitHubFollowPillProps {
  compact?: boolean;
}

export function GitHubFollowPill({ compact = false }: GitHubFollowPillProps) {
  return (
    <a
      href={SITE.github}
      target="_blank"
      rel="noreferrer"
      className={compact ? "gh-follow is-compact" : "gh-follow"}
    >
      <DooIcon name="github" size={compact ? 14 : 15} aria-hidden />
      <span>Follow @{SITE.handle}</span>
    </a>
  );
}
