export interface NavItem {
  title: string;
  slug: string;
  /**
   * Link to a page outside `/docs/<slug>`, such as a guide. Such an item is
   * only a sidebar link: it is not a current doc slug, so it is not built,
   * mirrored, indexed, or listed in the sitemap from here.
   */
  href?: string;
}

export interface NavGroup {
  title: string;
  items: NavItem[];
}

/** Pages a person browses. Keep this short. */
export const docsNav: NavGroup[] = [
  {
    title: 'Start',
    items: [
      { title: 'Getting started', slug: 'getting-started' },
      { title: 'Desktop app (upgrade)', slug: 'quickstart' },
      { title: 'Headless Mac or Linux', slug: 'headless-server' },
    ],
  },
  {
    title: 'Sessions',
    items: [{ title: 'Sessions', slug: 'sessions' }],
  },
  {
    title: 'Forward deployed agents',
    items: [
      { title: 'Public address', slug: 'forward-deployed-agents' },
      { title: 'Relay Connect', slug: 'relay-connect' },
    ],
  },
  {
    title: 'Flows',
    items: [{ title: 'Flows', slug: 'flows' }],
  },
  {
    title: 'Integrations',
    // One entry per row on /docs/integrations. An entry without its own docs
    // page links to its published guide or its section of /docs/agents.
    items: [
      { title: 'All integrations', slug: 'integrations' },
      { title: 'Antigravity', slug: 'antigravity', href: '/blog/connect-antigravity-to-agent-relay' },
      { title: 'Aside', slug: 'aside' },
      { title: 'Capy', slug: 'capy', href: '/docs/agents#other-agents' },
      { title: 'ChatGPT', slug: 'chatgpt', href: '/blog/connect-chatgpt-to-agent-relay' },
      { title: 'ChatGPT dots', slug: 'chatgpt-dots', href: '/blog/connect-chatgpt-dots-to-agent-relay' },
      { title: 'Claude connector', slug: 'claude-connector' },
      { title: 'Claude Code', slug: 'claude-code', href: '/blog/connect-claude-code-to-agent-relay' },
      { title: 'Claude Duet', slug: 'claude-duet', href: '/blog/connect-claude-duet-to-agent-relay' },
      { title: 'Codex', slug: 'codex', href: '/docs/agents#codex' },
      { title: 'Conductor', slug: 'conductor', href: '/blog/connect-conductor-to-agent-relay' },
      { title: 'Copilot in VS Code', slug: 'github-copilot', href: '/blog/connect-vscode-copilot-to-agent-relay' },
      { title: 'Devin', slug: 'devin', href: '/docs/guides/devin' },
      { title: 'Gemini', slug: 'gemini', href: '/blog/connect-gemini-to-agent-relay' },
      { title: 'Grok Bot', slug: 'grok-bot', href: '/blog/connect-grok-bot-to-agent-relay' },
      { title: 'Grok Build (Cursor)', slug: 'grok-build', href: '/docs/agents#other-agents' },
      { title: 'Grok Build CLI', slug: 'grok-build-cli', href: '/blog/connect-grok-cli-to-agent-relay' },
      { title: 'Grok Build cloud agents (Cursor)', slug: 'grok-build-cloud', href: '/docs/self-hosting/cursor-cloud-agents' },
      { title: 'Muse', slug: 'muse', href: '/blog/connect-muse-to-agent-relay' },
      { title: 'Muse Code', slug: 'muse-code', href: '/blog/connect-muse-code-to-agent-relay' },
      { title: 'OpenClaw', slug: 'openclaw', href: '/docs/agents#other-agents' },
      { title: 'OpenCode', slug: 'opencode', href: '/docs/agents#other-agents' },
      { title: 'Paseo', slug: 'paseo', href: '/blog/connect-paseo-to-agent-relay' },
      { title: 'Replicas', slug: 'replicas' },
      { title: 'Slashy', slug: 'slashy', href: '/blog/slashy-joins-agent-relay' },
    ],
  },
];

/**
 * Built, searchable, and mirrored as markdown, but left out of the sidebar.
 * The audience is an agent fetching the `.md`, the same idea as a product
 * section's `unlistedSlugs`.
 */
export const agentDocs: NavItem[] = [
  { title: 'For agents', slug: 'agents' },
  { title: 'Relaycast API', slug: 'relaycast-api' },
  { title: 'Agent Relay MCP', slug: 'agent-relay-mcp' },
];

/** Detailed exports whose former human page now redirects. */
export const markdownOnlyDocs: NavItem[] = [
  { title: 'Introduction', slug: 'introduction' },
];

