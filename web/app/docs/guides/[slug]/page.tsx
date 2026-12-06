import type { Metadata } from 'next';

import { ProductDocPage } from '../../../../components/docs/ProductDocPage';
import { defaultOgImage } from '../../../../lib/og-meta';
import {
  getProductDoc,
  getProductDocMarkdownUrl,
  getProductDocSlugs,
  guidesSection,
} from '../../../../lib/product-docs';
import { absoluteUrl, SITE_NAME } from '../../../../lib/site';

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

  const { title, description } = doc.frontmatter;
  const url = absoluteUrl(`/docs/${guidesSection.id}/${slug}`);
  const image = defaultOgImage();

  return {
    title,
    description,
    alternates: {
      canonical: url,
      types: { 'text/markdown': getProductDocMarkdownUrl(guidesSection.id, slug) },
    },
    openGraph: { title, description, url, siteName: SITE_NAME, type: 'article', images: [image] },
    twitter: { card: 'summary_large_image', title, description, images: [image.url] },
  };
}

export default async function GuidePage({ params }: PageProps) {
  const { slug } = await params;
  return <ProductDocPage sectionId={guidesSection.id} slug={slug} showLanguage={false} />;
}
