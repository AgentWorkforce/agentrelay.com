// Public proof of host ownership for Muse. Remove after verification (expires Dec 24, 2026).
export function GET() {
  return new Response(
    'muse-challenge=7b608694c6a3a20108c6e7befd05675ecc4626809d64b9e3d54eb504d681e77f',
    { headers: { 'Content-Type': 'text/plain; charset=utf-8' } },
  );
}
