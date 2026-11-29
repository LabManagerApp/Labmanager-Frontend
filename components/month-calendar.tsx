"use client";

import * as React from "react";
import { cn } from "cn";
import type { DayButtonProps, DayProps } from "react-day-picker";
import { ptBR } from "react-day-picker/locale";

import { Legend, type LegendItem } from "@/components/legend";
import { Calendar } from "@/components/ui/calendar";
import {
  dayOf,
  formatMonthYear,
  formatDayLabel,
  isWeekend,
  monthOf,
  parseDateKey,
  toDateKey,
  WEEKDAYS_SHORT,
  type DateKey,
} from "@/lib/date";

/*
 * Calendário mensal (guia Calendar.md, classes lm-cal), montado sobre o
 * Calendar do shadcn/ui (react-day-picker). Mostra de relance quais dias
 * têm reserva e serve de seletor de data nos formulários. A semana começa
 * na segunda. Fins de semana e `offDates` (feriados, recesso) aparecem como
 * dias sem aula e não podem ser escolhidos.
 *
 * Quem calcula o estado de cada dia (reserva, conflito) é a regra de
 * negócio; o componente só desenha o que receber em `days`.
 */
export type CalendarDayKind = "has" | "conflict" | "off";

export type CalendarDayInfo = {
  kind?: CalendarDayKind;
  /** Texto curto embaixo do número na versão grande, como "2 aulas". */
  note?: string;
  /** Texto para leitor de tela; substitui a descrição padrão do estado. */
  description?: string;
};

type CellKind = CalendarDayKind | "selected" | "today" | "out" | "none";

const CELL_STYLES: Record<CellKind, string> = {
  out: "font-normal text-ink-muted",
  off: "bg-surface-muted text-ink-muted",
  has: "bg-brand-soft font-medium text-brand-strong",
  today: "bg-ink font-medium text-on-ink",
  conflict:
    "bg-danger-soft font-medium text-danger ring-[1.5px] ring-danger ring-inset",
  selected: "bg-brand font-medium text-on-ink",
  none: "text-ink",
};

const DEFAULT_DESCRIPTION: Record<CalendarDayKind, string> = {
  has: "com reserva",
  conflict: "conflito de horário",
  off: "sem aula",
};

type MonthContext = {
  month: number;
  today?: DateKey;
  selected?: DateKey;
  days: Record<DateKey, CalendarDayInfo>;
  offDates: DateKey[];
  /** Último dia com aula (fim do semestre); os seguintes ficam sem aula. */
  maxDate?: DateKey;
  large: boolean;
  interactive: boolean;
};

const MonthCalendarContext = React.createContext<MonthContext | null>(null);

function useMonthContext() {
  const ctx = React.useContext(MonthCalendarContext);
  if (!ctx) throw new Error("Use os dias dentro de <MonthCalendar>.");
  return ctx;
}

function isAfterEnd(ctx: MonthContext, key: DateKey) {
  return !!ctx.maxDate && key > ctx.maxDate;
}

function isOffDay(ctx: MonthContext, key: DateKey) {
  return isWeekend(key) || ctx.offDates.includes(key) || isAfterEnd(ctx, key);
}

/** Mesma precedência do protótipo: conflito > seleção > hoje > com reserva. */
function cellKind(ctx: MonthContext, key: DateKey): CellKind {
  if (monthOf(key) !== ctx.month) return "out";
  const info = ctx.days[key];
  if (info?.kind === "conflict") return "conflict";
  if (key === ctx.selected) return "selected";
  if (key === ctx.today && (!info?.kind || info.kind === "has")) return "today";
  if (info?.kind) return info.kind;
  return isOffDay(ctx, key) ? "off" : "none";
}

function dayLabel(ctx: MonthContext, key: DateKey) {
  const inMonth = monthOf(key) === ctx.month;
  const info = inMonth ? ctx.days[key] : undefined;
  const parts: string[] = [];
  if (inMonth && key === ctx.today) parts.push("hoje");
  if (inMonth && key === ctx.selected) parts.push("selecionado");
  if (info?.description) parts.push(info.description);
  else if (info?.kind) parts.push(DEFAULT_DESCRIPTION[info.kind]);
  else if (inMonth && isAfterEnd(ctx, key))
    parts.push("depois do fim do semestre");
  else if (inMonth && isOffDay(ctx, key)) parts.push(DEFAULT_DESCRIPTION.off);
  if (ctx.large && info?.note) parts.push(info.note);
  if (!inMonth) parts.push("fora do mês");
  return [formatDayLabel(key), ...parts].join(", ");
}

function cellClass(ctx: MonthContext, key: DateKey) {
  return cn(
    "flex w-full",
    ctx.large
      ? "h-18 flex-col items-start justify-between rounded-[10px] p-2 text-left text-sm leading-[18px]"
      : "h-8 items-center justify-center rounded-sm text-[13px] leading-[18px]",
    CELL_STYLES[cellKind(ctx, key)],
  );
}

function DayContent({ ctx, dayKey }: { ctx: MonthContext; dayKey: DateKey }) {
  const note =
    ctx.large && monthOf(dayKey) === ctx.month ? ctx.days[dayKey]?.note : null;
  return (
    <>
      <span aria-hidden="true">{dayOf(dayKey)}</span>
      {note ? (
        <span
          aria-hidden="true"
          className="text-[11px] leading-[14px] font-normal"
        >
          {note}
        </span>
      ) : null}
    </>
  );
}

