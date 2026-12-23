import { OpeningHours } from '@asunt/contracts';
import { describe, expect, it } from 'vitest';

// Tucumán es UTC-3 todo el año. El 21/12/2026 es lunes.
const at = (day: number, time: string) => new Date(`2026-12-${day}T${time}:00-03:00`);
const hours = OpeningHours.from(OpeningHours.weekdays('07:30', '14:30'));

describe('OpeningHours', () => {
  it('abre en el minuto de inicio y cierra en el de fin', () => {
    expect(hours.isOpenAt(at(21, '07:29'))).toBe(false);
    expect(hours.isOpenAt(at(21, '07:30'))).toBe(true);
    expect(hours.isOpenAt(at(21, '14:29'))).toBe(true);
    expect(hours.isOpenAt(at(21, '14:30'))).toBe(false);
  });

  it('usa la hora de Tucumán aunque en UTC ya sea otro día', () => {
    const night = OpeningHours.from({ 1: [{ from: '21:00', to: '23:00' }] });
    expect(night.isOpenAt(new Date('2026-12-22T01:00:00Z'))).toBe(true);
  });

  it('informa cuándo abre', () => {
    expect(hours.statusAt(at(21, '10:00'))).toEqual({ open: true, state: 'open', label: 'Abierto hasta las 14:30' });
    expect(hours.statusAt(at(21, '13:45'))).toEqual({ open: true, state: 'soon', label: 'Cierra pronto, a las 14:30' });
    expect(hours.statusAt(at(21, '20:00')).state).toBe('closed');
    expect(hours.statusAt(at(21, '06:00')).label).toBe('Abre hoy a las 07:30');
    expect(hours.statusAt(at(21, '20:00')).label).toBe('Abre mañana a las 07:30');
    expect(hours.statusAt(at(25, '20:00')).label).toBe('Abre el lunes a las 07:30');
    expect(OpeningHours.from({}).statusAt(at(21, '10:00')).label).toBe('Consultá el horario');
  });

  it('si solo abre un día y ya cerró, apunta a la semana siguiente', () => {
    expect(OpeningHours.from({ 1: [{ from: '08:00', to: '10:00' }] }).statusAt(at(21, '12:00')).label).toBe('Abre el lunes a las 08:00');
  });

  it('agrupa días iguales', () => {
    expect(hours.toLines()).toEqual(['Lunes a viernes de 07:30 a 14:30']);
    expect(OpeningHours.from({ 1: [{ from: '08:00', to: '10:00' }], 2: [{ from: '08:00', to: '10:00' }], 4: [{ from: '09:00', to: '11:00' }] }).toLines()).toEqual(['Lunes y martes de 08:00 a 10:00', 'Jueves de 09:00 a 11:00']);
  });

  it('rechaza horarios inválidos', () => {
    expect(OpeningHours.validate({ 1: [{ from: '10:00', to: '09:00' }] })).toHaveLength(1);
    expect(OpeningHours.validate({ 9: [] })).toHaveLength(1);
    expect(OpeningHours.validate({ 1: [{ from: '7:30', to: '09:00' }] })).toHaveLength(1);
    expect(OpeningHours.validate([])).toHaveLength(1);
    expect(OpeningHours.validate({ 1: [{ from: '07:30', to: '09:00' }] })).toEqual([]);
  });
});
