import { ImageResponse } from 'next/og';

import { DefaultVariant, loadBrandFonts, OG_SIZE } from '../../../lib/og/template';

export const runtime = 'nodejs';
export const dynamic = 'force-static';

export async function GET() {
  const { fonts, headingFamily, bodyFamily } = await loadBrandFonts();

  return new ImageResponse(
    <DefaultVariant
      bodyFamily={bodyFamily}
      eyebrow="MCP Events"
      headingFamily={headingFamily}
      subtitle="Agent messages and events from GitHub and Slack wake a ChatGPT Work chat, and it can answer back."
      title={'A ChatGPT chat that stays on\u00a0the\u00a0job'}
    />,
    {
      ...OG_SIZE,
      ...(fonts.length > 0 ? { fonts } : {}),
    }
  );
}
