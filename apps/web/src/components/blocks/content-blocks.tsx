import { ChannelType, PlaceKind, Tone } from '@asunt/contracts';
import Image from 'next/image';
import { siteApi } from '@/lib/api';
import { channelHref, cx } from '@/lib/format';
import { Reveal } from '../motion/reveal';
import { NewsArchive } from '../news/news-archive';
import { NewsCard } from '../news/news-card';
import { NewsFront } from '../news/news-front';
import { CentersExplorer } from '../places/centers-explorer';
import { PlaceCard } from '../places/place-card';
import { ButtonLink, TextLink } from '../ui/button';
import { Icon, type IconName } from '../ui/icons';
import { SmartLink } from '../ui/smart-link';
import type { BlockProps } from './block-renderer';
import { BlockTitle } from './block-title';
import { PlansComparator } from './plans-comparator';

export const RichTextBlock = ({ block }: BlockProps<'richText'>) => (
  <>
    <BlockTitle>{block.title}</BlockTitle>
    {/* El HTML llega limpio: la API lo sanea al guardar. */}
    <div className="rich" dangerouslySetInnerHTML={{ __html: block.html }} />
  </>
);

export const NoticeBlock = ({ block }: BlockProps<'notice'>) => (
  <aside className={cx('flex max-w-3xl gap-4 rounded-[3px] p-5', block.tone === 'warning' ? 'bg-[#ffefc9]' : 'bg-niebla')}>
    <Icon name={block.tone} className="mt-0.5 size-6" />
    <div>
      {block.title && <p className="font-semibold">{block.title}</p>}
      <p>{block.text}</p>
    </div>
  </aside>
);

export const StepsBlock = ({ block }: BlockProps<'steps'>) => (
  <>
    <BlockTitle>{block.title}</BlockTitle>
    <Reveal as="ol" className="max-w-3xl border-t border-linea">
      {block.items.map((item, i) => (
        <li key={i} className="grid grid-cols-[2.6rem_1fr] items-baseline border-b border-linea py-5 sm:grid-cols-[4.5rem_1fr]">
          <span className="font-display text-[1.9rem] leading-none text-(--c)" aria-hidden="true">{i + 1}</span>
          <div><h3 className="title-sm">{item.title}</h3>{item.text && <p className="mt-1 text-gris">{item.text}</p>}</div>
        </li>
      ))}
    </Reveal>
  </>
);

export function CardsBlock({ block }: BlockProps<'cards'>) {
  const small = block.items.every((item) => !item.text && !item.href);
  if (small) {
    return (
      <>
        <BlockTitle>{block.title}</BlockTitle>
        <ul className="grid gap-x-10 border-t border-linea sm:grid-cols-2 xl:grid-cols-3">{block.items.map((item) => <li key={item.title} className="title-sm border-b border-linea py-3.5">{item.title}</li>)}</ul>
      </>
    );
  }
  return (
    <>
      <BlockTitle>{block.title}</BlockTitle>
      <Reveal as="ul" className="grid gap-x-10 border-t border-linea sm:grid-cols-2">
        {block.items.map((item) => {
          const body = (
            <>
              {item.tag && <span className="block text-gris">{item.tag}</span>}
              <span className="title-sm flex items-baseline justify-between gap-4"><span className={cx(item.href && 'link-draw')}>{item.title}</span>{item.href && <Icon name="arrow" className="size-5 self-center text-(--c) transition-transform duration-300 ease-suave group-hover:translate-x-1" />}</span>
              {item.text && <span className="mt-1.5 block text-gris">{item.text}</span>}
            </>
          );
          return (
            <li key={item.title + item.tag} className="border-b border-linea">
              {item.href ? <SmartLink href={item.href} className="group block h-full py-5">{body}</SmartLink> : <div className="py-5">{body}</div>}
            </li>
          );
        })}
      </Reveal>
    </>
  );
}

