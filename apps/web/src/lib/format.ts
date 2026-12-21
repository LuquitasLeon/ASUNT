import { ChannelType, type ChannelModel } from '@asunt/contracts';

const TIME_ZONE = 'America/Argentina/Tucuman';

export const formatDate = (iso: string) => new Intl.DateTimeFormat('es-AR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: TIME_ZONE }).format(new Date(iso));

const digits = (value: string) => value.replace(/\D/g, '');

export const whatsappHref = (value: string) => `https://wa.me/549${digits(value)}`;
export const phoneHref = (value: string) => {
  const number = digits(value);
  return `tel:${number.startsWith('0') ? number : `0${number}`}`;
};

export function channelHref({ type, value }: Pick<ChannelModel, 'type' | 'value'>): string {
  switch (type) {
    case ChannelType.WhatsApp: return whatsappHref(value);
    case ChannelType.Phone: return phoneHref(value);
    case ChannelType.Email: return `mailto:${value}`;
    default: return value;
  }
}

export const isExternal = (href: string) => /^https?:/i.test(href);
export const cx = (...names: (string | false | null | undefined)[]) => names.filter(Boolean).join(' ');
