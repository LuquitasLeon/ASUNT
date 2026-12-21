import type { MetadataRoute } from 'next';
import { siteApi } from '@/lib/api';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.SITE_URL ?? 'http://localhost:3000';
  const [paths, news] = await Promise.all([siteApi.paths(), siteApi.news(500)]);
  return [...paths.map(({ path, updatedAt }) => ({ url: base + path, lastModified: updatedAt })), ...news.items.map((item) => ({ url: `${base}/noticias/${item.slug}`, lastModified: item.publishedAt }))];
}
