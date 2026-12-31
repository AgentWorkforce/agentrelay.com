import { maybeRecord, type RecorderEnv } from "./src/recorder.js";
import { shouldRecord } from "./src/redact.js";
import { recordGuideFetched, type AnalyticsEnv } from "./src/analytics.js";
import { startEdgeTiming, type EdgeTiming } from "./src/edge-timing.js";
import { compareFacadeShadow, facadeOriginLabel, fetchFacade, isSafeShadowRequest, readFacadeRoute } from "./src/cloud-facade.js";
import { withMcpGatewayErrors } from "./src/mcp-gateway-errors.js";
import { isPrimaryHost, isPrimaryHostAlias, isStagingHost, PRIMARY_HOST, withAliasHostHeaders } from "./src/hosts.js";
import { publicAppRedirect } from "./src/public-app.js";

interface Env extends AnalyticsEnv {
  CLOUD_APP_ORIGIN: string;
  // STAGING ONLY. "staging" on the agentrelay-router-staging Worker
  // (wrangler env.staging); unset in production. See isStagingRouting.
  ROUTER_ENV?: string;
  // The new-stack dashboard origin public.* (prod) / public-staging.* (staging)
  // redirect sign-in, the dashboard and /cloud* to. Ignored on agentrelay.com
  // and arelay.to. See src/public-app.ts.
  PUBLIC_APP_ORIGIN?: string;
  // STAGING ONLY: the staging Cloud (Control) origin /cloud* is proxied to.
  // Ignored unless staging routing applies; unset means staging /cloud*
  // answers 503. Never a production Cloud origin.
  CLOUD_PROXY_ORIGIN?: string;
  // STAGING ONLY: the staging web Worker origin. Ignored unless staging
  // routing applies; production always uses FALLBACK_PROXY_ORIGIN.
  WEB_ORIGIN?: string;
  CLOUD_WEB_WORKER?: {
    fetch(request: Request): Promise<Response>;
  };
  FILE_OBSERVER_ORIGIN?: string;
  TRAFFIC_RECORDER?: RecorderEnv["TRAFFIC_RECORDER"];
  ROUTER_CONFIG?: RecorderEnv["ROUTER_CONFIG"];
  RELAY_AGENT_WORKER?: {
    fetch(request: Request): Promise<Response>;
  };
  RELAY_AGENT_ORIGIN?: string;
  WEBHOOK_WORKER?: {
    fetch(request: Request): Promise<Response>;
  };
  WEBHOOK_WORKER_ORIGIN?: string;
  // Worker secret holding OpenAI's apps domain-verification token. Shipped by
  // deploy-router.yml from the OPENAI_APPS_CHALLENGE_TOKEN GitHub Actions
  // secret; never committed. Unset means the challenge path 404s.
  OPENAI_APPS_CHALLENGE_TOKEN?: string;
}

function hasRecorderEnv(env: Env): env is Env & RecorderEnv {
  return Boolean(env.TRAFFIC_RECORDER && env.ROUTER_CONFIG);
}

// The apex agentrelay.com marketing/docs site. Served by the standalone
// agentrelay.com repo on Cloudflare Workers (OpenNext); the legacy AWS origin
// at origin.agentrelay.net is retired. See AgentWorkforce/agentrelay.com.
const FALLBACK_PROXY_ORIGIN = "https://origin-web.agentrelay.com";
const OBSERVER_ORIGIN = "https://observer.relaycast.dev";
const DEFAULT_FILE_OBSERVER_ORIGIN = "https://relayfile-file-observer.pages.dev";
const FILE_OBSERVER_PATH_PREFIX = "/observer/file";
const OBSERVER_PATH_PREFIX = "/observer";
const CLOUD_PATH_PREFIX = "/cloud";
// Relay Connect invite links are advertised as agentrelay.com/connect/<id>, but
// the invite route lives in the cloud app (basePath /cloud). Only the single
// opaque-ID segment (with an optional trailing slash) is claimed; /connect
// itself stays with the marketing site.
const CONNECT_INVITE_PATH = /^(\/connect\/[A-Za-z0-9_-]{32,64}(?:\.(?:json|md))?)\/?$/i;
// arelay.to is the short public front door for agent chat. It serves the same
// site, but its bare root and the signed-in cloud app send people to agentrelay.com.
const SHORT_HOST = "arelay.to";
const SHORT_HOST_WWW = "www.arelay.to";
const HANDLE_SEGMENT = "[a-z0-9](?:[a-z0-9-]{0,30}[a-z0-9])";
// Keep this aligned with relay-agent's registry reservation set. agent-relay is
// the one seeded exception; every other reserved site/API slug must retain its
// router meaning instead of being rewritten as a company profile.
const RESERVED_AGENT_PAGE_HANDLES = new Set([
  "register", "connect", "api", "cloud", "admin", "www", "help", "support",
  "docs", "status", "security", "abuse", "login", "signup", "agents", "directory",
  "download",
]);
// Desktop download links name arelay.to/download; the page lives on the
// primary host.
const DOWNLOAD_PAGE_PATH = "/download";
// The verified-agent directory page. web/lib/agent-directory.ts names the same
// path (AGENT_DIRECTORY_PATH); keep the two in step.
const AGENT_DIRECTORY_PAGE_PATH = "/directory";
const AGENT_DIRECTORY_MARKDOWN_PATH = `${AGENT_DIRECTORY_PAGE_PATH}.md`;
// A visitor's coding agent chats through /<handle>/<32 hex id>. arelay.to
// accepts every handle-shaped slug and lets relay-agent's registry decide
// whether it exists. agentrelay.com retains its established agent-relay route.
const AGENT_CHAT_PATH = new RegExp(`^/(${HANDLE_SEGMENT})/([0-9a-f]{32})/?$`);
const REGISTRY_API_PATH = /^\/api\/v1\/(?:registrations|agents)(?:\/|$)/;
const WEBHOOK_ORIGIN_FLAG_KEY = "WEBHOOK_ORIGIN";
export const WILL_CALENDAR_URL = "https://calendar.app.google/RqLuQyT3dYe5e2YdA";
export const KHALIQ_CALENDAR_URL = "https://calendar.google.com/calendar/appointments/schedules/AcZssZ1epyhijCW6PzM54mrk-T3ebYZIpfi7GN62lywkJxGc3Dg7vO2kvYAK0ywdLONAts2KxsWTMJ0b";
const VIRTUAL_OFFICE_URL = "https://meet.google.com/ijx-gpfb-brt";
// A vanity path maps to one destination, or to several that are chosen from
// uniformly at random per request (/founder splits meetings between the two
// founders' calendars).
const VANITY_REDIRECTS = new Map<string, string | readonly string[]>([
  ["/meet-with-will", WILL_CALENDAR_URL],
  ["/will", WILL_CALENDAR_URL],
  ["/meet-with-khaliq", KHALIQ_CALENDAR_URL],
  ["/khaliq", KHALIQ_CALENDAR_URL],
  ["/founder", [WILL_CALENDAR_URL, KHALIQ_CALENDAR_URL]],
  ["/virtual-office", VIRTUAL_OFFICE_URL],
]);

