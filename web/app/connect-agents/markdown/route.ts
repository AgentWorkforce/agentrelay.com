import { connectionDescription, connectionMarkdownPath, connectionTitle, getAgentConnections } from '../../../lib/agent-connections';
import { absoluteUrl } from '../../../lib/site';

export const dynamic = 'force-static';

export function GET() {
  const markdown = [
    '# Connect your AI agents', '',
    'Setup guides with delivery details for both directions of each connection.', '',
    ...getAgentConnections().map((pair) =>
      `- [${connectionTitle(pair)}](${absoluteUrl(connectionMarkdownPath(pair))}): ${connectionDescription(pair)}`),
    '',
  ].join('\n');
  return new Response(markdown, {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      'Cache-Control': 'public, max-age=86400',
      'Access-Control-Allow-Origin': '*',
      Link: `<${absoluteUrl('/connect-agents')}>; rel="canonical"`,
    },
  });
}
