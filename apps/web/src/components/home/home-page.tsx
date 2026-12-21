import { PlaceKind } from '@asunt/contracts';
import Image from 'next/image';
import { siteApi } from '@/lib/api';
import { Reveal } from '../motion/reveal';
import { NewsCard } from '../news/news-card';
import { ButtonLink, TextLink } from '../ui/button';
import { Hero } from './hero';
import { OpenNow } from './open-now';
import { SiteMap } from './site-map';
import { TodaySpecialists } from './today-specialists';

export async function HomePage() {
  const [navigation, settings, places, news, benefits, channels] = await Promise.all([siteApi.navigation(), siteApi.settings(), siteApi.places(), siteApi.news(3), siteApi.page('/beneficios'), siteApi.channels()]);
  const flyers = (benefits?.blocks ?? []).flatMap((block) => (block.type === 'gallery' ? block.images : []));
  const data = { '@context': 'https://schema.org', '@type': 'Organization', name: 'ASUNT', legalName: 'Acción Social de la Universidad Nacional de Tucumán', url: process.env.SITE_URL, address: settings.address, telephone: '+54 381 484-1300' };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />
      <Hero appUrl={settings.appWebUrl ?? '/afiliados/app'} channels={channels} />
      <SiteMap navigation={navigation} />
      <div className="sec sec-prestaciones bg-(--t)">
        <div className="wrap grid gap-x-14 gap-y-10 py-[clamp(2rem,3.4vw,2.8rem)] lg:grid-cols-[1.35fr_1fr]">
          <TodaySpecialists centers={places.filter((place) => place.kind === PlaceKind.MedicalCenter)} />
          <OpenNow places={places.filter((place) => place.kind !== PlaceKind.Office)} />
        </div>
      </div>
      <section className="sec sec-noticias wrap py-[clamp(2rem,3.4vw,2.8rem)]">
        <div className="mb-5 flex flex-wrap items-baseline justify-between gap-x-8"><h2 className="title-lg">Noticias</h2><TextLink href="/noticias">Todas las noticias</TextLink></div>
        <Reveal className="grid gap-x-8 gap-y-6 md:grid-cols-3 [&_[data-cover]]:aspect-[16/9] max-md:[&>:nth-child(n+3)_[data-cover]]:hidden">{news.items.map((item) => <NewsCard key={item.id} news={item} heading="h3" />)}</Reveal>
      </section>
      {flyers.length > 0 && (
        <section className="bg-sol">
          <div className="wrap flex items-center justify-between gap-x-12 py-6">
            <div className="max-w-lg"><h2 className="title-lg">Beneficios para afiliados</h2><p className="mt-2 mb-5 text-lg">Descuentos en comercios de Tucumán con el DNI y la credencial digital.</p><ButtonLink href="/beneficios">Ver los beneficios</ButtonLink></div>
            {/* Muestra decorativa: el listado accesible está en la página de beneficios. */}
            <div className="hidden shrink-0 gap-3 lg:flex">{flyers.slice(0, 3).map((image) => <Image key={image.src} src={image.src} alt="" width={260} height={260} className="size-40 rounded-[3px] object-cover" />)}</div>
          </div>
        </section>
      )}
    </>
  );
}
