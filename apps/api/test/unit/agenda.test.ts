import { nextAgenda } from '@asunt/contracts';
import { describe, expect, it } from 'vitest';

const people = [
  { specialty: 'Cardiología', hours: { 1: [{ from: '08:00', to: '10:00' }] } },
  { specialty: 'Cardiología y Clínica Médica', hours: { 1: [{ from: '09:00', to: '12:00' }] } },
  { specialty: 'Pediatría', hours: { 1: [{ from: '14:00', to: '17:00' }], 5: [{ from: '08:00', to: '10:00' }] } },
];
// 2026-12-21 es lunes; Tucumán está en UTC-3.
const at = (day: number, time: string) => new Date(`2026-12-${day}T${time}:00-03:00`);

describe('nextAgenda', () => {
  it('en día hábil reúne las especialidades y une horarios superpuestos', () => {
    const agenda = nextAgenda(people, at(21, '09:30'))!;
    expect(agenda).toMatchObject({ day: 1, offset: 0 });
    expect(agenda.entries[0]).toEqual({ specialty: 'Cardiología', ranges: [{ from: '08:00', to: '12:00' }], professionals: 2 });
    expect(agenda.entries.map((e) => e.specialty)).toEqual(['Cardiología', 'Clínica Médica', 'Pediatría']);
  });

  it('pone al final lo que ya terminó', () => {
    expect(nextAgenda(people, at(21, '13:00'))!.entries[0]!.specialty).toBe('Pediatría');
  });

  it('cuando termina la atención pasa al próximo día con horarios', () => {
    expect(nextAgenda(people, at(21, '17:00'))).toMatchObject({ day: 5, offset: 4 });
  });

  it('en fin de semana muestra el lunes', () => {
    expect(nextAgenda(people, at(26, '10:00'))).toMatchObject({ day: 1, offset: 2 });
    expect(nextAgenda(people, at(27, '23:59'))).toMatchObject({ day: 1, offset: 1 });
  });

  it('sin horarios cargados no muestra nada', () => {
    expect(nextAgenda([{ specialty: 'X', hours: {} }], at(21, '09:00'))).toBeNull();
  });
});
