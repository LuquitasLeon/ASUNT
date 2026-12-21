import type { NewsSummary } from '@asunt/contracts';
import Image from 'next/image';
import Link from 'next/link';
import { formatDate } from '@/lib/format';
import { Reveal } from '../motion/reveal';

/** Tapa de noticias: una principal y el resto en columna. Sin foto, la noticia se sostiene con el título. */
export function NewsFront({ items, heading: Heading = 'h3' }: { items: NewsSummary[]; heading?: 'h2' | 'h3' }) {
  const [lead, ...rest] = items;
  if (!lead) return null;
  return (
    <div className="news-front grid gap-x-12 gap-y-10 border-t-2 border-(--c) pt-6 lg:grid-cols-[1.35fr_1fr]">
      <article className="group relative">
        {lead.coverUrl && <div className="mb-5 aspect-[16/10] overflow-hidden rounded-[2px] bg-niebla"><Image src={lead.coverUrl} alt="" width={1000} height={625} sizes="(min-width: 64rem) 44rem, 95vw" className="size-full object-cover transition-transform duration-1000 ease-suave group-hover:scale-[1.025]" /></div>}
        <p className="text-gris"><time dateTime={lead.publishedAt}>{formatDate(lead.publishedAt)}</time></p>
        <Heading className={lead.coverUrl ? 'title-lg mt-2' : 'title-xl mt-3'}><Link href={`/noticias/${lead.slug}`} className="after:absolute after:inset-0"><span className="link-draw">{lead.title}</span></Link></Heading>
        {lead.excerpt && <p className="lead mt-4 line-clamp-4 max-w-2xl">{lead.excerpt}</p>}
      </article>
      <Reveal className="lg:border-l lg:border-linea lg:pl-12">
        {rest.map((item) => (
          <article key={item.id} className="group relative grid grid-cols-[1fr_auto] gap-x-5 border-b border-linea py-5 first:pt-0 last:border-0 max-lg:first:border-t max-lg:first:pt-5">
            <div><p className="text-[0.95rem] text-gris"><time dateTime={item.publishedAt}>{formatDate(item.publishedAt)}</time></p><Heading className="title-sm mt-1"><Link href={`/noticias/${item.slug}`} className="after:absolute after:inset-0"><span className="link-draw">{item.title}</span></Link></Heading></div>
            {item.coverUrl && <Image src={item.coverUrl} alt="" width={220} height={165} sizes="7rem" className="aspect-[4/3] w-24 self-start rounded-[2px] object-cover sm:w-28" />}
          </article>
        ))}
      </Reveal>
    </div>
  );
}
