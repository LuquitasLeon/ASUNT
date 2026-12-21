import { OpeningHours, type PlaceModel } from '@asunt/contracts';
import { phoneHref, whatsappHref } from '@/lib/format';
import { Icon } from '../ui/icons';
import { LiveStatus } from '../ui/live-status';

const link = 'group inline-flex min-h-10 items-center gap-2 text-enlace';

export function PlaceContacts({ place }: { place: PlaceModel }) {
  return (
    <ul className="flex flex-wrap gap-x-6">
      {place.whatsapp && <li><a className={link} href={whatsappHref(place.whatsapp)} target="_blank" rel="noopener noreferrer"><Icon name="whatsapp" className="size-5" /><span className="link-draw">{place.whatsapp}</span><span className="sr-only"> por WhatsApp (se abre en otra pestaña)</span></a></li>}
      {place.phone && <li><a className={link} href={phoneHref(place.phone)}><Icon name="phone" className="size-5" /><span className="link-draw">{place.phone}</span></a></li>}
      {place.mapUrl && <li><a className={link} href={place.mapUrl} target="_blank" rel="noopener noreferrer"><Icon name="pin" className="size-5" /><span className="link-draw">Cómo llegar</span><span className="sr-only"> a {place.title} (se abre en otra pestaña)</span></a></li>}
    </ul>
  );
}

export function PlaceCard({ place }: { place: PlaceModel }) {
  return (
    <article className="flex flex-col gap-2 rounded-md bg-(--t) p-5">
      <h3 className="title-md">{place.title}</h3>
      <p className="text-gris">{place.address}</p>
      <LiveStatus hours={place.hours} />
      <p>{OpeningHours.from(place.hours).toLines().join('. ')}</p>
      {place.summary && <p className="text-gris">{place.summary}</p>}
      <div className="mt-auto pt-1"><PlaceContacts place={place} /></div>
    </article>
  );
}
