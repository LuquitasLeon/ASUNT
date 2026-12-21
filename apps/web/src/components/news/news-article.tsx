import { type NewsModel, OpeningHours } from '@asunt/contracts';
import Image from 'next/image';
import Link from 'next/link';
import { siteApi } from '@/lib/api';
import { cx, formatDate } from '@/lib/format';
import { Icon } from '../ui/icons';
import { Swell } from '../ui/swell';
import { NewsCard } from './news-card';

const YEAR_MS = 365 * 24 * 60 * 60 * 1000;

export async function NewsArticle({ news }: { news: NewsModel }) {
  const latest = (await siteApi.news(4)).items.filter((item) => item.id !== news.id).slice(0, 3);
  const old = Date.now() - Date.parse(news.publishedAt) > YEAR_MS;
  const year = new Date(news.publishedAt).toLocaleDateString('es-AR', { year: 'numeric', timeZone: OpeningHours.TIME_ZONE });
  const data = { '@context': 'https://schema.org', '@type': 'NewsArticle', headline: news.title, datePublished: news.publishedAt, publisher: { '@type': 'Organization', name: 'ASUNT' } };
  return (
    <article className="sec sec-noticias">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />
      <header className="on-dark relative overflow-hidden bg-(--c) pt-[calc(4.4rem+0.8rem)] text-white">
        <Swell />
        <div className="wrap relative">
        <Link href="/noticias" className="group inline-flex min-h-11 items-center gap-2"><Icon name="arrow" className="size-4.5 rotate-180 transition-transform duration-300 ease-suave group-hover:-translate-x-1" /><span className="link-draw">Todas las noticias</span></Link>
        <h1 className="title-xl mt-2 max-w-[26ch] text-[clamp(1.9rem,4vw,3.3rem)]">{news.title}</h1>
        <p className="mt-4 pb-8"><time dateTime={news.publishedAt}>{formatDate(news.publishedAt)}</time></p>
        </div>
      </header>
      <div className={cx('wrap grid gap-x-16 gap-y-10 pt-10 pb-[clamp(3rem,7vw,6rem)]', news.coverUrl && 'lg:grid-cols-[1.25fr_1fr]')}>
        <div>
          {old && <p className="mb-7 flex max-w-2xl gap-3 rounded-[3px] bg-[#ffefc9] p-4"><Icon name="clock" />Esta noticia es de {year}. Los horarios, contactos o requisitos pueden haber cambiado.</p>}
          <div className="rich text-lg" dangerouslySetInnerHTML={{ __html: news.html }} />
        </div>
        {news.coverUrl && <a href={news.coverUrl} target="_blank" rel="noopener noreferrer" className="order-first self-start lg:sticky lg:top-28 lg:order-last"><Image src={news.coverUrl} alt={`Imagen de la noticia: ${news.title}`} width={900} height={900} priority sizes="(min-width: 64rem) 36vw, 95vw" className="h-auto w-full rounded-[2px]" /><span className="sr-only">Ver en grande (se abre en otra pestaña)</span></a>}
      </div>
      {latest.length > 0 && <section className="wrap pb-[clamp(3.5rem,8vw,7rem)]"><h2 className="title-md mb-7">Lo más reciente</h2><div className="grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">{latest.map((item) => <NewsCard key={item.id} news={item} heading="h3" />)}</div></section>}
    </article>
  );
}
