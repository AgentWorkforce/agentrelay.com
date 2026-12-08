import { connectionMarkdown, connectionMarkdownPath, connectionPath, getAgentConnections, resolveAgentConnection } from '../../../../lib/agent-connections';
import { absoluteUrl } from '../../../../lib/site';

type Context = { params: Promise<{ pair: string }> };
const corsHeaders = { 'Access-Control-Allow-Origin': '*' };

export function generateStaticParams() {
  return getAgentConnections().map(({ slug }) => ({ pair: slug }));
}

export async function GET(_request: Request, { params }: Context) {
  const slug = (await params).pair;
  const pair = resolveAgentConnection(slug);
  if (!pair) return new Response('Connection guide not found', { status: 404, headers: corsHeaders });
  if (slug !== pair.slug) return new Response(null, {
    status: 308,
    headers: { ...corsHeaders, Location: connectionMarkdownPath(pair) },
  });
  return new Response(connectionMarkdown(pair), {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      'Cache-Control': 'public, max-age=86400',
      ...corsHeaders,
      Link: `<${absoluteUrl(connectionPath(pair))}>; rel="canonical"`,
    },
  });
}
