import { connectionMarkdown, connectionPath, getAgentConnections, resolveAgentConnection } from '../../../../lib/agent-connections';
import { absoluteUrl } from '../../../../lib/site';

type Context = { params: Promise<{ pair: string }> };

export function generateStaticParams() {
  return getAgentConnections().map(({ slug }) => ({ pair: slug }));
}

export async function GET(_request: Request, { params }: Context) {
  const slug = (await params).pair;
  const pair = resolveAgentConnection(slug);
  if (!pair) return new Response('Connection guide not found', { status: 404 });
  if (slug !== pair.slug) return Response.redirect(absoluteUrl(`/connect-agents/markdown/${pair.slug}`), 308);
  return new Response(connectionMarkdown(pair), {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      'Cache-Control': 'public, max-age=86400',
      'Access-Control-Allow-Origin': '*',
      Link: `<${absoluteUrl(connectionPath(pair))}>; rel="canonical"`,
    },
  });
}
