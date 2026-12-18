import { messagingSignupMarkdown } from '../../../lib/messaging-signup';

export const dynamic = 'force-static';

export function GET() {
  return new Response(messagingSignupMarkdown(), {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      Link: '</signup/agent.json>; rel="alternate"; type="application/json"',
    },
  });
}
