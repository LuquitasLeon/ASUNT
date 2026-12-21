import { ChannelType, type ChannelModel } from '@asunt/contracts';
import { channelHref } from '@/lib/format';
import { SplitTitle } from '../motion/split-title';
import { SearchTrigger } from '../site/search-trigger';
import { Icon } from '../ui/icons';
import { Swell } from '../ui/swell';
import { QuickAccess } from './quick-access';

/** Primera pantalla: buscar, llamar o entrar directo al trámite, sin tener que bajar. */
export function Hero({ appUrl, channels }: { appUrl: string; channels: ChannelModel[] }) {
  const emergency = channels.find((c) => c.group === 'emergencias');
  const office = channels.find((c) => c.group === 'general' && c.type === ChannelType.Phone);
  return (
    <section>
      <div className="on-dark relative overflow-hidden bg-azul pt-[4.4rem] text-white">
        <Swell />
        <div className="wrap relative grid items-end gap-x-14 gap-y-6 pt-6 pb-[4.6rem] sm:pt-9 sm:pb-[6rem] lg:grid-cols-[1.75fr_1fr]">
          <div>
            <p className="text-lg max-sm:hidden">La obra social de la comunidad universitaria de Tucumán</p>
            <SplitTitle className="mt-1 text-[clamp(2.1rem,4.6vw,3.7rem)]">¿Qué necesitás hoy?</SplitTitle>
            <SearchTrigger />
          </div>
          <ul className="hidden border-t border-white/35 lg:block">
            {emergency && <li className="border-b border-white/35"><a href={channelHref(emergency)} className="group flex min-h-16 items-center justify-between gap-4 py-2"><span className="flex items-center gap-3"><span className="grid size-9 place-items-center rounded-[3px] bg-alerta"><Icon name="phone" className="size-5" /></span>Ambulancia</span><span className="font-display text-2xl tabular-nums"><span className="link-draw">{emergency.value}</span></span></a></li>}
            {office && <li className="border-b border-white/35"><a href={channelHref(office)} className="group flex min-h-16 items-center justify-between gap-4 py-2"><span className="flex items-center gap-3"><span className="grid size-9 place-items-center rounded-[3px] bg-white/15"><Icon name="phone" className="size-5" /></span>Casa Central</span><span className="font-display text-2xl tabular-nums"><span className="link-draw">{office.value}</span></span></a></li>}
          </ul>
        </div>
      </div>
      <div className="wrap relative -mt-[3.2rem] sm:-mt-[3.8rem]"><QuickAccess appUrl={appUrl} /></div>
    </section>
  );
}
