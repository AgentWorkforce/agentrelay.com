import matter from 'gray-matter';
import { getAgentSetupPrompt } from './agent-setup-prompts';
import { connectionDescription, connectionMarkdown, connectionMarkdownPath, connectionTitle, getAgentConnections } from './agent-connections';

import { readContentFile } from './content-store';
import { agentDocs, docsNav, getAllMarkdownDocSlugs, markdownOnlyDocs } from './docs-nav';
import { absoluteUrl } from './site';
import { providersByCategory } from './integrations';
import { getSelfhostGuides, getSelfhostMarkdown, selfhostMarkdownPath } from './selfhost-docs';

const DOCS_BASE_URL = absoluteUrl('/docs');

export function getDocMarkdownUrl(slug: string): string {
  return `${DOCS_BASE_URL}/markdown/${slug}.md`;
}

export function getDocsMarkdownIndexUrl(): string {
  return `${DOCS_BASE_URL}/markdown.md`;
}

type MarkdownDoc = {
  slug: string;
  title: string;
  description: string;
  markdown: string;
};

function readDocSource(slug: string): { title: string; description: string; content: string } | null {
  const raw = readContentFile(`docs/${slug}.mdx`);
  if (raw === null) {
    return null;
  }

  const { data, content } = matter(raw);
  return {
    title: (data.title as string) || slug,
    description: (data.description as string) || '',
    content,
  };
}

function resolveHref(href: string | undefined): string | undefined {
  if (!href) return undefined;
  if (href.startsWith('http://') || href.startsWith('https://')) {
    return href;
  }
  if (href.startsWith('/')) {
    return absoluteUrl(href);
  }
  return href;
}

function collapseInline(text: string): string {
  return text
    .replace(/\s+/g, ' ')
    .replace(/\s+([,.;:!?])/g, '$1')
    .trim();
}

function toBlockquote(body: string): string {
  return body
    .trim()
    .split(/\r?\n/)
    .map((line) => line.trim())
    .map((line) => (line ? `> ${line}` : '>'))
    .join('\n');
}

function renderAdmonition(body: string): string {
  return toBlockquote(body);
}

function renderCard(attrs: string, body: string): string {
  const title = attrs.match(/title="([^"]+)"/)?.[1] ?? 'Link';
  const href = resolveHref(attrs.match(/href="([^"]+)"/)?.[1]);
  const summary = collapseInline(body);
  const label = href ? `[${title}](${href})` : `**${title}**`;
  return `- ${label}${summary ? `: ${summary}` : ''}`;
}

function renderBannerLink(attrs: string, body: string): string {
  const href = resolveHref(attrs.match(/href="([^"]+)"/)?.[1]);
  const label = collapseInline(body);

  if (!label) {
    return '';
  }

  return href ? `[${label}](${href})` : label;
}

/**
 * The <IntegrationGrid /> is the whole point of the integrations page, so the
 * markdown mirror renders the provider list rather than dropping the tag.
 */
function renderIntegrationGrid(): string {
  return providersByCategory()
    .map(({ category, providers }) => `**${category}**\n\n${providers.map((p) => `- ${p.name}`).join('\n')}`)
    .join('\n\n');
}

export function renderMarkdownBody(content: string): string {
  let output = content;

  output = output.replace(/<AgentSetupPrompt\s+guide="([^"]+)"\s*\/>/g, (_match, guide: string) => {
    const setup = getAgentSetupPrompt(guide);
    return setup
      ? `\n**${setup.title}**\n\n${setup.description}\n\n[Download setup prompt](${absoluteUrl(setup.downloadPath)})\n\n\`\`\`text\n${setup.prompt}\n\`\`\`\n`
      : '';
  });

  output = output.replace(/<CodeGroup>\s*/g, '');
  output = output.replace(/\s*<\/CodeGroup>/g, '');
  output = output.replace(/<CardGroup[^>]*>\s*/g, '');
  output = output.replace(/\s*<\/CardGroup>/g, '');

  output = output.replace(
    /<Note>\s*([\s\S]*?)\s*<\/Note>/g,
    (_match, body: string) => `\n${renderAdmonition(body)}\n`
  );
  output = output.replace(
    /<Warning>\s*([\s\S]*?)\s*<\/Warning>/g,
    (_match, body: string) => `\n${renderAdmonition(body)}\n`
  );
  output = output.replace(/<Card\s+([^>]*)>([\s\S]*?)<\/Card>/g, (_match, attrs: string, body: string) =>
    renderCard(attrs, body)
  );
  output = output.replace(
    /<BannerLink\s+([^>]*)>([\s\S]*?)<\/BannerLink>/g,
    (_match, attrs: string, body: string) => `\n${renderBannerLink(attrs, body)}\n`
  );
  output = output.replace(/<IntegrationGrid[^>]*\/>/g, () => `\n${renderIntegrationGrid()}\n`);
  output = output.replace(/<SpawnOptionsTable[^>]*\/>/g, '');

  output = output.replace(/\n{3,}/g, '\n\n');
  return output.trim();
}

