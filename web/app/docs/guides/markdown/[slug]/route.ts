import {
  getProductDocMarkdownParams,
  productDocMarkdownResponse,
  guidesSection,
} from '../../../../../lib/product-docs';

export const revalidate = 86400;
export const dynamicParams = false;

export function generateStaticParams() {
  return getProductDocMarkdownParams(guidesSection);
}

type RouteProps = {
  params: Promise<{ slug: string }>;
};

export async function GET(_request: Request, { params }: RouteProps) {
  const { slug } = await params;
  return productDocMarkdownResponse(guidesSection, slug);
}
