/** Día ISO: 1 = lunes … 7 = domingo. */
export type IsoDay = 1 | 2 | 3 | 4 | 5 | 6 | 7;
export interface TimeRange {
  from: string;
  to: string;
}
export type WeeklyHours = Partial<Record<IsoDay, TimeRange[]>>;

export const DAY_NAMES: Record<IsoDay, string> = {
  1: 'Lunes',
  2: 'Martes',
  3: 'Miércoles',
  4: 'Jueves',
  5: 'Viernes',
  6: 'Sábado',
  7: 'Domingo',
};

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;
const DAYS: IsoDay[] = [1, 2, 3, 4, 5, 6, 7];
const WEEKDAYS: Record<string, IsoDay> = { Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6, Sun: 7 };

/**
 * Objeto de valor inmutable con el horario semanal de un lugar o profesional.
 * Siempre evalúa en la hora de Tucumán, sin importar dónde esté el visitante.
 */
/** Abierto, por cerrar (falta una hora o menos) o cerrado. */
export interface OpeningStatus {
  open: boolean;
  state: 'open' | 'soon' | 'closed';
  label: string;
}
const SOON = 60;
const minutesOf = (time: string) => { const [h = 0, m = 0] = time.split(':').map(Number); return h * 60 + m; };

export class OpeningHours {
  static readonly TIME_ZONE = 'America/Argentina/Tucuman';

  private constructor(private readonly weekly: WeeklyHours) {}

  static from(weekly: WeeklyHours | null | undefined): OpeningHours {
    return new OpeningHours(weekly ?? {});
  }

  static weekdays(from: string, to: string): WeeklyHours {
    return Object.fromEntries([1, 2, 3, 4, 5].map((day) => [day, [{ from, to }]])) as WeeklyHours;
  }

  /** Devuelve la lista de errores; vacía si el horario es válido. */
  static validate(value: unknown): string[] {
    if (typeof value !== 'object' || value === null || Array.isArray(value)) return ['El horario no es válido'];
    const errors: string[] = [];
    for (const [key, ranges] of Object.entries(value)) {
      const day = Number(key) as IsoDay;
      if (!DAYS.includes(day) || !Array.isArray(ranges)) {
        errors.push(`Día inválido: ${key}`);
        continue;
      }
      for (const range of ranges as Partial<TimeRange>[]) {
        const ok = TIME.test(range?.from ?? '') && TIME.test(range?.to ?? '') && range.from! < range.to!;
        if (!ok) errors.push(`${DAY_NAMES[day]}: revisá el horario de inicio y de fin`);
      }
    }
    return errors;
  }

  get isEmpty(): boolean {
    return DAYS.every((day) => this.rangesOn(day).length === 0);
  }

  rangesOn(day: IsoDay): TimeRange[] {
    return this.weekly[day] ?? [];
  }

  isOpenAt(date: Date): boolean {
    const { day, time } = OpeningHours.localParts(date);
    return this.rangesOn(day).some((range) => time >= range.from && time < range.to);
  }

  /** Texto corto para la persona: "Abierto hasta las 14:30", "Abre el lunes a las 08:00". */
  statusAt(date: Date): OpeningStatus {
    const { day, time } = OpeningHours.localParts(date);
    const current = this.rangesOn(day).find((range) => time >= range.from && time < range.to);
    if (current) {
      const left = minutesOf(current.to) - minutesOf(time);
      return left <= SOON ? { open: true, state: 'soon', label: `Cierra pronto, a las ${current.to}` } : { open: true, state: 'open', label: `Abierto hasta las ${current.to}` };
    }
    for (let offset = 0; offset <= 7; offset++) {
      const next = (((day - 1 + offset) % 7) + 1) as IsoDay;
      const range = this.rangesOn(next).find((r) => offset > 0 || r.from > time);
      if (!range) continue;
      const when = offset === 0 ? 'hoy' : offset === 1 ? 'mañana' : `el ${DAY_NAMES[next].toLowerCase()}`;
      return { open: false, state: 'closed', label: `Abre ${when} a las ${range.from}` };
    }
    return { open: false, state: 'closed', label: 'Consultá el horario' };
  }

  /** Agrupa días consecutivos iguales: "Lunes a viernes de 08:00 a 14:30". */
  toLines(): string[] {
    const groups: { start: IsoDay; end: IsoDay; text: string }[] = [];
    for (const day of DAYS) {
      const text = this.rangesOn(day).map((r) => `${r.from} a ${r.to}`).join(' y ');
      if (!text) continue;
      const last = groups.at(-1);
      if (last && last.text === text && last.end === day - 1) last.end = day;
      else groups.push({ start: day, end: day, text });
    }
    return groups.map(({ start, end, text }) => {
      const to = DAY_NAMES[end].toLowerCase();
      const days = start === end ? DAY_NAMES[start] : `${DAY_NAMES[start]}${end - start === 1 ? ' y ' : ' a '}${to}`;
      return `${days} de ${text}`;
    });
  }

  /** Día y hora en Tucumán. */
  static localParts(date: Date): { day: IsoDay; time: string } {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: OpeningHours.TIME_ZONE,
      weekday: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    }).formatToParts(date);
    const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '';
    return { day: WEEKDAYS[get('weekday')] ?? 1, time: `${get('hour')}:${get('minute')}` };
  }
}
