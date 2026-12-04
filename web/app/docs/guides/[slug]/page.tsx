import type { Metadata } from 'next';

import { ProductDocPage } from '../../../../components/docs/ProductDocPage';
import {
  getProductDoc,
  getProductDocMarkdownUrl,
  getProductDocSlugs,
  guidesSection,
} from '../../../../lib/product-docs';
import { absoluteUrl } from '../../../../lib/site';

type PageProps = {
  params: Promise<{ slug: string }>;
};

export const dynamicParams = false;

export function generateStaticParams() {
  return getProductDocSlugs(guidesSection).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const doc = getProductDoc(guidesSection.id, slug);
  if (!doc) return { title: 'Not Found' };

  return {
    title: doc.frontmatter.title,
    description: doc.frontmatter.description,
    alternates: {
      canonical: absoluteUrl(`/docs/${guidesSection.id}/${slug}`),
      types: { 'text/markdown': getProductDocMarkdownUrl(guidesSection.id, slug) },
    },
  };
}

export default async function GuidePage({ params }: PageProps) {
  const { slug } = await params;
  return <ProductDocPage sectionId={guidesSection.id} slug={slug} />;
}
