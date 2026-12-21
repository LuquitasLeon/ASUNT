import type { ReactNode } from 'react';
import { MotionProvider } from '@/components/motion/motion-provider';
import { RouteTransition } from '@/components/motion/route-transition';
import { Footer } from '@/components/site/footer';
import { Header } from '@/components/site/header';
import { siteApi } from '@/lib/api';

export default async function SiteLayout({ children }: { children: ReactNode }) {
  const [navigation, settings, channels] = await Promise.all([siteApi.navigation(), siteApi.settings(), siteApi.channels()]);
  return (
    <MotionProvider>
      <a href="#contenido" className="fixed top-2 left-2 z-[70] -translate-y-24 rounded-[3px] bg-tinta px-5 py-3 font-bold text-white focus:translate-y-0">Ir al contenido</a>
      <Header navigation={navigation} appUrl={settings.appWebUrl ?? '/afiliados/app'} />
      <main id="contenido" tabIndex={-1} className="outline-none">{children}</main>
      <Footer navigation={navigation} settings={settings} channels={channels} />
      <RouteTransition />
    </MotionProvider>
  );
}