export const FaqBlock = ({ block }: BlockProps<'faq'>) => (
  <>
    <BlockTitle>{block.title}</BlockTitle>
    <div className="max-w-3xl border-t border-linea">
      {block.items.map((item) => (
        <details key={item.question} className="group border-b border-linea">
          <summary className="title-sm flex items-center justify-between gap-5 py-4.5 transition-colors duration-300 hover:text-enlace">
            {item.question}
            <Icon name="chevron" className="size-5 text-(--c) transition-transform duration-300 group-open:rotate-180" />
          </summary>
          <p className="max-w-[40rem] pb-6 text-gris">{item.answer}</p>
        </details>
      ))}
    </div>
  </>
);

export const CtaBlock = ({ block }: BlockProps<'cta'>) => (
  <div className="flex flex-col items-start gap-5 rounded-md bg-(--t) p-6 sm:p-8 md:flex-row md:items-center md:justify-between md:gap-10">
    <div className="max-w-xl"><h2 className="title-md">{block.title}</h2>{block.text && <p className="mt-1.5 text-gris">{block.text}</p>}</div>
    <ButtonLink href={block.href} className="shrink-0">{block.label}</ButtonLink>
  </div>
);

const CHANNEL_ICON: Record<ChannelType, IconName> = { [ChannelType.WhatsApp]: 'whatsapp', [ChannelType.Phone]: 'phone', [ChannelType.Email]: 'email', [ChannelType.Web]: 'web' };
const CHANNEL_VERB: Record<ChannelType, string> = { [ChannelType.WhatsApp]: 'Escribir por WhatsApp a', [ChannelType.Phone]: 'Llamar a', [ChannelType.Email]: 'Enviar correo a', [ChannelType.Web]: 'Visitar' };

export async function ChannelsBlock({ block, tone }: BlockProps<'channels'>) {
  const all = await siteApi.channels();
  const channels = all.filter((c) => block.group === 'todos' || c.group === block.group || c.type === block.group);
  if (!channels.length) return null;
  const urgent = block.group === 'emergencias';
  const list = channels.map((channel) => {
    const long = channel.type === ChannelType.Email || channel.type === ChannelType.Web;
    return (
      <li key={channel.id} className={cx(!urgent && 'border-b border-linea')}>
        <SmartLink href={channelHref(channel)} className={cx('group flex h-full items-center gap-4', urgent ? 'rounded-[3px] bg-alerta p-5 text-white transition-colors duration-300 hover:bg-tinta' : 'py-4')}>
          <Icon name={CHANNEL_ICON[channel.type]} className={cx('size-6', !urgent && 'text-(--c)')} />
          <span className="min-w-0">
            <span className={cx('block', !urgent && 'text-gris')}><span className="sr-only">{CHANNEL_VERB[channel.type]} </span>{channel.label}</span>
            <span className={cx('font-display tabular-nums', long ? 'text-[1.02rem] [overflow-wrap:anywhere] sm:text-[1.15rem]' : urgent ? 'text-[1.6rem] whitespace-nowrap sm:text-3xl md:text-[1.6rem] lg:text-3xl' : 'text-[1.35rem] whitespace-nowrap')}><span className="link-draw">{channel.type === ChannelType.Web ? channel.value.replace(/^https?:\/\/(www\.)?/, '') : channel.value}</span></span>
            {channel.note && <span className={cx('block text-[0.95rem]', !urgent && 'text-gris')}>{channel.note}</span>}
          </span>
        </SmartLink>
      </li>
    );
  });
  const grid = cx('grid md:grid-cols-2', urgent ? 'gap-4' : 'gap-x-10 border-t border-linea');
  return <><BlockTitle>{block.title}</BlockTitle>{tone === Tone.Sober ? <ul className={grid}>{list}</ul> : <Reveal as="ul" className={grid}>{list}</Reveal>}</>;
}

