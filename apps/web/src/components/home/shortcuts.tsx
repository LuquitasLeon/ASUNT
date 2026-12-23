import { SearchTrigger } from '../site/search-trigger';
import { QuickAccess } from './quick-access';

/** Debajo de la portada: buscar o entrar directo al trámite. Los teléfonos de urgencia están siempre en la cabecera y en la barra del celular. */
export function Shortcuts({ appUrl }: { appUrl: string }) {
  return (
    <section aria-labelledby="que-necesitas" className="relative z-10 -mt-5 rounded-t-[1.6rem] bg-white pt-[clamp(1.1rem,2vw,1.7rem)] pb-[clamp(2rem,3.4vw,2.8rem)]">
      <div className="wrap">
        <div className="mb-3.5 flex flex-wrap items-center gap-x-10 gap-y-3">
          <h2 id="que-necesitas" className="title-lg">¿Qué necesitás hoy?</h2>
          <SearchTrigger className="grow border-2 border-linea transition-colors hover:border-petroleo lg:max-w-xl" />
        </div>
        <QuickAccess appUrl={appUrl} />
      </div>
    </section>
  );
}