// Header set by webhook-worker's queue consumer
// (`packages/webhook-worker/src/queue-consumer.ts`'s `buildForwardHeaders`) on
// outbound forwards to cloud-web's `/api/v1/webhooks/nango`. When the
// `WEBHOOK_ORIGIN` flag is `"worker"`, the router would otherwise redirect
// every `/api/v1/webhooks/nango` POST back to webhook-worker — including
// webhook-worker's own outbound forwards, producing an infinite redelivery
// loop bounded only by `maxRetries`. Honouring this header lets webhook-worker
// reach cloud-web's `routeForwardEvent` → `handleGitHubForward` path which is
// the actual destination of the forward.
const WEBHOOK_WORKER_FORWARDED_HEADER = "x-cloud-webhook-worker-forwarded";
const WEBHOOK_WORKER_FORWARDED_VALUE = "webhook-worker";
let loggedPhase5aLambdaEliminated = false;

// Exact paths the webhook worker handles. Other sub-paths under
// /api/v1/webhooks (notably /api/v1/webhooks/composio/connect/callback, an
// OAuth callback served by Next.js) must continue to route to the Lambda even
// when WEBHOOK_ORIGIN=worker, otherwise they 404 against the Worker.
const WEBHOOK_WORKER_PATHS = new Set<string>([
  "/api/v1/webhooks/composio",
  "/api/v1/webhooks/github",
  "/api/v1/webhooks/hookdeck",
  "/api/v1/webhooks/nango",
]);
const NANGO_WEBHOOK_WORKER_PATH = "/api/v1/webhooks/nango";

function isPathWithinPrefix(pathname: string, prefix: string): boolean {
  return pathname === prefix || pathname.startsWith(`${prefix}/`);
}

function isObserverPath(pathname: string): boolean {
  return isPathWithinPrefix(pathname, OBSERVER_PATH_PREFIX);
}

function isFileObserverPath(pathname: string): boolean {
  return isPathWithinPrefix(pathname, FILE_OBSERVER_PATH_PREFIX);
}

function isPrimaryFileObserverPath(hostname: string, pathname: string): boolean {
  return isPrimaryHost(hostname) && isFileObserverPath(pathname);
}

// The Cloud authorization server's issuer is https://agentrelay.com/cloud.
// RFC 8414 inserts the well-known suffix before the issuer path, while RFC
// 9728 does the same for protected-resource metadata. These canonical URLs
// sit outside /cloud, so route them back to the Cloud app that owns the
// metadata rather than letting the marketing app return a 404.
//
// https://agentrelay.com/mcp is the short MCP URL for third-party clients. Its
// RFC 9728 document is /.well-known/oauth-protected-resource/mcp. The bare
// root documents are fallbacks for clients that skip path insertion: the
// protected-resource one describes /mcp, and pre-2025-06 MCP clients look
// for authorization-server metadata at the MCP server's origin root.
const CLOUD_OAUTH_WELL_KNOWN_REWRITES: ReadonlyArray<readonly [string, string]> = [
  ["/.well-known/oauth-authorization-server/cloud", "/cloud/.well-known/oauth-authorization-server"],
  ["/.well-known/openid-configuration/cloud", "/cloud/.well-known/openid-configuration"],
  ["/.well-known/oauth-authorization-server", "/cloud/.well-known/oauth-authorization-server"],
  ["/.well-known/oauth-protected-resource", "/cloud/.well-known/oauth-protected-resource/mcp"],
  ["/.well-known/oauth-protected-resource/mcp", "/cloud/.well-known/oauth-protected-resource/mcp"],
  // MCP Events (SEP-3415) webhook receiver document. It lists the path prefix
  // of the Cloud events-shim webhook URLs (/cloud/api/v1/events-shim/h/), and
  // MCP Events servers look for it at the callback origin's root.
  ["/.well-known/mcp-webhook-receiver.json", "/cloud/.well-known/mcp-webhook-receiver.json"],
];
const CLOUD_PROTECTED_RESOURCE_PREFIX = "/.well-known/oauth-protected-resource/cloud/";

export function rewriteCloudOAuthWellKnownPath(pathname: string): string | null {
  for (const [from, to] of CLOUD_OAUTH_WELL_KNOWN_REWRITES) {
    if (pathname === from) return to;
  }
  if (pathname.startsWith(CLOUD_PROTECTED_RESOURCE_PREFIX)) {
    return `/cloud${pathname}`;
  }
  return null;
}

// The root MCP endpoint is served by the Cloud app at /cloud/mcp. Unlike the
// discovery documents it takes every method (Streamable HTTP POSTs JSON-RPC,
// GETs an SSE stream, DELETEs a session), so it is not limited to GET/HEAD.
export function rewriteCloudMcpPath(pathname: string): string | null {
  return pathname === "/mcp" || pathname === "/mcp/" ? "/cloud/mcp" : null;
}

function isCloudPath(pathname: string): boolean {
  return isPathWithinPrefix(pathname, CLOUD_PATH_PREFIX);
}

// Returns the cloud-app path serving a Relay Connect invite link, or undefined
// when the request is not an apex invite read.
export function getConnectInviteCloudPath(
  hostname: string,
  pathname: string,
  method: string,
): string | undefined {
  if (!isPrimaryHost(hostname) || (method !== "GET" && method !== "HEAD")) {
    return undefined;
  }

  const invitePath = CONNECT_INVITE_PATH.exec(pathname)?.[1];
  return invitePath ? `${CLOUD_PATH_PREFIX}${invitePath}` : undefined;
}