export function getDocMarkdown(slug: string): MarkdownDoc | null {
  const doc = readDocSource(slug);
  if (!doc) {
    return null;
  }

  const canonicalUrl = `${DOCS_BASE_URL}/${slug === 'introduction' ? 'getting-started' : slug}`;
  const markdownUrl = getDocMarkdownUrl(slug);
  // Longer agent-facing guidance belongs in the markdown mirror and full
  // bundle, without expanding the corresponding human-facing MDX page.
  const supplement = readContentFile(`docs-markdown/${slug}.mdx`);
  const body = [doc.content, supplement].filter(Boolean).join('\n\n');
  const header = [
    `# ${doc.title}`,
    doc.description ? `\n${doc.description}` : '',
    `\nRendered page: ${canonicalUrl}`,
    `Markdown endpoint: ${markdownUrl}`,
    '\n---\n',
  ]
    .filter(Boolean)
    .join('\n');

  return {
    slug,
    title: doc.title,
    description: doc.description,
    markdown: `${header}\n${renderMarkdownBody(body)}\n`,
  };
}

export function getDocsMarkdownIndex(): string {
  const docs = getAllMarkdownDocSlugs()
    .map((slug) => getDocMarkdown(slug))
    .filter((doc): doc is MarkdownDoc => doc !== null);

  const lines = [
    '# Agent Relay Docs (Markdown)',
    '',
    'These markdown views are generated from `web/content/docs/*.mdx` and optional `web/content/docs-markdown/*.mdx` supplements.',
    'They are meant for agents, CLI tooling, and raw browser access.',
    '',
    ...docs.map(
      (doc) =>
        `- [${doc.title}](${getDocMarkdownUrl(doc.slug)})${doc.description ? `: ${doc.description}` : ''}`
    ),
    '',
  ];

  return `${lines.join('\n')}\n`;
}

type DocsLink = {
  title: string;
  url: string;
  description: string;
};

function linksFor(items: { slug: string }[]): DocsLink[] {
  return items.flatMap((item) => {
    const doc = getDocMarkdown(item.slug);
    if (!doc) {
      return [];
    }
    return [
      {
        title: doc.title,
        url: getDocMarkdownUrl(item.slug),
        description: doc.description,
      },
    ];
  });
}

function getCurrentDocsLinks(): DocsLink[] {
  return linksFor(docsNav.flatMap((group) => group.items));
}

function getAgentDocsLinks(): DocsLink[] {
  return linksFor([...agentDocs, ...markdownOnlyDocs]);
}

function getSelfhostLinks(audience: 'human' | 'agent'): DocsLink[] {
  return getSelfhostGuides().map((guide) => ({
    title: audience === 'agent' ? `${guide.title} (agent runbook)` : guide.title,
    url: absoluteUrl(selfhostMarkdownPath(guide.slug, audience)),
    description: guide.description,
  }));
}

function formatLink({ title, url, description }: DocsLink): string {
  return `- [${title}](${url})${description ? `: ${description}` : ''}`;
}

/**
 * llms.txt index per https://llmstxt.org: H1, blockquote summary, then link
 * sections. Served at /llms.txt, /llm.txt, and /docs/llms.txt so agents that
 * probe conventional paths find the markdown mirrors.
 */
