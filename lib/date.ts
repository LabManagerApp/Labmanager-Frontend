/*
 * Datas da interface em pt-BR, sem depender do fuso nem do idioma do navegador.
 * Uma data é trafegada como "AAAA-MM-DD" (DateKey): serializável entre
 * servidor e cliente e sem hora, então não muda de dia por causa de fuso.
 */

export type DateKey = string;

/** Dias da semana começando na segunda, como no calendário do sistema. */
export const WEEKDAYS_SHORT = [
  "Seg",
  "Ter",
  "Qua",
  "Qui",
  "Sex",
  "Sáb",
  "Dom",
] as const;

export const WEEKDAYS_LONG = [
  "segunda",
  "terça",
  "quarta",
  "quinta",
  "sexta",
  "sábado",
  "domingo",
] as const;

export const MONTHS_SHORT = [
  "jan",
  "fev",
  "mar",
  "abr",
  "mai",
  "jun",
  "jul",
  "ago",
  "set",
  "out",
  "nov",
  "dez",
] as const;

export const MONTHS_LONG = [
  "janeiro",
  "fevereiro",
  "março",
  "abril",
  "maio",
  "junho",
  "julho",
  "agosto",
  "setembro",
  "outubro",
  "novembro",
  "dezembro",
] as const;

const KEY_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

export function parseDateKey(key: DateKey): Date {
  const match = KEY_PATTERN.exec(key);
  if (!match) throw new Error(`Data inválida: "${key}". Use AAAA-MM-DD.`);
  return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
}

export function toDateKey(date: Date): DateKey {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** Soma dias a uma data (negativo para voltar). */
export function addDays(key: DateKey, days: number): DateKey {
  const date = parseDateKey(key);
  return toDateKey(
    new Date(date.getFullYear(), date.getMonth(), date.getDate() + days),
  );
}

/** 0 = segunda … 6 = domingo. */
export function weekdayIndex(key: DateKey): number {
  return (parseDateKey(key).getDay() + 6) % 7;
}

export function isWeekend(key: DateKey): boolean {
  return weekdayIndex(key) >= 5;
}

/** "Qui, 12 nov" */
export function formatShortDate(key: DateKey): string {
  const date = parseDateKey(key);
  const day = String(date.getDate()).padStart(2, "0");
  return `${WEEKDAYS_SHORT[weekdayIndex(key)]}, ${day} ${MONTHS_SHORT[date.getMonth()]}`;
}

/** "Qui, 5 nov": a data como o texto visível do botão do dia, sem zero à esquerda. */
export function formatDayLabel(key: DateKey): string {
  const date = parseDateKey(key);
  return `${WEEKDAYS_SHORT[weekdayIndex(key)]}, ${date.getDate()} ${MONTHS_SHORT[date.getMonth()]}`;
}

/** "Novembro de 2026". `month` vai de 1 a 12. */
export function formatMonthYear(year: number, month: number): string {
  const name = MONTHS_LONG[month - 1];
  return `${name.charAt(0).toUpperCase()}${name.slice(1)} de ${year}`;
}

/**
 * As 42 datas (6 semanas) que aparecem no calendário de um mês, começando
 * na segunda-feira da semana do dia 1. `month` vai de 1 a 12.
 */
export function buildMonthGrid(year: number, month: number): DateKey[] {
  const first = toDateKey(new Date(year, month - 1, 1));
  const start = addDays(first, -weekdayIndex(first));
  return Array.from({ length: 42 }, (_, i) => addDays(start, i));
}

/** Mês (1 a 12) de uma data. */
export function monthOf(key: DateKey): number {
  return parseDateKey(key).getMonth() + 1;
}

/** Dia do mês de uma data. */
export function dayOf(key: DateKey): number {
  return parseDateKey(key).getDate();
}

/** "13 nov" */
export function formatDayMonth(key: DateKey): string {
  const date = parseDateKey(key);
  return `${String(date.getDate()).padStart(2, "0")} ${MONTHS_SHORT[date.getMonth()]}`;
}

/** "sexta, 13 nov" */
export function formatWeekdayDate(key: DateKey): string {
  return `${WEEKDAYS_LONG[weekdayIndex(key)]}, ${formatDayMonth(key)}`;
}

/** Segunda-feira da semana de uma data. */
export function startOfWeek(key: DateKey): DateKey {
  return addDays(key, -weekdayIndex(key));
}

/** De segunda a sexta, a partir da segunda-feira informada. */
export function weekdays(monday: DateKey): DateKey[] {
  return Array.from({ length: 5 }, (_, i) => addDays(monday, i));
}

/** "9 a 13 de novembro" ou "30 de novembro a 4 de dezembro". */
export function formatWeekRange(monday: DateKey): string {
  const first = parseDateKey(monday);
  const last = parseDateKey(addDays(monday, 4));
  const sameMonth = first.getMonth() === last.getMonth();
  return sameMonth
    ? `${first.getDate()} a ${last.getDate()} de ${MONTHS_LONG[last.getMonth()]}`
    : `${first.getDate()} de ${MONTHS_LONG[first.getMonth()]} a ${last.getDate()} de ${MONTHS_LONG[last.getMonth()]}`;
}

/** Soma meses a um ano e mês (1 a 12), passando de ano quando precisa. */
export function addMonths(
  year: number,
  month: number,
  delta: number,
): { year: number; month: number } {
  const date = new Date(year, month - 1 + delta, 1);
  return { year: date.getFullYear(), month: date.getMonth() + 1 };
}

/** Quantas semanas a segunda-feira de `to` está depois da de `from` (negativo se antes). */
export function weeksBetween(from: DateKey, to: DateKey): number {
  const a = parseDateKey(startOfWeek(from)).getTime();
  const b = parseDateKey(startOfWeek(to)).getTime();
  return Math.round((b - a) / (7 * 24 * 3_600_000));
}

/**
 * Lista de datas para uma frase: "18 e 25 nov", "16, 23 e 30 nov" ou, quando
 * passa de mês, "30 nov, 7 e 14 dez".
 */
export function formatDateList(dates: DateKey[]): string {
  if (dates.length === 0) return "";
  const parsed = dates.map(parseDateKey);
  const sameMonth = parsed.every((d) => d.getMonth() === parsed[0].getMonth());
  const parts = parsed.map(
    (d) => `${d.getDate()}${sameMonth ? "" : ` ${MONTHS_SHORT[d.getMonth()]}`}`,
  );
  const joined =
    parts.length === 1
      ? parts[0]
      : `${parts.slice(0, -1).join(", ")} e ${parts[parts.length - 1]}`;
  return sameMonth ? `${joined} ${MONTHS_SHORT[parsed[0].getMonth()]}` : joined;
}