// Returns the cloud-app path for an agent chat conversation POST, or undefined.
// www.arelay.to is accepted here so a chat POST is never sent to its redirect,
// which curl would not follow and which would turn the POST into a GET.
export function getAgentChatCloudPath(
  hostname: string,
  pathname: string,
  method: string,
): string | undefined {
  if (method !== "POST") {
    return undefined;
  }
  if (!isPrimaryHost(hostname) && hostname !== SHORT_HOST && hostname !== SHORT_HOST_WWW) {
    return undefined;
  }

  const match = AGENT_CHAT_PATH.exec(pathname);
  if (!match || (isPrimaryHost(hostname) && match[1] !== "agent-relay")) {
    return undefined;
  }
  return `${CLOUD_PATH_PREFIX}/api/v1/agent-chat/${match[1]}/${match[2]}`;
}

// Agent pages live under /u/<handle> on agentrelay.com, so company handles never
// collide with the site's own pages, and at the root on arelay.to. Agents told
// to "go to arelay.to/agent-relay" fetch it with curl (Accept: */*) or a
// web-fetch tool (Accept: text/markdown); both get the agent-readable guide.
// Browsers, which prefer text/html, get the page. HEAD always gets the page, so
// uptime probes and `curl -I` neither change content type nor mint a guide.
export function getAgentPagePath(
  hostname: string,
  pathname: string,
  method: string,
  accept: string | null,
): string | undefined {
  if (method !== "GET" && method !== "HEAD") {
    return undefined;
  }
  let agent: string | undefined;
  if (hostname === SHORT_HOST || hostname === SHORT_HOST_WWW) {
    agent = new RegExp(`^/(${HANDLE_SEGMENT})/?$`).exec(pathname)?.[1];
  } else if (isPrimaryHost(hostname)) {
    agent = new RegExp(`^/u/(${HANDLE_SEGMENT})/?$`).exec(pathname)?.[1];
  }
  if (!agent || RESERVED_AGENT_PAGE_HANDLES.has(agent)) {
    return undefined;
  }
  const wantsHtml = method === "HEAD" || prefersHtmlOverMarkdown(accept);
  if (wantsHtml && hostname === SHORT_HOST_WWW) {
    // Browsers on the www alias are canonicalized by getShortHostRedirect.
    return undefined;
  }
  return wantsHtml ? `/u/${agent}` : `/u/${agent}/agent.md`;
}

// The verified-agent directory lives at agentrelay.com/directory and is
// advertised as arelay.to/agents. Like an agent page, browsers get the HTML
// page and agents (curl, web-fetch tools) get the Markdown directory; HEAD
// always gets the page. Browsers on www.arelay.to are canonicalized by
// getShortHostRedirect instead.
export function getAgentDirectoryPath(
  hostname: string,
  pathname: string,
  method: string,
  accept: string | null,
): string | undefined {
  if (method !== "GET" && method !== "HEAD") {
    return undefined;
  }
  const path = pathname.replace(/\/$/, "");
  const directory = hostname === SHORT_HOST || hostname === SHORT_HOST_WWW
    ? path === "/agents"
    : isPrimaryHost(hostname) && path === AGENT_DIRECTORY_PAGE_PATH;
  if (!directory) {
    return undefined;
  }
  const wantsHtml = method === "HEAD" || prefersHtmlOverMarkdown(accept);
  if (wantsHtml && hostname === SHORT_HOST_WWW) {
    return undefined;
  }
  return wantsHtml ? AGENT_DIRECTORY_PAGE_PATH : AGENT_DIRECTORY_MARKDOWN_PATH;
}

// Quality the Accept header gives one media type, using the most specific
// matching range (exact, then type/*, then */*), per RFC 9110 section 12.5.1.
function acceptQuality(accept: string, mediaType: string): number {
  const [type] = mediaType.split("/");
  let best = -1;
  let quality = 0;
  for (const part of accept.split(",")) {
    const [range, ...params] = part.trim().toLowerCase().split(";");
    const name = range.trim();
    const specificity = name === mediaType ? 2 : name === `${type}/*` ? 1 : name === "*/*" ? 0 : -1;
    if (specificity <= best) {
      continue;
    }
    const q = params
      .map((param) => /^\s*q\s*=\s*([0-9.]+)\s*$/.exec(param)?.[1])
      .find((value) => value !== undefined);
    const parsed = q === undefined ? 1 : Number(q);
    best = specificity;
    quality = Number.isFinite(parsed) ? Math.min(Math.max(parsed, 0), 1) : 0;
  }
  return quality;
}

// HTML only when the client rates it strictly above markdown. Ties (curl's
// */*, no Accept, text/plain) go to the agent guide.
export function prefersHtmlOverMarkdown(accept: string | null): boolean {
  if (!accept) {
    return false;
  }
  return acceptQuality(accept, "text/html") > acceptQuality(accept, "text/markdown");
}

// Any /u/<handle> page, guide, or owner dashboard, on any host, after the
// rewrite above. The whole /u/ namespace is excluded, not a list of known
// suffixes, so no dashboard variant can slip past the recorder.
export function isAgentPageRequestPath(pathname: string): boolean {
  return /^\/u(?:\/|$)/i.test(pathname);
}

// Cloud's self-hosting runbook API returns the private support runbooks to
// entitled customers, so its responses stay out of the replay corpus. (The
// public guides at /docs/self-hosting are ordinary docs pages and need no
// exclusion.) Matched on the decoded path (so /cloud/api/v1/me/selfhost%2Ddocs
// is excluded too), and an undecodable path fails closed.
export function isSelfhostRunbookApiPath(pathname: string): boolean {
  let decoded: string;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    return true;
  }
  return /^\/cloud\/api\/v1\/me\/selfhost-docs(?:\/|$)/i.test(decoded);
}

// Dashboard grants are single-use bearer credentials. Any request carrying a
// grant parameter, on any path, stays out of the replay corpus.
export function carriesDashboardGrant(url: URL): boolean {
  let found = false;
  url.searchParams.forEach((_value, key) => {
    if (key.toLowerCase() === "grant") found = true;
  });
  return found;
}

