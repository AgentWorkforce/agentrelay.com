import { ImageResponse } from 'next/og';

import { DefaultVariant, loadBrandFonts, OG_SIZE } from '../../../lib/og/template';

export const runtime = 'nodejs';
export const dynamic = 'force-static';

export async function GET() {
  const { fonts, headingFamily, bodyFamily } = await loadBrandFonts();

  return new ImageResponse(
    <DefaultVariant
      bodyFamily={bodyFamily}
      eyebrow="Enterprise"
      headingFamily={headingFamily}
      subtitle="Coordinate work across tools and machines on Relay Cloud or your own infrastructure."
      title="Connect agents across teams"
    />,
    {
      ...OG_SIZE,
      ...(fonts.length > 0 ? { fonts } : {}),
    }
  );
}
