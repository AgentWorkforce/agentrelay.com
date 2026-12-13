export const DEFAULT_REPO = 'agentworkforce/relay';
export const STAR_CACHE_TTL_MS = 60 * 60 * 1000;

export type StarCount = { count: string; expiresAt: number };

export function formatStarCount(stars: number): string {
  return stars >= 1000 ? `${(stars / 1000).toFixed(1)}k` : String(stars);
}

export async function fetchStarCount(repo: string, options: RequestInit): Promise<StarCount | null> {
  try {
    const response = await fetch(`https://api.github.com/repos/${repo}`, {
      ...options,
      headers: { Accept: 'application/vnd.github+json', ...options.headers },
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) return null;

    const { stargazers_count: stars } = await response.json();
    if (!Number.isSafeInteger(stars) || stars < 0) return null;

    // A cached server response may predate the visitor's last successful lookup.
    const fetchedAt = Date.parse(response.headers.get('date') ?? '') || Date.now();
    return { count: formatStarCount(stars), expiresAt: fetchedAt + STAR_CACHE_TTL_MS };
  } catch {
    return null;
  }
}
