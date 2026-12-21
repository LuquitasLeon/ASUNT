import { ButtonLink } from '@/components/ui/button';

export default function NotFound() {
  return (
    <div className="sec wrap min-h-[74svh] pt-[clamp(8rem,20vh,14rem)] pb-24">
      <p className="lead">Error 404</p>
      <h1 className="title-xl mt-3">No encontramos esta página</h1>
      <p className="lead mt-5 max-w-xl">Es posible que haya cambiado de dirección. Usá el buscador de arriba o volvé al inicio.</p>
      <ButtonLink href="/" className="mt-7">Ir al inicio</ButtonLink>
    </div>
  );
}