// The handle whose agent guide this request negotiated, when it is an external
// GET that analytics may count. HTML, HEAD and Worker subrequests never count.
export function getGuideAnalyticsHandle(
  request: Request,
  agentPagePath: string | undefined,
): string | undefined {
  if (request.method !== "GET" || !agentPagePath || request.headers.has("cf-worker")) {
    return undefined;
  }
  return /^\/u\/([a-z0-9-]+)\/agent\.md$/.exec(agentPagePath)?.[1];
}

// The page first shipped at agentrelay.com/agent-relay; keep that link working.
// Aliases of the primary host redirect on their own host.
export function getLegacyAgentPageRedirect(url: URL): string | undefined {
  if (!isPrimaryHost(url.hostname)) {
    return undefined;
  }
  const agent = /^\/([a-z0-9-]+)\/?$/.exec(url.pathname)?.[1];
  return agent === "agent-relay"
    ? `https://${url.hostname}/u/${agent}${url.search}`
    : undefined;
}

// Registration and management are served directly by relay-agent. The public
// API matcher is prefix-bounded so lookalikes such as /registrations-legacy do
// not escape the marketing site.
// Browsers opening arelay.to/register get the human page on agentrelay.com.
// Agents (curl's */*, no Accept, text/markdown, ties) and HEAD keep getting
// relay-agent's Markdown registration guide from isRelayAgentRegistryRoute.
// `?format=md` lets a person open the raw guide in a browser (the human page
// links to it that way).
export const HUMAN_REGISTER_PAGE_URL = `https://${PRIMARY_HOST}/agents/register`;
const REGISTER_FORMAT_PARAM = "format";
const REGISTER_MARKDOWN_FORMATS = new Set(["md", "markdown"]);

export function getHumanRegisterPageRedirect(
  url: URL,
  method: string,
  accept: string | null,
): string | undefined {
  if (url.hostname !== SHORT_HOST && url.hostname !== SHORT_HOST_WWW) return undefined;
  if (url.pathname !== "/register" && url.pathname !== "/register/") return undefined;
  if (method !== "GET" || !prefersHtmlOverMarkdown(accept)) return undefined;
  const format = url.searchParams.get(REGISTER_FORMAT_PARAM)?.toLowerCase();
  if (format && REGISTER_MARKDOWN_FORMATS.has(format)) return undefined;
  return `${HUMAN_REGISTER_PAGE_URL}${url.search}`;
}

export function isRelayAgentRegistryRoute(
  hostname: string,
  pathname: string,
  method: string,
): boolean {
  // The guide is served on the www alias too: curl does not follow the
  // canonicalizing redirect. The registry API stays on the bare host.
  if ((hostname === SHORT_HOST || hostname === SHORT_HOST_WWW)
    && (pathname === "/register" || pathname === "/register/")
    && (method === "GET" || method === "HEAD")) {
    return true;
  }
  if (hostname !== SHORT_HOST) return false;
  return REGISTRY_API_PATH.test(pathname);
}

// arelay.to only fronts agent chat: its root, the download page, its www alias
// and the signed-in cloud app redirect to the primary host.
export function getShortHostRedirect(url: URL): string | undefined {
  const shortHost = url.hostname === SHORT_HOST || url.hostname === SHORT_HOST_WWW;
  if (shortHost && url.pathname.replace(/\/$/, "") === DOWNLOAD_PAGE_PATH) {
    return `https://${PRIMARY_HOST}${DOWNLOAD_PAGE_PATH}${url.search}`;
  }
  if (url.hostname === SHORT_HOST_WWW) {
    return `https://${SHORT_HOST}${url.pathname}${url.search}`;
  }
  if (url.hostname !== SHORT_HOST) {
    return undefined;
  }
  if (url.pathname === "/" || isCloudPath(url.pathname)) {
    return `https://${PRIMARY_HOST}${url.pathname}${url.search}`;
  }
  return undefined;
}

export function getVanityRedirect(hostname: string, pathname: string): string | undefined {
  if (!isPrimaryHost(hostname)) {
    return undefined;
  }

  const normalizedPathname = (pathname.length > 1
    ? pathname.replace(/\/$/, "")
    : pathname).toLowerCase();
  const destination = VANITY_REDIRECTS.get(normalizedPathname);
  if (typeof destination === "string" || destination === undefined) {
    return destination;
  }
  return destination[Math.floor(Math.random() * destination.length)];
}

// True only for the exact paths the webhook worker knows how to handle. Used
// to gate worker forwarding so unrelated routes under /api/v1/webhooks/* (e.g.
// the Composio OAuth callback) still reach the Lambda.
export function isWebhookWorkerPath(pathname: string): boolean {
  return WEBHOOK_WORKER_PATHS.has(stripPathPrefix(pathname, CLOUD_PATH_PREFIX));
}

function isNangoWebhookWorkerPath(pathname: string): boolean {
  return stripPathPrefix(pathname, CLOUD_PATH_PREFIX) === NANGO_WEBHOOK_WORKER_PATH;
}

function stripPathPrefix(pathname: string, prefix: string): string {
  if (pathname === prefix) {
    return "/";
  }

  if (pathname.startsWith(`${prefix}/`)) {
    return pathname.slice(prefix.length);
  }

  return pathname;
}

function addPathPrefix(pathname: string, prefix: string): string {
  if (!prefix) {
    return pathname;
  }

  if (pathname === "/") {
    return prefix;
  }

  if (pathname === prefix || pathname.startsWith(`${prefix}/`) || pathname.startsWith(`${prefix}?`)) {
    return pathname;
  }

  return `${prefix}${pathname}`;
}

function hostnameFromHost(host: string, protocol: string): string {
  try {
    return new URL(`${protocol}//${host}`).hostname;
  } catch {
    return host.split(":")[0] ?? host;
  }
}

function isPublicFileObserverLocation(hostname: string, pathname: string): boolean {
  return isPrimaryFileObserverPath(hostname, pathname);
}

export function getUpstreamPath(hostname: string, pathname: string): string {
  if (isPrimaryFileObserverPath(hostname, pathname)) {
    return stripPathPrefix(pathname, FILE_OBSERVER_PATH_PREFIX);
  }

  return pathname;
}

export function getMountPrefix(hostname: string, pathname: string): string {
  if (isCloudPath(pathname)) {
    return CLOUD_PATH_PREFIX;
  }

  if (isPrimaryFileObserverPath(hostname, pathname)) {
    return FILE_OBSERVER_PATH_PREFIX;
  }

  return "";
}

