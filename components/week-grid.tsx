"use client";

import * as React from "react";
import { cn } from "cn";

import { Legend, type LegendItem } from "@/components/legend";
import {
  dayOf,
  formatShortDate,
  isWeekend,
  weekdayIndex,
  WEEKDAYS_SHORT,
  type DateKey,
} from "@/lib/date";

/*
 * Grade semanal de ocupação (guia WeekGrid.md, classes lm-week e lm-event).
 * Colunas são os dias, linhas são os horários de aula. Em telas estreitas
 * mostra um dia por vez, com um seletor de dia acima da grade.
 */
export type WeekEventKind =
  "grade" | "avulsa" | "pending" | "free" | "maintenance";

export type WeekEvent = {
  date: DateKey;
  /** Índice do horário em `slots`. */
  slot: number;
  kind: WeekEventKind;
  /** Disciplina, na primeira linha. */
  title: string;
  /** Laboratório ou professor, na segunda linha. */
  subtitle?: string;
};

export type WeekSlot = { start: string; end: string };

export type WeekCell = { date: DateKey; slot: number };

const EVENT_STYLES: Record<WeekEventKind, string> = {
  grade: "border-brand bg-brand-soft text-brand-strong",
  avulsa: "border-ink bg-surface-muted text-ink",
  pending: "border-warning bg-warning-soft text-warning",
  free: "border-success bg-success-soft text-success",
  maintenance: "border-warning bg-warning-soft text-warning",
};

const KIND_LABEL: Record<WeekEventKind, string> = {
  grade: "grade",
  avulsa: "avulsa",
  pending: "aguardando aprovação",
  free: "horário livre sugerido",
  maintenance: "manutenção",
};

export function WeekGrid({
  days,
  slots,
  events,
  today,
  offDates = [],
  selected,
  onSelect,
  caption,
  legend,
  className,
}: {
  /** Os dias da semana exibidos, normalmente de segunda a sexta. */
  days: DateKey[];
  slots: WeekSlot[];
  events: WeekEvent[];
  today?: DateKey;
  /** Feriados e recesso, sem aula. */
  offDates?: DateKey[];
  selected?: WeekCell | null;
  onSelect?: (cell: WeekCell) => void;
  /** Descrição da grade para leitor de tela, como "Lab 03, 9 a 13 de novembro". */
  caption: string;
  legend?: LegendItem[];
  className?: string;
}) {
  const todayIndex = today ? days.indexOf(today) : -1;
  const [activeDay, setActiveDay] = React.useState(Math.max(todayIndex, 0));
  const active = Math.min(activeDay, days.length - 1);

  const eventAt = (date: DateKey, slot: number) =>
    events.find((e) => e.date === date && e.slot === slot);
  const isOffDay = (date: DateKey) =>
    isWeekend(date) || offDates.includes(date);
  // Fora do dia ativo, a coluna some no celular e volta a partir de md.
  const columnVisibility = (index: number) =>
    index === active ? "" : "hidden md:table-cell";

  return (
    <div className={cn("flex flex-col gap-3", className)}>
      <div
        role="group"
        aria-label="Dia exibido"
        className="flex gap-1 md:hidden"
      >
        {days.map((date, i) => (
          <button
            key={date}
            type="button"
            aria-pressed={i === active}
            onClick={() => setActiveDay(i)}
            className={cn(
              "flex flex-1 flex-col items-center rounded-sm py-1.5 text-label transition-colors outline-none focus-visible:ring-3 focus-visible:ring-brand-soft",
              i === active
                ? "bg-ink text-on-ink"
                : "bg-surface-muted text-ink-muted hover:text-ink",
            )}
          >
            <span aria-hidden="true">{WEEKDAYS_SHORT[weekdayIndex(date)]}</span>
            <span
              aria-hidden="true"
              className="text-base leading-5 font-normal"
            >
              {dayOf(date)}
            </span>
            <span className="sr-only">
              {formatShortDate(date)}
              {date === today ? ", hoje" : ""}
            </span>
          </button>
        ))}
      </div>

      <table className="w-full table-fixed border-collapse text-xs">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr>
            <th scope="col" className="w-14 md:w-16">
              <span className="sr-only">Horário</span>
            </th>
            {days.map((date, i) => {
              const isToday = date === today;
              return (
                <th
                  key={date}
                  scope="col"
                  className={cn(
                    "pb-3 text-center font-medium text-ink-muted",
                    columnVisibility(i),
                  )}
                >
                  <span aria-hidden="true">
                    {WEEKDAYS_SHORT[weekdayIndex(date)]}
                    <span
                      className={cn(
                        "mx-auto mt-0.5 block w-9 rounded-sm text-xl leading-7 font-normal",
                        isToday ? "bg-ink text-on-ink" : "text-ink",
                      )}
                    >
                      {dayOf(date)}
                    </span>
                  </span>
                  <span className="sr-only">
                    {formatShortDate(date)}
                    {isToday ? ", hoje" : ""}
                  </span>
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {slots.map((slot, s) => (
            <tr key={slot.start}>
              <th
                scope="row"
                className="pt-1 pr-2 text-right align-top font-normal text-ink-muted"
              >
                <span aria-hidden="true">{slot.start}</span>
                <span className="sr-only">
                  {slot.start} às {slot.end}
                </span>
              </th>
              {days.map((date, i) => {
                const event = eventAt(date, s);
                const off = isOffDay(date);
                const isSelected =
                  !!selected && selected.date === date && selected.slot === s;
                const state = event
                  ? `${event.title}${event.subtitle ? `, ${event.subtitle}` : ""} (${KIND_LABEL[event.kind]})`
                  : off
                    ? "sem aula"
                    : "livre";
                const label = `${formatShortDate(date)}, ${slot.start} às ${slot.end}: ${state}`;

                const block = event ? (
                  <span
                    aria-hidden="true"
                    className={cn(
                      "absolute inset-[3px] flex flex-col overflow-hidden rounded-sm border-l-[3px] px-2 py-1.5 text-left",
                      EVENT_STYLES[event.kind],
                      isSelected && "ring-2 ring-brand",
                    )}
                  >
                    <span className="truncate text-xs leading-4 font-medium">
                      {event.title}
                    </span>
                    {event.subtitle ? (
                      <span className="truncate text-[11px] leading-[14px]">
                        {event.subtitle}
                      </span>
                    ) : null}
                  </span>
                ) : null;

                return (
                  <td
                    key={date}
                    className={cn(
                      "relative h-16 border-t border-l border-border p-0",
                      off && !event ? "bg-surface-muted" : "bg-surface",
                      columnVisibility(i),
                    )}
                  >
                    {onSelect ? (
                      <button
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => onSelect({ date, slot: s })}
                        className={cn(
                          "absolute inset-0 outline-none hover:bg-brand-softer/60 focus-visible:ring-3 focus-visible:ring-brand focus-visible:ring-inset",
                          isSelected && "ring-2 ring-brand ring-inset",
                        )}
                      >
                        {block}
                        <span className="sr-only">{label}</span>
                      </button>
                    ) : (
                      <>
                        {block}
                        <span className="sr-only">{label}</span>
                      </>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      {legend ? <Legend items={legend} /> : null}
    </div>
  );
}
