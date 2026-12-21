import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import { cache } from 'react';
import { HomePage } from '@/components/home/home-page';
import { NewsArticle } from '@/components/news/news-article';
import { PageBody } from '@/components/site/page-body';
import { siteApi } from '@/lib/api';

interface Props {
  params: Promise<{ slug?: string[] }>;
}

export const revalidate = 300;
/** Nada se genera al compilar: cada página se arma en la primera visita y queda guardada. */
export const generateStaticParams = () => [];

const resolve = cache(async (path: string) => {
  const page = await siteApi.page(path);
  if (page) return { kind: 'page' as const, page };
  const slug = /^\/noticias\/([^/]+)$/.exec(path)?.[1];
  const news = slug ? await siteApi.article(slug) : null;
  return news ? { kind: 'news' as const, news } : null;
});
const toPath = async (params: Props['params']) => `/${((await params).slug ?? []).map(decodeURIComponent).join('/')}`;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const path = await toPath(params);
  const content = await resolve(path);
  if (!content) return {};
  const alternates = { canonical: path };
  if (content.kind === 'news') {
    const { news } = content;
    return { title: news.title, description: news.seoDescription ?? news.excerpt ?? undefined, alternates, openGraph: { type: 'article', title: news.title, publishedTime: news.publishedAt, images: news.coverUrl ? [news.coverUrl] : undefined } };
  }
  const description = content.page.seoDescription ?? content.page.intro ?? undefined;
  return path === '/' ? { description, alternates } : { title: content.page.title, description, alternates };
}

export default async function SitePage({ params }: Props) {
  const path = await toPath(params);
  const content = await resolve(path);
  if (content?.kind === 'news') return <NewsArticle news={content.news} />;
  if (content?.kind === 'page') return path === '/' ? <HomePage /> : <PageBody page={content.page} />;
  const target = await siteApi.redirect(path);
  if (target && target !== path) permanentRedirect(target);
  notFound();
}