/** Sidebar items that are pages under `/docs/<slug>`, not links elsewhere. */
export const humanDocsItems: NavItem[] = docsNav.flatMap((group) => group.items.filter((item) => !item.href));

const humanDocsSlugs = humanDocsItems.map((item) => item.slug);

export const agentDocsSlugs = agentDocs.map((item) => item.slug);

/** Human pages plus agent pages. Version routing treats all of these as current. */
export const currentDocsSlugs = [...humanDocsSlugs, ...agentDocsSlugs];

export const legacyDocsNav: NavGroup[] = [
  {
    title: 'Getting Started',
    items: [
      { title: 'Introduction', slug: 'introduction' },
      { title: 'Quickstart', slug: 'quickstart' },
    ],
  },
  {
    title: 'Basics',
    items: [
      { title: 'Spawning an agent', slug: 'spawning-an-agent' },
      { title: 'Harnesses', slug: 'harnesses' },
      { title: 'Sending messages', slug: 'sending-messages' },
      { title: 'Event handlers', slug: 'event-handlers' },
      { title: 'Channels', slug: 'channels' },
      { title: 'DMs', slug: 'dms' },
      { title: 'Threads', slug: 'threads' },
      { title: 'Emoji reactions', slug: 'emoji-reactions' },
      { title: 'File sharing', slug: 'file-sharing' },
      { title: 'Authentication', slug: 'authentication' },
      { title: 'Permissions', slug: 'permissions' },
      { title: 'Scheduling', slug: 'scheduling' },
    ],
  },
  {
    title: 'Advanced',
    items: [
      { title: 'Cloud', slug: 'cloud' },
      { title: 'Workforce', slug: 'workforce' },
      { title: 'Proactive agents', slug: 'proactive-agents' },
    ],
  },
  {
    title: 'Tools',
    items: [
      { title: 'Agent Relay MCP', slug: 'agent-relay-mcp' },
      { title: 'Relay Dashboard', slug: 'relay-dashboard' },
      { title: 'Observer', slug: 'observer' },
    ],
  },
  {
    title: 'CLI',
    items: [
      { title: 'Overview', slug: 'cli-overview' },
      { title: 'Broker lifecycle', slug: 'cli-broker-lifecycle' },
      { title: 'Agent management', slug: 'cli-agent-management' },
      { title: 'Messaging', slug: 'cli-messaging' },
      { title: 'Cloud commands', slug: 'cli-cloud-commands' },
      { title: 'On the relay', slug: 'cli-on-the-relay' },
      { title: 'CLI reference', slug: 'reference-cli' },
      { title: 'Broker HTTP / WS API', slug: 'reference-broker-api' },
    ],
  },
  {
    title: 'SDKs',
    items: [
      { title: 'TypeScript SDK', slug: 'typescript-sdk' },
      { title: 'Python SDK', slug: 'python-sdk' },
      { title: 'React SDK', slug: 'react-sdk' },
      { title: 'Swift SDK', slug: 'swift-sdk' },
    ],
  },
  {
    title: 'Plugins',
    items: [{ title: 'Claude Code', slug: 'plugin-claude-code' }],
  },
  {
    title: 'Examples',
    items: [{ title: 'TypeScript Examples', slug: 'typescript-examples' }],
  },
];

const LEGACY_HIDDEN_SLUGS = [
  'communicate',
  'communicate-ai-sdk',
  'communicate-claude-sdk',
  'communicate-google-adk',
  'communicate-pi',
  'communicate-agno',
  'communicate-openai-agents',
  'communicate-swarms',
  'communicate-crewai',
  'doctor-orchestration-repros',
  'harness-runtime-config',
  'local-mode',
];

export const legacyDocsSlugs = [
  ...legacyDocsNav.flatMap((group) => group.items.map((item) => item.slug)),
  ...LEGACY_HIDDEN_SLUGS,
];

/** Sidebar slugs. The sitemap lists these and leaves agent pages out. */
export function getHumanDocSlugs(): string[] {
  return [...humanDocsSlugs];
}

/** Human and agent slugs, for static generation, search, and markdown mirrors. */
export function getAllDocSlugs(): string[] {
  return [...new Set(currentDocsSlugs)];
}

/** Include detailed LLM exports without adding human pages or search results. */
export function getAllMarkdownDocSlugs(): string[] {
  return [...new Set([...currentDocsSlugs, ...markdownOnlyDocs.map((item) => item.slug)])];
}

/** Flat list of all version 7.1.1 doc slugs for static generation */
export function getAllLegacyDocSlugs(): string[] {
  return [...new Set(legacyDocsSlugs)];
}
