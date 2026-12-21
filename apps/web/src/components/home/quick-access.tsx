import { cx, isExternal } from '@/lib/format';
import { Icon, type IconName } from '../ui/icons';
import { SmartLink } from '../ui/smart-link';

interface Access { title: string; hint: string; href: string; icon: IconName; color: string }

/** Los trámites más buscados, visibles sin bajar. Botones grandes, con ícono y texto. */
export function QuickAccess({ appUrl }: { appUrl: string }) {
  const items: Access[] = [
    { title: 'Autorizar una orden', hint: 'Consultas y medicamentos', href: '/afiliados/autorizaciones', icon: 'order', color: 'bg-sol text-tinta' },
    { title: 'Médicos y horarios', hint: 'En los tres centros', href: '/prestaciones/centros-medicos', icon: 'stethoscope', color: 'bg-petroleo text-white' },
    { title: 'Farmacias', hint: 'Direcciones y horarios', href: '/prestaciones/farmacias', icon: 'pill', color: 'bg-verde text-white' },
    { title: 'Laboratorio', hint: 'Horarios e indicaciones', href: '/prestaciones/laboratorio', icon: 'tube', color: 'bg-borravino text-white' },
    { title: 'Credencial y app', hint: 'Se abre la app de ASUNT', href: appUrl, icon: 'card', color: 'bg-azul text-white' },
    { title: 'Videollamada médica', hint: 'Telemedicina, las 24 horas', href: '/afiliados/telemedicina', icon: 'video', color: 'bg-terracota text-white' },
    { title: 'Planes', hint: 'Compará la cobertura', href: '/prestaciones/planes', icon: 'shield', color: 'bg-petroleo text-white' },
    { title: 'Afiliarme', hint: 'Requisitos y formularios', href: '/afiliados/afiliaciones', icon: 'join', color: 'bg-verde text-white' },
  ];
  return (
    <nav aria-label="Accesos directos">
      <ul className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4">
        {items.map((item, i) => (
          <li key={item.title} className="tile-in" style={{ '--i': i } as React.CSSProperties}>
            <SmartLink href={item.href} className={cx('group relative flex h-full min-h-[5.5rem] flex-col justify-between gap-1.5 overflow-hidden rounded-md p-3 sm:gap-3 sm:min-h-[7.6rem] sm:p-5', item.color)}>
              <span className="tile-shine" aria-hidden="true" />
              <span className="relative flex items-start justify-between">
                <Icon name={item.icon} className="size-8 sm:size-9" strokeWidth={1.7} />
                <Icon name={isExternal(item.href) ? 'external' : 'arrow'} className="size-5 transition-transform duration-300 ease-suave group-hover:translate-x-1" />
              </span>
              <span className="relative"><span className="block text-[1.12rem] leading-tight font-semibold sm:text-[1.3rem]">{item.title}</span><span className="mt-0.5 hidden sm:block">{item.hint}</span></span>
            </SmartLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
