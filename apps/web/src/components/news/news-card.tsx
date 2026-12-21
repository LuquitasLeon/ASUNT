import type { NewsSummary } from '@asunt/contracts';
import Image from 'next/image';
import Link from 'next/link';
import { cx, formatDate } from '@/lib/format';

export function NewsCard({ news, heading: Heading = 'h2' }: { news: NewsSummary; heading?: 'h2' | 'h3' }) {
  return (
    <article className="group relative border-t-[3px] border-(--c,var(--color-terracota)) pt-4">
      {news.coverUrl && <div data-cover className="mb-4 aspect-[3/2] overflow-hidden rounded-[2px] bg-niebla"><Image src={news.coverUrl} alt="" width={720} height={480} sizes="(min-width: 64rem) 25rem, (min-width: 40rem) 45vw, 95vw" className="size-full object-cover transition-transform duration-1000 ease-suave group-hover:scale-[1.025]" /></div>}
      <p className="text-[0.95rem] text-gris"><time dateTime={news.publishedAt}>{formatDate(news.publishedAt)}</time></p>
      <Heading className={cx('mt-1', news.coverUrl ? 'title-sm' : 'title-md')}><Link href={`/noticias/${news.slug}`} className="after:absolute after:inset-0"><span className="link-draw">{news.title}</span></Link></Heading>
      {!news.coverUrl && news.excerpt && <p className="mt-3 line-clamp-6 text-gris">{news.excerpt}</p>}
    </article>
  );
}