export async function PlacesBlock({ block }: BlockProps<'places'>) {
  const places = (await siteApi.places()).filter((place) => place.kind === block.kind);
  if (block.kind === PlaceKind.MedicalCenter) return <CentersExplorer centers={places} />;
  return (
    <>
      <BlockTitle>{block.title}</BlockTitle>
      <Reveal className={cx('grid gap-x-10 gap-y-8', places.length > 1 && 'md:grid-cols-2 xl:grid-cols-3')}>{places.map((place) => <PlaceCard key={place.id} place={place} />)}</Reveal>
    </>
  );
}

export async function DocumentsBlock({ block }: BlockProps<'documents'>) {
  const documents = (await siteApi.documents()).filter((document) => document.category === block.category);
  if (!documents.length) return null;
  return (
    <>
      <BlockTitle>{block.title}</BlockTitle>
      <Reveal as="ul" className="max-w-4xl border-t border-linea">
        {documents.map((document) => (
          <li key={document.id} className="border-b border-linea">
            <a href={document.url} target="_blank" rel="noopener noreferrer" className="group flex items-center justify-between gap-4 py-4">
              <span><span className="link-draw">{document.title}</span><span className="sr-only"> (se abre en otra pestaña)</span></span>
              <Icon name="download" className="size-5 text-(--c) transition-transform duration-300 ease-suave group-hover:translate-y-0.5" />
            </a>
          </li>
        ))}
      </Reveal>
    </>
  );
}

export async function PlansBlock({ block }: BlockProps<'plans'>) {
  return <><BlockTitle>{block.title}</BlockTitle><PlansComparator plans={await siteApi.plans()} /></>;
}

export async function AuthoritiesBlock({ block }: BlockProps<'authorities'>) {
  const authorities = await siteApi.authorities();
  return (
    <>
      <BlockTitle>{block.title}</BlockTitle>
      <Reveal as="ul">
        {authorities.map((person) => (
          <li key={person.id} className="grid gap-1 border-b border-linea py-6 md:grid-cols-[1.4fr_1fr] md:items-baseline md:gap-8"><span className="title-md">{person.name}</span><span className="text-gris">{person.position}</span></li>
        ))}
      </Reveal>
    </>
  );
}

export async function NewsListBlock({ block }: BlockProps<'newsList'>) {
  if (block.mode === 'archive') {
    const [initial, years] = await Promise.all([siteApi.news(12), siteApi.newsYears()]);
    return <><BlockTitle>{block.title}</BlockTitle><NewsArchive initial={initial} years={years} /></>;
  }
  const { items } = await siteApi.news(11);
  return (
    <>
      <BlockTitle>{block.title}</BlockTitle>
      <NewsFront items={items.slice(0, 5)} heading="h2" />
      <Reveal className="mt-14 grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">{items.slice(5).map((news) => <NewsCard key={news.id} news={news} />)}</Reveal>
      <TextLink href="/noticias/archivo" className="mt-10">Ver el archivo completo</TextLink>
    </>
  );
}

export const GalleryBlock = ({ block }: BlockProps<'gallery'>) => (
  <>
    <BlockTitle>{block.title}</BlockTitle>
    <Reveal as="ul" className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 lg:gap-6">
      {block.images.map((image) => (
        <li key={image.src}>
          <a href={image.src} target="_blank" rel="noopener noreferrer" className="block overflow-hidden rounded-[2px] bg-niebla">
            <Image src={image.src} alt={image.alt} width={500} height={500} sizes="(min-width: 64rem) 18rem, 45vw" className="aspect-square w-full object-cover transition-transform duration-1000 ease-suave hover:scale-[1.025]" />
            <span className="sr-only">Ver en grande (se abre en otra pestaña)</span>
          </a>
        </li>
      ))}
    </Reveal>
  </>
);

/** Falta información de ASUNT: se deriva al área correcta sin inventar nada. */
export const PendingBlock = ({ block, tone }: BlockProps<'pending'>) =>
  block.channelGroup ? <ChannelsBlock block={{ type: 'channels', title: 'Consultá directamente con el área', group: block.channelGroup }} tone={tone} /> : null;
