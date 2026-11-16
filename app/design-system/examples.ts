/*
 * Dados de exemplo da página do design system, tirados do protótipo
 * (Lab 03 em novembro de 2026). Não são os mocks do sistema: esses chegam
 * na Fase 2, em lib/mocks, e as telas vão lê-los por lib/services.
 */
import type { CalendarDayInfo } from "@/components/month-calendar";
import type { WeekEvent, WeekSlot } from "@/components/week-grid";
import { addDays, isWeekend, weekdayIndex, type DateKey } from "@/lib/date";

export const TODAY: DateKey = "2026-11-12";
export const HOLIDAYS: DateKey[] = ["2026-11-02", "2026-11-20"];

export const SLOTS: WeekSlot[] = [
  { start: "07h30", end: "09h10" },
  { start: "09h20", end: "11h00" },
  { start: "13h30", end: "15h10" },
  { start: "15h20", end: "17h00" },
  { start: "19h00", end: "20h40" },
  { start: "20h50", end: "22h30" },
];

export const WEEKS: { label: string; days: DateKey[]; events: WeekEvent[] }[] =
  [
    {
      label: "9 a 13 de novembro",
      days: [
        "2026-11-09",
        "2026-11-10",
        "2026-11-11",
        "2026-11-12",
        "2026-11-13",
      ],
      events: [
        {
          date: "2026-11-09",
          slot: 0,
          kind: "grade",
          title: "Algoritmos",
          subtitle: "Profa. Helena Costa",
        },
        {
          date: "2026-11-10",
          slot: 4,
          kind: "grade",
          title: "Projeto Integrador",
          subtitle: "Prof. André Pires",
        },
        {
          date: "2026-11-11",
          slot: 0,
          kind: "grade",
          title: "Algoritmos",
          subtitle: "Profa. Helena Costa",
        },
        {
          date: "2026-11-11",
          slot: 4,
          kind: "grade",
          title: "Engenharia de Software",
          subtitle: "Profa. Marina Duarte",
        },
        {
          date: "2026-11-13",
          slot: 2,
          kind: "grade",
          title: "Banco de Dados",
          subtitle: "Prof. Paulo Nogueira",
        },
      ],
    },
    {
      label: "16 a 20 de novembro",
      days: [
        "2026-11-16",
        "2026-11-17",
        "2026-11-18",
        "2026-11-19",
        "2026-11-20",
      ],
      events: [
        {
          date: "2026-11-16",
          slot: 0,
          kind: "grade",
          title: "Algoritmos",
          subtitle: "Profa. Helena Costa",
        },
        {
          date: "2026-11-17",
          slot: 4,
          kind: "grade",
          title: "Projeto Integrador",
          subtitle: "Prof. André Pires",
        },
        {
          date: "2026-11-18",
          slot: 0,
          kind: "grade",
          title: "Algoritmos",
          subtitle: "Profa. Helena Costa",
        },
        {
          date: "2026-11-18",
          slot: 4,
          kind: "grade",
          title: "Engenharia de Software",
          subtitle: "Profa. Marina Duarte",
        },
        {
          date: "2026-11-18",
          slot: 5,
          kind: "avulsa",
          title: "Semana de Tecnologia",
          subtitle: "Coordenação de SI",
        },
      ],
    },
  ];

/** Datas em que o Lab 03 já está reservado às 20h50 (Semana de Tecnologia). */
export const LAB03_BUSY_2050: DateKey[] = ["2026-11-18", "2026-11-25"];

/** Aulas do Lab 03 por dia de novembro, para a visão de mês. */
export function lab03MonthDays(): Record<DateKey, CalendarDayInfo> {
  const perWeekday = [1, 1, 2, 0, 1]; // seg, ter, qua, qui, sex
  const days: Record<DateKey, CalendarDayInfo> = {};
  for (let i = 0; i < 30; i++) {
    const key = addDays("2026-11-01", i);
    if (isWeekend(key) || HOLIDAYS.includes(key)) continue;
    const count =
      perWeekday[weekdayIndex(key)] + (LAB03_BUSY_2050.includes(key) ? 1 : 0);
    if (count > 0) {
      days[key] = {
        kind: "has",
        note: `${count} ${count > 1 ? "aulas" : "aula"}`,
      };
    }
  }
  return days;
}
