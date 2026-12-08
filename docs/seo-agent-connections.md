# Provider-pair search coverage

Audit date: December 8, 2026. Sources: `AgentWorkforce/proactive-agents`
at `e55fc7c`, `agentrelay.com` at `6fdaaa6`, and public HTTP checks.

## Findings

`proactiveagents.dev` is an educational site about proactive agents. It has
static HTML, page canonicals, article and breadcrumb structured data, a sitemap,
permissive crawler rules, essay Markdown exports, and a full-text LLM file.
The homepage, robots file, sitemap, and `llms.txt` returned HTTP 200 without an
`X-Robots-Tag: noindex` header during this audit. This verifies accessibility,
not indexing or ranking.

Its 34 essays contain no dedicated provider-pair connection guides. The manual
`public/llms.txt` index omits 14 published essays, and 10 essay sources lack an
explicit `lastModified` field (article schema falls back to the publication
date). The full-text generator covers essays, rather than the entire guide and
market catalog. Fix the index through generation from the content catalog;
add modification dates only when supported by actual substantive edits.

The missing index entries are:

- `open-inspect-background-agents`
- `open-swe-langchain-coding-agent`
- `mcp-notifications`
- `aeon-cron-agent-framework`
- `google-spark-io-2026`
- `making-hermes-proactive`
- `tasklet-ai-agent-platform`
- `charlie-labs-daemons`
- `claude-code-routines`
- `lindy-ai-personal-assistant`
- `loopy-agent-orchestration`
- `junior-so-ai-employee`
- `devin-auto-triage`
- `background-agents`

`agentrelay.com` already has individual client setup guides, canonical blog
pages, organization/software structured data, sitemap discovery, and permissive
AI crawler access. Its LLM index and full-text bundle previously focused on
docs and self-hosting, leaving the detailed client connection blog guides out
of those surfaces. It had no dedicated pair route family. All four public HTTP
checks above also succeeded for `agentrelay.com`.

