import type { Paginated } from '@asunt/contracts';
import { smallButton } from './styles';

export function ErrorList({ errors }: { errors: string[] }) {
  return <div role="alert">{errors.length > 0 && <ul className="mb-5 rounded-[3px] bg-[#fde7e4] p-4 font-semibold text-alerta">{errors.map((error) => <li key={error}>{error}</li>)}</ul>}</div>;
}

export function Pager({ data, onChange }: { data: Paginated<unknown>; onChange: (page: number) => void }) {
  const pages = Math.ceil(data.total / data.pageSize);
  if (pages < 2) return null;
  return (
    <nav aria-label="Paginación" className="mt-5 flex items-center gap-4">
      <button type="button" className={smallButton} disabled={data.page <= 1} onClick={() => onChange(data.page - 1)}>Anterior</button>
      <span>Página {data.page} de {pages}</span>
      <button type="button" className={smallButton} disabled={data.page >= pages} onClick={() => onChange(data.page + 1)}>Siguiente</button>
    </nav>
  );
}
