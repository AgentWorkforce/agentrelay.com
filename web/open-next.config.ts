import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import staticAssetsIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache";

// Docs and blog pages need the prerendered assets because the Worker can't
// read the source MDX at request time. OpenNext stores them under the same
// route-scoped cache keys that Next.js requests.
export default defineCloudflareConfig({
  incrementalCache: staticAssetsIncrementalCache,
});