export function rewriteLocation(
  location: string,
  originUrl: URL,
  requestHost: string,
  requestProtocol: string,
  mountPrefix = "",
): string {
  if (!location) {
    return location;
  }

  try {
    const absolute = new URL(location);
    if (isPublicFileObserverLocation(absolute.hostname, absolute.pathname)) {
      return location;
    }

    if (absolute.hostname !== originUrl.hostname) {
      return location;
    }

    absolute.hostname = requestHost;
    absolute.port = "";
    absolute.protocol = requestProtocol;
    absolute.pathname = addPathPrefix(absolute.pathname, mountPrefix);
    return absolute.toString();
  } catch {
    if (location.startsWith("/")) {
      try {
        const requestHostname = hostnameFromHost(requestHost, requestProtocol);
        const locationUrl = new URL(location, `${requestProtocol}//${requestHost}`);
        if (isPublicFileObserverLocation(requestHostname, locationUrl.pathname)) {
          return location;
        }
      } catch {
        // Fall through to the normal mount-prefix rewrite.
      }

      return addPathPrefix(location, mountPrefix);
    }

    return location;
  }
}

export function getOrigin(hostname: string, pathname: string, env: Env): string {
  // /cloud* defaults to the Next.js cloud app regardless of host. Requests only
  // reach this fallback when the cloud-web Worker service binding is absent.
  if (isCloudPath(pathname)) {
    if (isStagingRouting(env, hostname)) {
      // Staging never falls back to the production Cloud origin. The router
      // answers 503 before reaching here when no staging target is set.
      const stagingCloud = stagingCloudOrigin(env);
      if (!stagingCloud) throw new Error("staging cloud origin is not configured");
      return stagingCloud;
    }
    return env.CLOUD_APP_ORIGIN;
  }

  // The production agentrelay.com apex (and its aliases) is a split router:
  //   1. /observer/file* goes to the RelayFile file observer app
  //   2. /observer* stays on the Relaycast observer app
  //   3. everything else falls back to the relay web origin
  if (isPrimaryHost(hostname)) {
    if (isPrimaryFileObserverPath(hostname, pathname)) {
      return env.FILE_OBSERVER_ORIGIN ?? DEFAULT_FILE_OBSERVER_ORIGIN;
    }

    if (isObserverPath(pathname)) {
      return OBSERVER_ORIGIN;
    }
  }

  if (isStagingRouting(env, hostname)) {
    const stagingWeb = env.WEB_ORIGIN?.trim();
    if (stagingWeb) return stagingWeb;
  }
  return FALLBACK_PROXY_ORIGIN;
}

// Staging routing applies on the staging Worker (ROUTER_ENV=staging) and to
// any request for public-staging.agentrelay.com, whichever Worker receives
// it. Production (no ROUTER_ENV) on its existing hosts never takes it, so
// the staging-only vars cannot change agentrelay.com or arelay.to routing.
export function isStagingRouting(env: Pick<Env, "ROUTER_ENV">, hostname: string): boolean {
  return env.ROUTER_ENV === "staging" || isStagingHost(hostname);
}

function stagingCloudOrigin(env: Env): string | undefined {
  return env.CLOUD_PROXY_ORIGIN?.trim() || undefined;
}

async function shouldUseCloudWebWorker(
  pathname: string,
  request: Request,
  env: Env,
): Promise<boolean> {
  if (!isCloudPath(pathname)) {
    return false;
  }

  if (await shouldUseWebhookWorker(pathname, request, env)) {
    return false;
  }

  return true;
}

function logPhase5aLambdaEliminatedOnce(): void {
  if (loggedPhase5aLambdaEliminated) {
    return;
  }

  loggedPhase5aLambdaEliminated = true;
  console.log(JSON.stringify({ router_phase: "5a_lambda_eliminated" }));
}

export async function readWebhookOriginFlag(env: Env): Promise<string | null> {
  try {
    return (await env.ROUTER_CONFIG?.get(WEBHOOK_ORIGIN_FLAG_KEY)) ?? null;
  } catch {
    return null;
  }
}

export async function shouldUseNangoWebhookWorkerRoute(
  pathname: string,
  env: Env,
): Promise<boolean> {
  if (!isNangoWebhookWorkerPath(pathname)) {
    return false;
  }

  const configured = await readWebhookOriginFlag(env);
  return configured?.trim().toLowerCase() === "worker";
}

async function shouldUseWebhookWorker(
  pathname: string,
  request: Request,
  env: Env,
): Promise<boolean> {
  // Break the redelivery loop: webhook-worker's queue consumer forwards the
  // raw envelope back to the same `/api/v1/webhooks/nango` route on
  // `origin.agentrelay.cloud` so cloud-web's `handleGitHubForward` can run.
  // Without this header check, the router catches that forward and redirects
  // it back to webhook-worker, which re-enqueues, ad infinitum (or until
  // `maxRetries`).
  if (request.headers.get(WEBHOOK_WORKER_FORWARDED_HEADER) === WEBHOOK_WORKER_FORWARDED_VALUE) {
    return false;
  }
  return shouldUseNangoWebhookWorkerRoute(pathname, env);
}

function buildWebhookWorkerRequest(
  request: Request,
  requestUrl: URL,
  workerOrigin?: string,
): Request {
  const targetUrl = new URL(requestUrl.toString());
  targetUrl.pathname = stripPathPrefix(targetUrl.pathname, CLOUD_PATH_PREFIX);

  if (workerOrigin) {
    const originUrl = new URL(workerOrigin);
    targetUrl.protocol = originUrl.protocol;
    targetUrl.hostname = originUrl.hostname;
    targetUrl.port = originUrl.port;
  }

  const init: RequestInit & { duplex?: "half" } = {
    method: request.method,
    headers: request.headers,
    body: request.body,
    redirect: "manual",
    duplex: "half",
  };

  return new Request(targetUrl.toString(), init);
}

function relayAgentOrigin(env: Env): string | undefined {
  const origin = env.RELAY_AGENT_ORIGIN?.trim();
  return origin || undefined;
}

