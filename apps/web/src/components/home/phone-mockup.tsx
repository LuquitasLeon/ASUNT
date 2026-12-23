import { Icon, type IconName } from '../ui/icons';

const BUTTONS: [IconName, string][] = [['card', 'Credencial'], ['order', 'Autorizar'], ['stethoscope', 'Cartilla'], ['video', 'Telemedicina']];

/** Código ficticio de la credencial: un patrón fijo, para que no cambie entre servidor y navegador. */
const PATTERN = Array.from({ length: 49 }, (_, i) => (i * 7 + (i % 5) * 3 + Math.floor(i / 7)) % 3 !== 0);

/** Teléfono dibujado en código con la app de ASUNT. Es decorativo: la información real está en el texto de la diapositiva. */
export function PhoneMockup() {
  return (
    <div aria-hidden="true" className="w-[9.6rem] rounded-[1.7rem] bg-tinta p-[0.4rem] shadow-[0_30px_60px_-18px_rgb(0_0_0/0.55)] sm:w-[12.5rem] sm:rounded-[2.1rem] sm:p-2">
      <div className="overflow-hidden rounded-[1.35rem] bg-[#f3f7fa] text-tinta sm:rounded-[1.65rem]">
        <div className="flex items-center justify-between px-4 pt-2 text-[0.6rem] font-semibold sm:text-[0.7rem]"><span>9:41</span><span className="h-3.5 w-14 rounded-full bg-tinta" /><span>100%</span></div>
        <div className="px-3 pt-2 pb-3 sm:px-3.5">
          <p className="text-[0.7rem] text-gris sm:text-[0.8rem]">Hola,</p>
          <p className="mb-2 font-display text-[1rem] leading-tight sm:text-[1.2rem]">Afiliada ASUNT</p>
          <div className="[perspective:700px]">
            <div className="card-flip relative aspect-[1.6] w-full">
              <div className="absolute inset-0 flex flex-col justify-between overflow-hidden rounded-lg bg-azul p-2 text-white [backface-visibility:hidden] sm:p-2.5">
                <svg viewBox="0 0 900 400" className="absolute inset-0 size-full fill-white opacity-10" preserveAspectRatio="none"><path d="M0 400C150 210 330 190 520 250s290 10 380-140v290z" /></svg>
                <span className="relative flex items-center gap-1.5 text-[0.55rem] font-semibold tracking-wide uppercase sm:text-[0.62rem]"><span className="size-3 rounded-full bg-sol" />Credencial digital</span>
                <span className="relative font-mono text-[0.7rem] tracking-[0.12em] sm:text-[0.85rem]">0000 1960 25</span>
              </div>
              <div className="absolute inset-0 flex items-center gap-2 rounded-lg bg-white p-2 [backface-visibility:hidden] [transform:rotateY(180deg)]">
                <span className="grid aspect-square h-full grid-cols-7 gap-px">{PATTERN.map((on, i) => <span key={i} className={on ? 'bg-tinta' : ''} />)}</span>
                <span className="text-[0.55rem] leading-tight font-semibold sm:text-[0.65rem]">Mostrá este código en la consulta</span>
              </div>
            </div>
          </div>
          <div className="mt-2.5 grid grid-cols-2 gap-1.5 sm:mt-3 sm:gap-2">
            {BUTTONS.map(([icon, label]) => (
              <span key={label} className="flex flex-col items-start gap-1 rounded-lg bg-white p-1.5 text-[0.6rem] leading-tight font-semibold shadow-sm sm:p-2 sm:text-[0.7rem]">
                <Icon name={icon} className="size-4 text-azul sm:size-5" strokeWidth={2} />{label}
              </span>
            ))}
          </div>
        </div>
        <div className="flex justify-around border-t border-linea bg-white py-1.5 text-gris">{(['home', 'search', 'card', 'menu'] as const).map((icon) => <Icon key={icon} name={icon} className="size-3.5 sm:size-4" />)}</div>
      </div>
    </div>
  );
}
