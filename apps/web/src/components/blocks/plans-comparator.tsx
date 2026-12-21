'use client';

import type { PlanModel } from '@asunt/contracts';
import { useState } from 'react';
import { cx } from '@/lib/format';
import { ButtonLink } from '../ui/button';

export function PlansComparator({ plans }: { plans: PlanModel[] }) {
  const [selected, setSelected] = useState(0);
  const names = [...new Set(plans.flatMap((plan) => plan.features.map((f) => f.name)))];
  const plan = plans[selected];
  if (!plan) return null;
  return (
    <>
      <fieldset className="grid gap-3 md:hidden">
        <legend className="mb-3 text-gris">Elegí un plan para ver su cobertura</legend>
        {plans.map((option, i) => (
          <label key={option.id} className={cx('flex flex-col gap-0.5 rounded-[3px] border p-4 transition-colors duration-300 has-focus-visible:outline-3 has-focus-visible:outline-celeste', i === selected ? 'border-(--c) bg-(--c) text-white' : 'border-linea')}>
            <input type="radio" name="plan" checked={i === selected} onChange={() => setSelected(i)} className="sr-only" />
            <span className="title-sm">{option.title}</span>
            <span>{option.audience}</span>
          </label>
        ))}
      </fieldset>

      {/* En el celular se ve un plan por vez; en pantallas grandes, la tabla completa. */}
      <div className="mt-8 md:hidden">
        <p>{plan.summary}</p>
        <dl className="mt-4 border-t border-tinta">
          {plan.features.map((feature) => <div key={feature.name} className="border-b border-linea py-3"><dt className="text-gris">{feature.name}</dt><dd className="title-sm">{feature.value}</dd></div>)}
        </dl>
        <ButtonLink href={plan.href} className="mt-6">Conocer {plan.title}</ButtonLink>
      </div>
      <table className="hidden w-full table-fixed border-collapse text-left md:table">
        <caption className="sr-only">Comparación de coberturas por plan</caption>
        <thead>
          <tr className="border-b-2 border-(--c)">
            <td className="w-[19%]" />
            {plans.map((p, i) => <th key={p.id} scope="col" onPointerEnter={() => setSelected(i)} className={cx('p-5 align-top font-normal transition-colors duration-300', i === selected && 'bg-(--t)')}><span className="title-md block">{p.title}</span><span className="mt-1 block text-gris">{p.audience}</span></th>)}
          </tr>
        </thead>
        <tbody>
          {names.map((name) => (
            <tr key={name} className="border-b border-linea">
              <th scope="row" className="py-4 pr-5 align-top font-normal text-gris">{name}</th>
              {plans.map((p, i) => <td key={p.id} onPointerEnter={() => setSelected(i)} className={cx('px-5 py-4 align-top transition-colors duration-300', i === selected && 'bg-(--t)')}>{p.features.find((f) => f.name === name)?.value ?? 'A consultar'}</td>)}
            </tr>
          ))}
        </tbody>
        <tfoot><tr><td />{plans.map((p, i) => <td key={p.id} onPointerEnter={() => setSelected(i)} className={cx('p-5 align-top transition-colors duration-300', i === selected && 'bg-(--t)')}><ButtonLink href={p.href} variant={i === selected ? 'primary' : 'outline'} className="whitespace-nowrap max-lg:px-3">Ver plan<span className="sr-only">: {p.title}</span></ButtonLink></td>)}</tr></tfoot>
      </table>
    </>
  );
}