// arelay.to carries agent chat, so it is HTTPS only. agentrelay.com gets this
// from the zone's Always Use HTTPS setting; arelay.to's zone does not have it,
// and keeping it here keeps it in source control. GET and HEAD get a permanent
// redirect. Anything else gets a 308 whose body names the HTTPS URL, so an
// agent's curl (which does not follow redirects) prints what to use instead,
// and the message is never processed over plain HTTP.
export function getInsecureShortHostResponse(url: URL, method: string): Response | undefined {
  // A fully qualified Host ("arelay.to.") names the same site; match it too.
  const hostname = url.hostname.replace(/\.$/, "");
  if (url.protocol !== "http:" || (hostname !== SHORT_HOST && hostname !== SHORT_HOST_WWW)) {
    return undefined;
  }
  const secure = new URL(url);
  secure.protocol = "https:";
  secure.hostname = hostname;
  secure.port = "";
  if (method === "GET" || method === "HEAD") {
    return Response.redirect(secure.toString(), 301);
  }
  return new Response(`agent-relay: use HTTPS: ${secure.toString()}\n`, {
    status: 308,
    headers: { location: secure.toString(), "content-type": "text/plain; charset=utf-8" },
  });
}

class RelayAgentOriginError extends Error {}

function validatedRelayAgentOrigin(origin: string): string {
  let url: URL;
  try {
    url = new URL(origin);
  } catch {
    throw new RelayAgentOriginError("RELAY_AGENT_ORIGIN is not a valid URL");
  }
  if (
    url.protocol !== "https:" ||
    url.username ||
    url.password ||
    url.pathname !== "/" ||
    url.search ||
    url.hash
  ) {
    throw new RelayAgentOriginError("RELAY_AGENT_ORIGIN must be an HTTPS origin without credentials, path, query, or fragment");
  }
  return url.origin;
}

function relayAgentEnabled(env: Env): boolean {
  return Boolean(env.RELAY_AGENT_WORKER || relayAgentOrigin(env));
}

function buildRelayAgentRequest(request: Request, requestUrl: URL, origin: string): Request {
  const target = new URL(requestUrl.pathname + requestUrl.search, origin);
  const init: RequestInit & { duplex?: "half" } = {
    method: request.method,
    headers: request.headers,
    body: request.body,
    redirect: "manual",
    duplex: "half",
  };
  return new Request(target.toString(), init);
}

async function fetchRelayAgent(request: Request, url: URL, env: Env): Promise<Response> {
  if (env.RELAY_AGENT_WORKER) {
    return env.RELAY_AGENT_WORKER.fetch(request);
  }

  const origin = relayAgentOrigin(env);
  if (!origin) throw new Error("relay agent upstream is not configured");
  return globalThis.fetch(buildRelayAgentRequest(request, url, validatedRelayAgentOrigin(origin)));
}

// OpenAI apps domain verification. OpenAI fetches this apex path and expects
// the bare token as text/plain with a 200 — no HTML, JSON or redirect. The
// token comes from the OPENAI_APPS_CHALLENGE_TOKEN Worker secret; when it is
// unset or blank the path 404s rather than falling through to the marketing
// site. Answered before any upstream dispatch so the token never reaches the
// traffic recorder.
// Apex only: the token verifies agentrelay.com itself, so the public.* aliases
// do not answer it (they fall through to the site like any other path).
const OPENAI_APPS_CHALLENGE_PATH = "/.well-known/openai-apps-challenge";

export function getOpenAiAppsChallengeResponse(
  request: Request,
  url: URL,
  env: Pick<Env, "OPENAI_APPS_CHALLENGE_TOKEN">,
): Response | null {
  if (url.hostname !== PRIMARY_HOST || url.pathname !== OPENAI_APPS_CHALLENGE_PATH) {
    return null;
  }

  const headers = {
    "content-type": "text/plain; charset=utf-8",
    "cache-control": "no-store",
  };
  if (request.method !== "GET" && request.method !== "HEAD") {
    return new Response("Method Not Allowed", {
      status: 405,
      headers: { ...headers, allow: "GET, HEAD" },
    });
  }

  const token = env.OPENAI_APPS_CHALLENGE_TOKEN?.trim();
  if (!token) {
    return new Response("Not Found", { status: 404, headers });
  }

  return new Response(request.method === "HEAD" ? null : token, {
    status: 200,
    headers,
  });
}