/** Célula da grade. Sem seleção, desenha o dia aqui mesmo. */
function MonthDay({ day, modifiers, children, ...props }: DayProps) {
  const ctx = useMonthContext();
  void modifiers;
  const key = toDateKey(day.date);
  if (ctx.interactive) {
    return <td {...props}>{children}</td>;
  }
  // Sem seleção, o nome vai como texto escondido dentro da célula: um aria-label
  // na célula não conteria o texto visível (número e nota) e confunde o leitor.
  return (
    <td {...props} aria-label={undefined}>
      <span
        aria-current={key === ctx.today ? "date" : undefined}
        className={cellClass(ctx, key)}
      >
        <DayContent ctx={ctx} dayKey={key} />
        <span className="sr-only">{dayLabel(ctx, key)}</span>
      </span>
    </td>
  );
}

/** Botão do dia quando o calendário serve de seletor. */
function MonthDayButton({
  day,
  modifiers,
  className,
  ...props
}: DayButtonProps) {
  const ctx = useMonthContext();
  const ref = React.useRef<HTMLButtonElement>(null);
  const key = toDateKey(day.date);

  // O react-day-picker controla o foco pelas setas do teclado.
  React.useEffect(() => {
    if (modifiers.focused) ref.current?.focus();
  }, [modifiers.focused]);

  return (
    <button
      ref={ref}
      aria-current={key === ctx.today ? "date" : undefined}
      className={cn(
        className,
        cellClass(ctx, key),
        "transition-shadow outline-none focus-visible:ring-3 focus-visible:ring-brand enabled:hover:ring-2 enabled:hover:ring-brand-soft disabled:cursor-default",
      )}
      {...props}
    >
      <DayContent ctx={ctx} dayKey={key} />
    </button>
  );
}

export function MonthCalendar({
  year,
  month,
  today,
  selected,
  days = {},
  offDates = [],
  minDate,
  maxDate,
  onSelect,
  size = "compact",
  caption,
  showCaption = true,
  legend,
  className,
}: {
  year: number;
  /** 1 a 12. */
  month: number;
  today?: DateKey;
  /** Dia escolhido no seletor. */
  selected?: DateKey;
  days?: Record<DateKey, CalendarDayInfo>;
  /** Feriados e recesso. Fins de semana já contam como dias sem aula. */
  offDates?: DateKey[];
  /** Dias antes desta data não podem ser escolhidos. */
  minDate?: DateKey;
  /** Dias depois desta data (fim do semestre) ficam sem aula e não podem ser escolhidos. */
  maxDate?: DateKey;
  onSelect?: (date: DateKey) => void;
  /** compact: seletor de formulário. large: visão de mês do laboratório. */
  size?: "compact" | "large";
  caption?: string;
  showCaption?: boolean;
  legend?: LegendItem[];
  className?: string;
}) {
  const ctx: MonthContext = {
    month,
    today,
    selected,
    days,
    offDates,
    maxDate,
    large: size === "large",
    interactive: !!onSelect,
  };
  const title = caption ?? formatMonthYear(year, month);
  const monthStart = new Date(year, month - 1, 1);

  function isSelectable(date: Date) {
    const key = toDateKey(date);
    return (
      monthOf(key) === month &&
      !isOffDay(ctx, key) &&
      (!minDate || key >= minDate)
    );
  }

  const selection = onSelect
    ? ({
        mode: "single",
        required: true,
        selected: selected ? parseDateKey(selected) : undefined,
        onSelect: (date: Date) => onSelect(toDateKey(date)),
        disabled: (date: Date) => !isSelectable(date),
      } as const)
    : {};

  return (
    <MonthCalendarContext.Provider value={ctx}>
      <div className={cn("flex flex-col gap-3", className)}>
        <Calendar
          {...selection}
          month={monthStart}
          // Sem `today`, o react-day-picker usaria o relógio do computador.
          today={today ? parseDateKey(today) : monthStart}
          locale={ptBR}
          weekStartsOn={1}
          fixedWeeks
          showOutsideDays
          hideNavigation
          className="w-full bg-transparent p-0"
          formatters={{
            formatCaption: () => title,
            formatWeekdayName: (date) =>
              WEEKDAYS_SHORT[(date.getDay() + 6) % 7],
          }}
          labels={{
            labelGrid: () => title,
            labelDayButton: (date) => dayLabel(ctx, toDateKey(date)),
            labelGridcell: (date) => dayLabel(ctx, toDateKey(date)),
          }}
          classNames={{
            root: "w-full",
            months: "flex flex-col",
            month: "flex w-full flex-col",
            month_caption: showCaption ? "pb-2" : "sr-only",
            caption_label: "text-subtitle",
            month_grid:
              "-m-1 w-[calc(100%+0.5rem)] table-fixed border-separate border-spacing-1",
            weekdays: "",
            weekday: "pt-1 pb-1 text-label text-ink-muted",
            week: "",
            day: "p-0",
            outside: "",
            disabled: "",
            today: "",
            selected: "",
            hidden: "invisible",
          }}
          components={{ Day: MonthDay, DayButton: MonthDayButton }}
        />
        {legend ? <Legend items={legend} /> : null}
      </div>
    </MonthCalendarContext.Provider>
  );
}