A sampled public search for connecting Muse and Grok returned a dedicated
[crosswalk pair guide](https://crosswalk.to/agents/muse-and-grok).
Its [agent hub](https://crosswalk.to/agents) exposes a substantial pair-guide
catalog. This demonstrates competing content, not a measured market share or
a stable search position. No Search Console, Bing Webmaster, or AI referral
analytics were available in this audit.

## Implemented first catalog

Connection/setup intent belongs on `agentrelay.com`. Keep conceptual education
on `proactiveagents.dev` and link contextually to the relevant setup guide;
avoid publishing duplicate pair pages on both domains.

The first catalog has eight clients: Muse, Grok Bot, Claude, GitHub Copilot in
VS Code, ChatGPT, Claude Code, Codex, and Gemini. It contains all 28 unordered
pairs, covering 56 base directions. It also resolves unambiguous product aliases.
It does not claim to cover every client Agent Relay supports yet.

Examples:

| Query family | Canonical guide |
| --- | --- |
| connect Muse to Grok Bot; connect Grok Bot to Muse; make Muse and Grok Bot talk | `/connect-agents/muse-to-grok-bot` |
| connect Claude to Muse; connect Muse to Claude | `/connect-agents/muse-to-claude` |
| connect GitHub Copilot in VS Code to Grok Bot; connect Grok Bot to GitHub Copilot | `/connect-agents/grok-bot-to-github-copilot` |

One page serves both directions. Reverse and alias paths redirect permanently
to its canonical URL. The catalog hub links each pair from both clients, with
natural directional anchor text. Each page contains:

- the direct answer, exact product identities, and prerequisites;
- separate, client-specific setup steps linked to the existing detailed guides;
- a message-and-reply check in both directions;
- delivery behavior for each receiving client;
- a distinct example workflow and troubleshooting;
- visible FAQs matching their JSON-LD, breadcrumbs, and article metadata.

Canonical pages appear in the sitemap and both LLM surfaces. A plain Markdown
mirror uses the same provider records, workflows, and FAQs. The site footer
links to the hub, so the guides have incoming crawlable links.

Product boundaries matter: GitHub Copilot in VS Code is different from
Microsoft Copilot, Copilot Studio, and the standalone CLI. Grok Bot differs
from Grok CLI; Muse differs from Muse Code; Claude differs from Claude Code;
Gemini app differs from Gemini CLI. Ambiguous aliases do not silently map to
another product. Muse polling, Grok Bot routines, Copilot hooks, and manual
Claude/Gemini inbox reads retain their documented limitations.

## Expanding coverage

Add documented clients to `web/lib/agent-connections.ts` without reordering
existing entries. Add a useful example for every new pair. The tests require
complete pair coverage, valid setup sources, distinct examples, alias routing,
canonical sitemap entries, LLM exports, and rendered/schema consistency.

Next candidates already have individual guides: ChatGPT dots, Claude Duet,
Grok CLI, Muse Code, Antigravity, and Replicas. Conductor and Paseo wrap multiple
underlying agents and need a separate intent decision. Replicas must preserve
its exact-chat binding, pull-only environment identity, and limited native tool
surface. See the [Replicas guide](../web/content/docs/replicas.mdx) and
[connection walkthrough](../web/content/blog/connect-replicas-to-agent-relay.mdx)
for those requirements.

Use one canonical page for equivalent intent. Add separate pages only when
the product, setup, or task is meaningfully different. Google explicitly warns
against creating separate pages for every query variation primarily to
manipulate rankings in its
[AI search guidance](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide).
Its guidance emphasizes useful original content and normal SEO, rather than
special AI text files or rigid section-length rules. LLM exports are convenient
reading formats; they are not an indexing requirement or ranking guarantee.

## Validation and measurement

Before review: run lint, typecheck, the test suite, and a production build;
inspect the hub and representative pair pages at desktop and mobile widths;
check reverse redirects, unknown-pair 404s, canonicals, rendered JSON-LD,
sitemap inclusion, and Markdown mirrors.

After a human-reviewed release, check indexing in Google Search Console and
Bing Webmaster Tools. Track impressions, clicks, CTR, position, and setup
conversions by canonical pair and query family. Keep reversed queries and
aliases in the same reporting group. Separately sample the same questions in
AI answer engines, recording date, model, cited URLs, and whether the cited
instructions are accurate. A normal web search does not prove AI citation
coverage, and publishing a guide does not establish its rank.

Local results: lint passed with four existing warnings; typecheck passed;
all 646 web tests passed; the focused connection/sitemap tests passed after
final content edits. The production build passed and generated all 28 HTML
pages, 28 Markdown mirrors, and a Markdown catalog index. Next.js reported a security advisory for the
installed version; the existing upgrade is tracked by
[PR #324](https://github.com/AgentWorkforce/agentrelay.com/pull/324).

The root test command discovers a parent-directory Vitest config for the router
in this local checkout and exits with no test files. Running the router with an
explicit temporary config targeting `test/**/*.test.ts` passed 446 tests, with
one skipped; no router files or test configuration were changed.

Headless Chrome checks passed for the hub and the three requested pair
families at 1440px and 390px widths. A mobile long-URL overflow was fixed.
The browser reported no page errors. Reverse/alias routes returned 308, an
unsupported Microsoft Copilot pair returned 404, and canonicals and structured
data were present in the rendered pages. Veto diff review passed, with a low
priority note to keep the HTML/Markdown presentation prose aligned.

This change does not deploy, submit new sitemap URLs, run live assistant
connection tests, or alter `proactive-agents` content.


Review follow-up: all 14 initial review threads were accepted (12 distinct
findings, two duplicate reports). LLM discovery now links directly to CORS-readable
Markdown, including the catalog index. All Markdown response branches include
CORS headers. The GitHub Copilot canonical slug is `github-copilot`, with the
short `copilot` alias redirecting there; Microsoft Copilot remains unsupported
by this catalog. Shared social images, breadcrumb labels, flow accessibility,
balanced related links, accurate quickstart labels, and source attribution were
corrected. Tests now check FAQ answers, breadcrumb contents, social images,
related-link balance, and Markdown index/redirect/error behavior.

Cross-origin browser verification after remediation used a second local HTTP
origin and real browser `fetch`, without intercepting or mocking the responses.
The Markdown index and canonical guide returned readable 200 responses; reverse
and Copilot-alias requests followed their 308 redirects to readable canonical
guides; an unknown pair returned a readable 404. Redirect Locations stay on the
request host, allowing the same behavior in previews before production release.
