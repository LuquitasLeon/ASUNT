'use client';

import type { Paginated, ResourceDef } from '@asunt/contracts';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { adminClient, errorMessages } from '@/lib/admin-client';
import { cx, formatDate } from '@/lib/format';
import { buttonClass } from '../ui/button';
import { ErrorList, Pager } from './feedback';
import { inputClass } from './styles';

type Row = Record<string, unknown> & { id: string };

function Cell({ resource, name, value }: { resource: ResourceDef; name: string; value: unknown }) {
  const field = resource.fields.find((f) => f.name === name);
  if (name === 'status') return <span className={cx('rounded-[3px] px-3 py-1 font-semibold', value === 'published' ? 'bg-[#d3f0e1]' : 'bg-[#fff0cf]')}>{field?.options?.find((o) => o.value === value)?.label}</span>;
  if (field?.type === 'datetime') return <>{formatDate(String(value))}</>;
  if (field?.type === 'select') return <>{field.options?.find((o) => o.value === value)?.label}</>;
  return <span className="line-clamp-2 [overflow-wrap:anywhere]">{String(value ?? '')}</span>;
}

/** Listado de cualquier recurso: las columnas salen de su definición. */
export function ResourceList({ resource }: { resource: ResourceDef }) {
  const [page, setPage] = useState(1);
  const [query, setQuery] = useState('');
  const [data, setData] = useState<Paginated<Row> | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  useEffect(() => {
    let current = true;
    const timer = setTimeout(() => adminClient.list<Row>(resource.name, { page, q: query }).then((d) => { if (current) { setData(d); setErrors([]); } }, (e) => current && setErrors(errorMessages(e))), query ? 200 : 0);
    return () => { current = false; clearTimeout(timer); };
  }, [resource.name, page, query]);
  return (
    <>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4"><div><h1 className="title-lg">{resource.label}</h1><p className="mt-1">{resource.description}</p></div><Link href={`/admin/${resource.name}/nuevo`} className={buttonClass()}>Agregar {resource.singular}</Link></div>
      <label className="mb-4 block max-w-md font-semibold">Buscar<input type="search" value={query} onChange={(e) => { setQuery(e.target.value); setPage(1); }} className={inputClass} /></label>
      <ErrorList errors={errors} />
      {!data && errors.length === 0 && <p role="status">Cargando…</p>}
      {data?.total === 0 && <p className="rounded-[3px] bg-white p-8">{query ? `No hay resultados para “${query}”.` : 'Todavía no hay nada cargado. Usá el botón Agregar.'}</p>}
      {!!data?.items.length && (
        <div className="overflow-x-auto rounded-[3px] bg-white">
          <table className="w-full text-left">
            <thead><tr className="border-b-2 border-linea">{resource.columns.map((c) => <th key={c.name} scope="col" className="px-5 py-3">{c.label}</th>)}</tr></thead>
            <tbody>{data.items.map((row) => <tr key={row.id} className="relative border-b border-linea last:border-0 hover:bg-niebla">{resource.columns.map((c, i) => <td key={c.name} className="px-5 py-3.5">{i === 0 ? <Link href={`/admin/${resource.name}/${row.id}`} className="font-semibold text-enlace after:absolute after:inset-0"><Cell resource={resource} name={c.name} value={row[c.name]} /></Link> : <Cell resource={resource} name={c.name} value={row[c.name]} />}</td>)}</tr>)}</tbody>
          </table>
        </div>
      )}
      {data && <Pager data={data} onChange={setPage} />}
    </>
  );
}
