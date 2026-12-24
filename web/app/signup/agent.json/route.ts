import { messagingSignup } from '../../../lib/messaging-signup';

export const dynamic = 'force-static';

export function GET() {
  return Response.json(messagingSignup, {
    headers: { Link: '</signup/agent>; rel="alternate"; type="text/markdown"' },
  });
}
