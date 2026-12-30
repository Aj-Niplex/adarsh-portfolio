const GITHUB_USER = "Aj-Niplex";

/** Static baseline used when GitHub's API is unreachable or rate-limited. */
const FALLBACK_STARS: Record<string, number> = {
  "Niplex-obsidian-Research-AI": 2,
  "Rei-kun-Bot": 1,
  "Aj-Niplex.github.io": 1
};

/** Extract the repository name from a GitHub URL (e.g. `https://github.com/Aj-Niplex/Rei-kun-Bot`). */
export function repoNameFromUrl(url?: string): string | null {
  if (!url) return null;
  try {
    const u = new URL(url);
    if (!/(^|\.)github\.com$/i.test(u.hostname)) return null;
    const parts = u.pathname.split("/").filter(Boolean);
    if (parts.length < 2) return null;
    return parts[1].replace(/\.git$/i, "") || null;
  } catch {
    return null;
  }
}

/**
 * Server-side cached lookup of public GitHub repository star counts keyed by repo name.
 * Revalidates hourly and gracefully falls back to verified baseline counts on timeout/error.
 */
export async function getGitHubStars(): Promise<Record<string, number>> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 2500);

  try {
    const res = await fetch(`https://api.github.com/users/${GITHUB_USER}/repos?per_page=50`, {
      headers: {
        Accept: "application/vnd.github+json",
        "User-Agent": "adarsh-portfolio"
      },
      next: { revalidate: 3600 },
      signal: controller.signal
    });
    if (!res.ok) return { ...FALLBACK_STARS };

    const data: unknown = await res.json();
    if (!Array.isArray(data)) return { ...FALLBACK_STARS };

    const stars: Record<string, number> = { ...FALLBACK_STARS };
    for (const item of data) {
      if (
        item &&
        typeof item === "object" &&
        "name" in item &&
        typeof item.name === "string" &&
        "stargazers_count" in item &&
        typeof item.stargazers_count === "number"
      ) {
        stars[item.name] = item.stargazers_count;
      }
    }
    return stars;
  } catch {
    return { ...FALLBACK_STARS };
  } finally {
    clearTimeout(timer);
  }
}
