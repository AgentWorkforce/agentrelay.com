import type { MetadataRoute } from 'next';

import { allAgentSlugs } from '../lib/agents';
import { connectionPath, getAgentConnections } from '../lib/agent-connections';
import { CHAT_AGENTS } from '../lib/chat-agents';
import { getAllPosts } from '../lib/blog';
import { getAllCaseStudies } from '../lib/case-studies';
import { getHumanDocSlugs } from '../lib/docs-nav';
import { productBasePath, productSections } from '../lib/product-docs-nav';
import { getSelfhostSitemapPaths } from '../lib/selfhost-docs';
import { absoluteUrl } from '../lib/site';

// ISR so OpenNext serves it from the incremental cache on Cloudflare Workers;
// it enumerates docs/blog from the filesystem, which only works at build time.
export const revalidate = 86400;

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: absoluteUrl('/teams'), lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
    {
      url: absoluteUrl('/'),
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 1.0,
    },
    { url: absoluteUrl('/download'), lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
    {
      url: absoluteUrl('/open-source'),
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: absoluteUrl('/pear'),
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: absoluteUrl('/file'),
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: absoluteUrl('/skill'),
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: absoluteUrl('/signup/agent'),
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: absoluteUrl('/skill.md'),
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: absoluteUrl('/openclaw'),
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: absoluteUrl('/mcp-events-shim'),
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: absoluteUrl('/mcp-events-shim/api'),
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: absoluteUrl('/openclaw/skill'),
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: absoluteUrl('/blog'),
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: absoluteUrl('/case-studies'),
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: absoluteUrl('/company'),
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: absoluteUrl('/enterprise'),
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: absoluteUrl('/directory'),
      lastModified: now,
      changeFrequency: 'daily',
      priority: 0.8,
    },
    {
      url: absoluteUrl('/agents'),
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: absoluteUrl('/flows/plugins'),
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: absoluteUrl('/agents/use-cases'),
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: absoluteUrl('/agents/register'),
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: absoluteUrl('/agents/register/checklist'),
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.6,
    },
    {
      url: absoluteUrl('/agents/register/checklist.md'),
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.6,
    },
    {
      url: absoluteUrl('/brand'),
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.6,
    },
    {
      url: absoluteUrl('/brand/theme'),
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    ...['/trust', '/security'].map((path) => ({
      url: absoluteUrl(path), lastModified: now, changeFrequency: 'monthly' as const, priority: 0.5,
    })),
    {
      url: absoluteUrl('/privacy'),
      lastModified: now,
      changeFrequency: 'yearly',
      priority: 0.4,
    },
    {
      url: absoluteUrl('/support'),
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    {
      url: absoluteUrl('/terms'),
      lastModified: now,
      changeFrequency: 'yearly',
      priority: 0.4,
    },
    {
      url: absoluteUrl('/flows'),
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: absoluteUrl('/process'),
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: absoluteUrl('/about'),
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: absoluteUrl('/careers'),
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.6,
    },
    {
      url: absoluteUrl('/telemetry'),
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    {
      url: absoluteUrl('/u/agent-relay'),
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.7,
    },
    {
      url: absoluteUrl('/brand/deploy-button'),
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.5,
    },
  ];

  // Agent pages stay out of the sitemap. Agents find them from llms.txt.
  const docsRoutes: MetadataRoute.Sitemap = getHumanDocSlugs().map((slug) => ({
    url: absoluteUrl(`/docs/${slug}`),
    lastModified: now,
    changeFrequency: 'weekly',
    priority: slug === 'getting-started' ? 0.9 : 0.8,
  }));

  // Product docs (Flows): every page in each section's
  // sidebar. Unlisted slugs are agent-facing briefs and stay out.
  const productDocsRoutes: MetadataRoute.Sitemap = productSections.flatMap((section) =>
    section.nav.flatMap((group) =>
      group.items.map((item) => ({ url: absoluteUrl(`${productBasePath(section)}/${item.slug}`) }))
    )
  );

  // Self-hosting guides. Their agent runbooks are listed in llms.txt instead.
  const selfhostRoutes: MetadataRoute.Sitemap = getSelfhostSitemapPaths().map((path) => ({
    url: absoluteUrl(path),
    lastModified: now,
    changeFrequency: 'weekly',
    priority: path === '/docs/self-hosting' ? 0.8 : 0.7,
  }));

  const agentRoutes: MetadataRoute.Sitemap = allAgentSlugs().map((slug) => ({
    url: absoluteUrl(`/agents/${slug}`),
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.7,
  }));

  const chatAgentRoutes: MetadataRoute.Sitemap = CHAT_AGENTS.map((agent) => ({
    url: absoluteUrl(`/agents/${agent.slug}`),
    lastModified: now,
    changeFrequency: 'monthly',
    priority: 0.8,
  }));

  const blogRoutes: MetadataRoute.Sitemap = getAllPosts().map((post) => ({
    url: absoluteUrl(`/blog/${post.slug}`),
    lastModified: post.frontmatter.updatedAt
      ? new Date(post.frontmatter.updatedAt)
      : post.frontmatter.date
        ? new Date(post.frontmatter.date)
        : now,
    changeFrequency: 'monthly',
    priority: 0.7,
  }));

  const caseStudyRoutes: MetadataRoute.Sitemap = getAllCaseStudies().map((study) => ({
    url: absoluteUrl(`/case-studies/${study.slug}`),
    lastModified: study.frontmatter.updatedAt
      ? new Date(study.frontmatter.updatedAt)
      : study.frontmatter.date
        ? new Date(study.frontmatter.date)
        : now,
    changeFrequency: 'monthly',
    priority: 0.7,
  }));

  return [
    ...staticRoutes,
    { url: absoluteUrl('/connect-agents'), changeFrequency: 'monthly', priority: 0.8 },
    ...getAgentConnections().map((pair) => ({
      url: absoluteUrl(connectionPath(pair)), changeFrequency: 'monthly' as const, priority: 0.8,
    })),
    ...agentRoutes,
    ...chatAgentRoutes,
    ...docsRoutes,
    ...selfhostRoutes,
    ...productDocsRoutes,
    ...blogRoutes,
    ...caseStudyRoutes,
  ];
}
