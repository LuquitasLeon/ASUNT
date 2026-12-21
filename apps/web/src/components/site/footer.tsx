import type { ChannelModel, NavNode, SiteSettings } from '@asunt/contracts';
import Link from 'next/link';
import { channelHref } from '@/lib/format';
import { MotionToggle } from '../motion/motion-toggle';
import { Logo } from '../ui/logo';
import { SmartLink } from '../ui/smart-link';

export function Footer({ navigation, settings, channels }: { navigation: NavNode[]; settings: SiteSettings; channels: ChannelModel[] }) {
  const general = channels.filter((channel) => channel.group === 'general');
  const social = [['Facebook', settings.facebookUrl], ['Instagram', settings.instagramUrl], ['YouTube', settings.youtubeUrl]].filter((item): item is [string, string] => !!item[1]);
  return (
    <footer className="on-dark bg-tinta text-white max-md:pb-[4.2rem]">
      <div className="wrap grid gap-12 pt-14 pb-12 lg:grid-cols-[1fr_2fr] lg:pt-20">
        <div className="space-y-5">
          <Logo inverted />
          <p className="title-sm max-w-[17rem]">Acción Social de la Universidad Nacional de Tucumán</p>
          <address className="not-italic">
            <p>{settings.address}</p>
            {general.map((channel) => <p key={channel.id}><a href={channelHref(channel)} className="inline-flex min-h-10 items-center underline underline-offset-4 hover:decoration-2">{channel.value}</a></p>)}
          </address>
          {social.length > 0 && <ul className="flex gap-5">{social.map(([name, url]) => <li key={name}><SmartLink href={url} className="inline-flex min-h-11 items-center underline underline-offset-4 hover:decoration-2">{name}</SmartLink></li>)}</ul>}
        </div>
        <nav aria-label="Pie de página" className="grid grid-cols-2 gap-x-8 gap-y-2 md:grid-cols-3 md:gap-y-10">
          {navigation.map((node) => (
            <div key={node.path} className="border-t border-white/35 pt-2">
              <Link href={node.path} className="group title-sm inline-flex min-h-11 items-center"><span className="link-draw">{node.title}</span></Link>
              <ul className="mt-1 hidden md:block">{node.children.map((child) => <li key={child.path}><Link href={child.path} className="group inline-flex min-h-9 items-center text-[0.97rem]"><span className="link-draw">{child.title}</span></Link></li>)}</ul>
            </div>
          ))}
        </nav>
      </div>
      <div className="wrap"><div className="flex flex-wrap items-center justify-between gap-5 border-t border-white/35 py-6"><p>{settings.motto}</p><MotionToggle /></div></div>
    </footer>
  );
}
