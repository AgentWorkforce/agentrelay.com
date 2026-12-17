import { shareImage } from '../../../lib/og-meta';

export const dynamic = 'force-static';

// Older shares may still point at this unversioned URL.
export function GET() {
  return Response.redirect(shareImage('enterprise').url, 307);
}
