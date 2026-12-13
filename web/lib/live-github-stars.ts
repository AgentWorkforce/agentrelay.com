import { fetchStarCount, STAR_CACHE_TTL_MS, type StarCount } from './github-stars';

const pending = new Map<string, Promise<StarCount | null>>();

function readCount(key: string): StarCount | null {
  try {
    const entry = JSON.parse(localStorage.getItem(key) ?? 'null');
    if (typeof entry?.count === 'string' && /^\d+(?:\.\d)?k?$/.test(entry.count) && Number.isFinite(entry.expiresAt)) {
      return entry;
    }
  } catch {
    // Storage can be blocked or contain an invalid entry.
  }
  return null;
}

function saveCount(key: string, entry: StarCount) {
  try {
    localStorage.setItem(key, JSON.stringify(entry));
  } catch {
    // The badge can still update without persistent storage.
  }
}

// Badges for the same repository share one request.
function refreshCount(repo: string) {
  const existing = pending.get(repo);
  if (existing) return existing;

  const request = fetchStarCount(repo, { cache: 'no-cache' }).finally(() => pending.delete(repo));
  pending.set(repo, request);
  return request;
}

export function watchStarCount(repo: string, initial: StarCount | null, onCount: (count: string) => void) {
  const key = `agentrelay:github-stars:${repo}`;
  let active = true;
  let timer: number;
  let latest = initial;

  function schedule(delay: number) {
    window.clearTimeout(timer);
    timer = window.setTimeout(update, Math.min(delay, STAR_CACHE_TTL_MS));
  }

  async function update() {
    const cached = readCount(key);
    if (cached && (!latest || cached.expiresAt >= latest.expiresAt)) latest = cached;
    if (latest) {
      onCount(latest.count);
      // A navigation can unmount the badge before the browser refresh completes.
      if (latest !== cached) saveCount(key, latest);
    }

    // Join a refresh started by another badge even if it just saved its server count.
    if (cached && cached.expiresAt > Date.now() && !pending.has(repo)) {
      schedule(cached.expiresAt - Date.now());
      return;
    }

    const fresh = await refreshCount(repo);
    if (!active) return;
    if (fresh) {
      latest = fresh;
      saveCount(key, fresh);
      onCount(fresh.count);
    }
    schedule(STAR_CACHE_TTL_MS);
  }

  void update();
  window.addEventListener('online', update);
  return () => {
    active = false;
    window.clearTimeout(timer);
    window.removeEventListener('online', update);
  };
}
