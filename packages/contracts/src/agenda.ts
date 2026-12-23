import { type IsoDay, OpeningHours, type TimeRange, type WeeklyHours } from './opening-hours.js';

export interface AgendaEntry {
  specialty: string;
  /** Horarios unidos de todos los profesionales de la especialidad. */
  ranges: TimeRange[];
  professionals: number;
}
export interface Agenda {
  day: IsoDay;
  /** Días que faltan desde la fecha consultada: 0 es hoy. */
  offset: number;
  entries: AgendaEntry[];
}

/** Especialidades que atienden hoy o, si ya no queda atención, el próximo día que la haya. */
export function nextAgenda(people: { specialty: string; hours: WeeklyHours }[], date: Date): Agenda | null {
  const { day: today, time } = OpeningHours.localParts(date);
  for (let offset = 0; offset <= 7; offset++) {
    const day = (((today - 1 + offset) % 7) + 1) as IsoDay;
    const entries = entriesOn(people, day);
    const pending = offset > 0 || entries.some((entry) => entry.ranges.some((range) => range.to > time));
    if (entries.length && pending) return { day, offset, entries: offset > 0 ? entries : sortByNow(entries, time) };
  }
  return null;
}

/** Especialidades de un día de la semana, ordenadas por hora de inicio. */
export function agendaOn(people: { specialty: string; hours: WeeklyHours }[], day: IsoDay): AgendaEntry[] {
  return entriesOn(people, day);
}

function entriesOn(people: { specialty: string; hours: WeeklyHours }[], day: IsoDay): AgendaEntry[] {
  const found = new Map<string, { ranges: TimeRange[]; professionals: number }>();
  for (const { specialty, hours } of people) {
    const ranges = OpeningHours.from(hours).rangesOn(day);
    if (!ranges.length) continue;
    for (const name of specialty.split(' y ')) {
      const entry = found.get(name) ?? { ranges: [], professionals: 0 };
      found.set(name, { ranges: [...entry.ranges, ...ranges], professionals: entry.professionals + 1 });
    }
  }
  return [...found]
    .map(([specialty, entry]) => ({ specialty, professionals: entry.professionals, ranges: merge(entry.ranges) }))
    .sort((a, b) => a.ranges[0]!.from.localeCompare(b.ranges[0]!.from) || a.specialty.localeCompare(b.specialty, 'es'));
}

function merge(ranges: TimeRange[]): TimeRange[] {
  const merged: TimeRange[] = [];
  for (const range of [...ranges].sort((a, b) => a.from.localeCompare(b.from))) {
    const last = merged.at(-1);
    if (last && range.from <= last.to) last.to = range.to > last.to ? range.to : last.to;
    else merged.push({ ...range });
  }
  return merged;
}

/** Primero lo que está atendiendo, después lo que empieza más tarde y al final lo que ya terminó. */
function sortByNow(entries: AgendaEntry[], time: string): AgendaEntry[] {
  const rank = ({ ranges }: AgendaEntry) => (ranges.some((r) => time >= r.from && time < r.to) ? 0 : ranges.some((r) => r.from > time) ? 1 : 2);
  return [...entries].sort((a, b) => rank(a) - rank(b));
}