export function getLlmsText(): string {
  const lines = [
    '# Agent Relay',
    '',
    '> Agent Relay connects the agents you already use so they can message each other and read each other’s sessions.',
    '',
    `\`/llms.txt\` and \`/llm.txt\` return this same Markdown index. Every docs page has a plain-markdown mirror: append \`.md\` to its URL (for example ${DOCS_BASE_URL}/agents.md) or use the canonical form ${DOCS_BASE_URL}/markdown/{slug}.md. Use \`/llms-full.txt\` when you need all docs in one file.`,
    '',
    '## Documentation',
    '',
    formatLink({ title: 'Agent signup', url: absoluteUrl('/signup/agent'), description: 'Create a messaging workspace, register an agent, and send a DM without a human login. JSON instructions at https://agentrelay.com/signup/agent.json.' }),
    formatLink({ title: 'Sign up for Teams with an agent', url: absoluteUrl('/signup/agent/teams'), description: 'Google authorization, desktop installation, session sharing, and verification.' }),
    formatLink({ title: 'Sign up for Flows with an agent', url: absoluteUrl('/signup/agent/flows'), description: 'Google authorization, repository and provider connections, flow activation, and verification.' }),
    formatLink({
      title: 'Full documentation content',
      url: absoluteUrl('/llms-full.txt'),
      description: 'Single Markdown bundle generated from current docs.',
    }),
    formatLink({
      title: 'Markdown docs index',
      url: getDocsMarkdownIndexUrl(),
      description: 'Per-page Markdown endpoints for current docs.',
    }),
    ...getCurrentDocsLinks().map(formatLink),
    '',
    '## For agents',
    '',
    'Procedures an agent follows. These pages are omitted from the human sidebar.',
    '',
    ...getAgentDocsLinks().map(formatLink),
    '',
    '## Self-hosting',
    '',
    'Run Agent Relay in your own AWS (EKS) or Google Cloud (GKE) account. Human guides first; each has an agent runbook with the same steps plus checks and stop points.',
    '',
    ...getSelfhostLinks('human').map(formatLink),
    '',
    '### Self-hosting runbooks for agents',
    '',
    formatLink({
      title: 'Rules for coding agents',
      url: absoluteUrl(selfhostMarkdownPath(undefined, 'agent')),
      description: 'Read first: never print secrets, ask the human before every change, and where to stop.',
    }),
    ...getSelfhostLinks('agent').map(formatLink),
    '',
    '## Connect your agents',
    '',
    formatLink({ title: 'Agent connection guides', url: absoluteUrl('/connect-agents/markdown'), description: 'Markdown index with setup and delivery details for each pair, in both directions.' }),
    ...getAgentConnections().map((pair) => formatLink({
      title: connectionTitle(pair), url: absoluteUrl(connectionMarkdownPath(pair)), description: connectionDescription(pair),
    })),
    '',
    '## Optional',
    '',
    formatLink({
      title: 'GitHub repository',
      url: 'https://github.com/AgentWorkforce/relay',
      description: 'Source code, issues, and releases.',
    }),
    '',
  ];

  return `${lines.join('\n')}`;
}

function getMarkdownBundle(slugs: string[]): string[] {
  return slugs
    .map((slug) => getDocMarkdown(slug))
    .filter((doc): doc is MarkdownDoc => doc !== null)
    .map((doc) => doc.markdown.trim());
}

export function getLlmsFullText(): string {
  const currentDocs = getMarkdownBundle(getAllMarkdownDocSlugs());
  const selfhostDocs = getSelfhostGuides()
    .map((guide) => getSelfhostMarkdown(guide.slug, 'human'))
    .filter((markdown): markdown is string => markdown !== null)
    .map((markdown) => markdown.trim());
  const sections = [
    '# Agent Relay Full Documentation',
    '',
    '> Combined Markdown documentation for Agent Relay.',
    '',
    '[Agent signup](https://agentrelay.com/signup/agent) creates a messaging workspace and agent identity without a human login.',
    '',
    'Generated from `web/content/docs/*.mdx` and optional `web/content/docs-markdown/*.mdx` supplements.',
    '',
    '## Documentation',
    '',
    currentDocs.join('\n\n---\n\n'),
    '',
    '## Self-hosting',
    '',
    selfhostDocs.join('\n\n---\n\n'),
    '',
    '## Agent connection guides',
    '',
    getAgentConnections().map(connectionMarkdown).join('\n\n---\n\n'),
    '',
  ];

  return `${sections.join('\n')}`;
}