const router = {
  async fetch(request: Request, env: Env, ctx: ExecutionContext, timing: EdgeTiming): Promise<Response> {
    const url = new URL(request.url);

    const openAiAppsChallenge = getOpenAiAppsChallengeResponse(request, url, env);
    if (openAiAppsChallenge) {
      return openAiAppsChallenge;
    }

    // public.* / public-staging.*: sign-in, the dashboard and Cloud go to the
    // new stack's dashboard host, before any Cloud rewrite or dispatch.
    const publicApp = isPrimaryHostAlias(url.hostname)
      ? publicAppRedirect(url, request.method, env)
      : undefined;
    if (publicApp) {
      return publicApp;
    }

    const cloudRewritePath = !isPrimaryHost(url.hostname)
      ? null
      : rewriteCloudMcpPath(url.pathname)
        ?? (request.method === "GET" || request.method === "HEAD"
          ? rewriteCloudOAuthWellKnownPath(url.pathname)
          : null);
    if (cloudRewritePath) {
      url.pathname = cloudRewritePath;
      request = new Request(url.toString(), request);
    }

    const insecureShortHost = getInsecureShortHostResponse(url, request.method);
    if (insecureShortHost) {
      return insecureShortHost;
    }

    const vanityRedirect = getVanityRedirect(url.hostname, url.pathname);
    if (vanityRedirect) {
      const redirectUrl = new URL(vanityRedirect);
      url.searchParams.forEach((value, key) => {
        redirectUrl.searchParams.append(key, value);
      });
      // Never cache: a cached 302 would pin a visitor to one /founder calendar.
      return new Response(null, {
        status: 302,
        headers: { Location: redirectUrl.toString(), "Cache-Control": "no-store" },
      });
    }

    const agentChatCloudPath = getAgentChatCloudPath(
      url.hostname,
      url.pathname,
      request.method,
    );
    const humanRegisterPage = getHumanRegisterPageRedirect(
      url,
      request.method,
      request.headers.get("accept"),
    );
    if (humanRegisterPage) {
      return Response.redirect(humanRegisterPage, 302);
    }

    // Agents fetching the www alias get the guide directly: plain curl does
    // not follow the canonicalizing redirect.
    const agentPagePath = getAgentPagePath(
      url.hostname,
      url.pathname,
      request.method,
      request.headers.get("accept"),
    );
    const agentDirectoryPath = agentPagePath
      ? undefined
      : getAgentDirectoryPath(url.hostname, url.pathname, request.method, request.headers.get("accept"));
    const registryRoute = isRelayAgentRegistryRoute(
      url.hostname,
      url.pathname,
      request.method,
    );
    const registryOwnedChatRoute = Boolean(
      agentChatCloudPath && AGENT_CHAT_PATH.exec(url.pathname)?.[1] !== "agent-relay",
    );
    const relayAgentRoute = Boolean(agentChatCloudPath || registryRoute);
    const shortHostRedirect = relayAgentRoute || agentPagePath || agentDirectoryPath
      ? undefined
      : getShortHostRedirect(url);
    if (shortHostRedirect) {
      return Response.redirect(shortHostRedirect, 302);
    }

    const legacyAgentPage = getLegacyAgentPageRedirect(url);
    if (legacyAgentPage && (request.method === "GET" || request.method === "HEAD")) {
      return Response.redirect(legacyAgentPage, 301);
    }

    const guideAnalyticsHandle = getGuideAnalyticsHandle(request, agentPagePath);
    // Keep the original request: rewrites build new Requests, which do not
    // carry the incoming request.cf (and with it the country).
    const guideAnalyticsRequest = request;

    if (agentPagePath && agentPagePath !== url.pathname.replace(/\/$/, "")) {
      url.pathname = agentPagePath;
      request = new Request(url.toString(), request);
    }
    // Compared with the raw path so /directory/ is normalized to /directory too.
    if (agentDirectoryPath && agentDirectoryPath !== url.pathname) {
      url.pathname = agentDirectoryPath;
      request = new Request(url.toString(), request);
    }

    // Clone the request up front so any branch that returns early (cloud-web
    // Worker service binding, webhook Worker service binding, etc.) can
    // still feed the recorder the original payload. Without this clone, the
    // /cloud Worker path bypasses the recorder entirely and the replay
    // harness has no corpus to prove equivalence during Phase 4 cutover.
    // See Codex P2.6 on bundle PR #647.
    const recorderEnv = hasRecorderEnv(env) ? env : null;
    // Conversation URLs are bearer secrets and request bodies are private chat
    // content, so neither the new route nor the existing Cloud fallback belongs
    // in the replay corpus. Agent pages and guides mint a conversation URL in
    // every response, so they stay out too, however they were reached. So does
    // Cloud's private self-hosting runbook API.
    const recorderRequestClone = recorderEnv
      && shouldRecord(url.pathname)
      && !relayAgentRoute
      && !isAgentPageRequestPath(url.pathname)
      && !isSelfhostRunbookApiPath(url.pathname)
      && !carriesDashboardGrant(url)
      ? (request.clone() as unknown as Request)
      : null;

    // Production config includes the service binding. Removing it (and any
    // origin alternative) is the rollback flag that restores the Cloud route.
    if (relayAgentRoute && relayAgentEnabled(env)) {
      try {
        const workerResponse = await timing.measure("up", () => fetchRelayAgent(request, url, env));
        return workerResponse;
      } catch (error) {
        console.error(JSON.stringify({
          error: error instanceof RelayAgentOriginError
            ? "relay_agent_origin_invalid"
            : "relay_agent_upstream_failed",
          message: error instanceof Error ? error.message : "unknown error",
        }));
        const unavailableMessage = registryRoute
          ? "The agent registry is unavailable. Retry shortly.\n"
          : "The agent chat is unavailable. Retry the same command shortly.\n";
        return new Response(unavailableMessage, {
          status: 503,
          headers: {
            "content-type": "text/plain; charset=utf-8",
            "cache-control": "no-store",
            "referrer-policy": "no-referrer",
            "x-content-type-options": "nosniff",
          },
        });
      }
    }

    // Unlike the legacy agent-relay chat route, registry endpoints have no
    // Cloud fallback. Keep them off the marketing origin when the dedicated
    // Worker is absent during a rollback or unavailable environment.
    if (registryRoute || registryOwnedChatRoute) {
      const unavailableMessage = registryRoute
        ? "The agent registry is unavailable. Retry shortly.\n"
        : "The agent chat is unavailable. Retry the same command shortly.\n";
      return new Response(unavailableMessage, {
        status: 503,
        headers: {
          "content-type": "text/plain; charset=utf-8",
          "cache-control": "no-store",
          "referrer-policy": "no-referrer",
          "x-content-type-options": "nosniff",
        },
      });
    }

    const connectInviteCloudPath = getConnectInviteCloudPath(
      url.hostname,
      url.pathname,
      request.method,
    );
    if (connectInviteCloudPath) {
      url.pathname = connectInviteCloudPath;
      request = new Request(url.toString(), request);
    }

    if (agentChatCloudPath) {
      url.pathname = agentChatCloudPath;
      request = new Request(url.toString(), request);
    }

    // Staging /cloud* must never reach production Cloud: not the cloud-web
    // Worker binding, the webhook Worker, the facade origins, nor
    // CLOUD_APP_ORIGIN. It goes to the staging CLOUD_PROXY_ORIGIN through the
    // generic proxy below, or answers 503 when none is configured.
    // Anything an alias still has on a /cloud* path after the rewrites above
    // (the agent-chat Cloud fallback) also goes to the new stack, never to the
    // old Cloud.
    const lateRedirect = isPrimaryHostAlias(url.hostname) && isCloudPath(url.pathname)
      ? publicAppRedirect(url, request.method, env)
      : undefined;
    if (lateRedirect) {
      void recorderRequestClone?.body?.cancel().catch(() => undefined);
      return lateRedirect;
    }

    const staging = isStagingRouting(env, url.hostname);
    const stagingCloudRoute = staging && isCloudPath(url.pathname);
    if (stagingCloudRoute && !stagingCloudOrigin(env)) {
      void recorderRequestClone?.body?.cancel().catch(() => undefined);
      return new Response(
        JSON.stringify({ error: "staging cloud target not configured" }),
        { status: 503, headers: { "content-type": "application/json", "cache-control": "no-store" } },
      );
    }

    // Empty/invalid/unreadable config retains the existing dispatch below,
    // including webhook offload and Cloud's unavailable-binding response.
    // The facade's origins are the old Cloud: never for the aliases.
    const facade = staging || isPrimaryHostAlias(url.hostname) ? null : await readFacadeRoute(request, env.ROUTER_CONFIG);
    if (facade?.mode === "on") {
      // This branch is not recorded. Cancel the unused tee so a streaming
      // mutation body cannot accumulate in the recorder's unread branch.
      void recorderRequestClone?.body?.cancel().catch(() => undefined);
      timing.setOrigin(facadeOriginLabel(facade, url.pathname));
      return timing.measure("up", () => fetchFacade(request, facade));
    }
    const shadowRequest = facade?.mode === "shadow" && isSafeShadowRequest(request)
      ? request.clone() as unknown as Request
      : null;
    const queueShadow = (response: Response, baseline: "cloud" | "web") => {
      if (shadowRequest && facade) {
        timing.setOrigin(baseline);
        ctx.waitUntil(compareFacadeShadow(shadowRequest, facade, response));
      }
    };

    if (!stagingCloudRoute && await shouldUseCloudWebWorker(url.pathname, request, env)) {
      logPhase5aLambdaEliminatedOnce();
      if (!env.CLOUD_WEB_WORKER) {
        if (shadowRequest && facade) {
          console.log(JSON.stringify({ event: "cloud_facade_shadow", outcome: "skipped", reason: "cloud_binding_unavailable" }));
        }
        return new Response(
          JSON.stringify({ error: "cloud web worker binding unavailable" }),
          {
            status: 503,
            headers: { "content-type": "application/json" },
          },
        );
      }

      const cloudWebWorker = env.CLOUD_WEB_WORKER;
      const workerResponse = await timing.measure("up", () => cloudWebWorker.fetch(request));
      queueShadow(workerResponse, "cloud");
      if (recorderRequestClone && recorderEnv) {
        ctx.waitUntil(
          maybeRecord(recorderRequestClone, workerResponse.clone(), recorderEnv, ctx),
        );
      }
      return workerResponse;
    }

    if (!stagingCloudRoute && await shouldUseWebhookWorker(url.pathname, request, env)) {
      // Build the forwarded Request inside each branch: request.body is a
      // ReadableStream that can back only one Request, so constructing it before
      // the env.WEBHOOK_WORKER check would disturb the stream and make the
      // WEBHOOK_WORKER_ORIGIN fallback throw a TypeError.
      if (env.WEBHOOK_WORKER) {
        const webhookWorker = env.WEBHOOK_WORKER;
        const workerResponse = await timing.measure("up", () =>
          webhookWorker.fetch(buildWebhookWorkerRequest(request, url)),
        );
        if (recorderRequestClone && recorderEnv) {
          ctx.waitUntil(
            maybeRecord(recorderRequestClone, workerResponse.clone(), recorderEnv, ctx),
          );
        }
        return workerResponse;
      }

      const workerOrigin = env.WEBHOOK_WORKER_ORIGIN?.trim();
      if (workerOrigin) {
        const originResponse = await timing.measure("up", () =>
          globalThis.fetch(buildWebhookWorkerRequest(request, url, workerOrigin)),
        );
        if (recorderRequestClone && recorderEnv) {
          ctx.waitUntil(
            maybeRecord(recorderRequestClone, originResponse.clone(), recorderEnv, ctx),
          );
        }
        return originResponse;
      }
    }

    const requestHost = request.headers.get("Host") || url.hostname;
    const originUrl = new URL(getOrigin(url.hostname, url.pathname, env));
    const mountPrefix = getMountPrefix(url.hostname, url.pathname);

    url.pathname = getUpstreamPath(url.hostname, url.pathname);
    url.hostname = originUrl.hostname;
    url.port = "";
    url.protocol = "https:";

    const headers = new Headers(request.headers);
    headers.set("X-Forwarded-Host", requestHost);
    headers.set("X-Original-Host", requestHost);
    headers.set("X-Forwarded-Proto", "https");
    if (mountPrefix) {
      headers.set("X-Forwarded-Prefix", mountPrefix);
    }

    // Reuse the clone made at the top of fetch() for the recorder. The
    // earlier clone covers all branches; making a second one here would
    // be wasted bytes on every request and would double-record on the
    // Lambda origin path.
    const recordingRequest = recorderRequestClone;
    const subRequest = new Request(url.toString(), {
      method: request.method,
      headers,
      body: request.body,
      redirect: "manual",
    });

    try {
      // Use `globalThis.fetch` rather than a bare `fetch` identifier: Cloudflare
      // Workers can hoist bare `fetch` off `globalThis` and throw
      // `TypeError: Illegal invocation`. See sage `.claude/rules/workers-fetch.md`.
      const upstreamResponse = await timing.measure("up", () => globalThis.fetch(subRequest));
      const responseHeaders = new Headers(upstreamResponse.headers);

      const location = responseHeaders.get("Location");
      if (location) {
        responseHeaders.set(
          "Location",
          rewriteLocation(location, originUrl, requestHost, "https:", mountPrefix),
        );
      }

      const response = new Response(upstreamResponse.body, {
        status: upstreamResponse.status,
        statusText: upstreamResponse.statusText,
        headers: responseHeaders,
      });

      if (recordingRequest && hasRecorderEnv(env)) {
        ctx.waitUntil(maybeRecord(recordingRequest, response.clone(), env, ctx));
      }

      // Count a guide fetch only once the upstream guide answered 2xx;
      // not-found, suspended, redirect and error responses write nothing.
      if (guideAnalyticsHandle && upstreamResponse.status >= 200 && upstreamResponse.status < 300) {
        ctx.waitUntil(recordGuideFetched(guideAnalyticsRequest, guideAnalyticsHandle, env));
      }

      queueShadow(response, "web");
      return response;
    } catch (error) {
      return new Response(JSON.stringify({ error: (error as Error).message }), {
        status: 500,
        headers: { "content-type": "application/json" },
      });
    }
  },
};

// Every response leaves through `timing.finish`, which adds the
// `Server-Timing` header; `router.fetch` measures the phases.
export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const timing = startEdgeTiming(request);
    let response: Response;
    try {
      response = await withMcpGatewayErrors(request, () => router.fetch(request, env, ctx, timing));
    } catch (error) {
      timing.fail(error);
      throw error;
    }
    return withAliasHostHeaders(request, timing.finish(response));
  },
};
