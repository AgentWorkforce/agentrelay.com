import { getCloudflareContext } from '@opennextjs/cloudflare';

export const dynamic = 'force-dynamic';

// Some proxies pass only CF-IPCountry. Include European countries outside the EU.
const europe = new Set([
  'AD', 'AL', 'AT', 'AX', 'BA', 'BE', 'BG', 'BY', 'CH', 'CY', 'CZ', 'DE', 'DK',
  'EE', 'ES', 'FI', 'FO', 'FR', 'GB', 'GG', 'GI', 'GR', 'HR', 'HU', 'IE', 'IM',
  'IS', 'IT', 'JE', 'LI', 'LT', 'LU', 'LV', 'MC', 'MD', 'ME', 'MK', 'MT', 'NL',
  'NO', 'PL', 'PT', 'RO', 'RS', 'RU', 'SE', 'SI', 'SJ', 'SK', 'SM', 'UA', 'VA', 'XK',
]);

function inEurope(request: Request) {
  let cf;
  try {
    cf = getCloudflareContext().cf;
  } catch {
    // Direct Next.js requests (including local development) have no Worker context.
  }
  if (cf?.continent) return cf.continent === 'EU';
  const country = cf?.country ?? request.headers.get('cf-ipcountry');
  return europe.has(country?.toUpperCase() ?? '');
}

// Keep the marketing pages static. Resolve the calendar only when the link is opened.
export function GET(request: Request) {
  const path = inEurope(request) ? '/khaliq' : '/will';
  return new Response(null, {
    status: 302,
    headers: {
      Location: path + new URL(request.url).search,
      'Cache-Control': 'private, no-store',
    },
  });
}
