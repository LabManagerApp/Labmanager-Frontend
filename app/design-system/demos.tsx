"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { MonthCalendar } from "@/components/month-calendar";
import { SegmentedControl } from "@/components/segmented-control";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { WeekGrid, type WeekCell } from "@/components/week-grid";
import { formatShortDate, type DateKey } from "@/lib/date";

import { HOLIDAYS, LAB03_BUSY_2050, SLOTS, TODAY, WEEKS } from "./examples";

export function SegmentedDemo() {
  const [view, setView] = React.useState<"semana" | "mes" | "dia">("semana");
  const [tipo, setTipo] = React.useState<"avulsa" | "grade">("grade");

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <SegmentedControl
          aria-label="Visão da agenda"
          options={[
            { value: "semana", label: "Semana" },
            { value: "mes", label: "Mês" },
            { value: "dia", label: "Dia" },
          ]}
          value={view}
          onValueChange={setView}
        />
        <p className="text-body-sm text-ink-muted">
          Visão escolhida: {view === "mes" ? "mês" : view}.
        </p>
      </div>
      <div className="flex flex-col gap-2">
        <SegmentedControl
          aria-label="Tipo de reserva"
          options={[
            { value: "avulsa", label: "Avulsa" },
            { value: "grade", label: "Grade (toda semana)" },
          ]}
          value={tipo}
          onValueChange={setTipo}
        />
        <p className="text-body-sm text-ink-muted">
          {tipo === "grade"
            ? "Repete toda semana até o fim do semestre, exceto feriados e recessos."
            : "Vale para uma única data."}
        </p>
      </div>
    </div>
  );
}

export function DatePickerDemo() {
  const [date, setDate] = React.useState<DateKey>("2026-11-18");
  const conflict = LAB03_BUSY_2050.includes(date);

  return (
    <div className="flex flex-col gap-4">
      <MonthCalendar
        year={2026}
        month={11}
        today={TODAY}
        offDates={HOLIDAYS}
        minDate="2026-11-13"
        selected={date}
        days={
          conflict
            ? {
                [date]: {
                  kind: "conflict",
                  description: "conflito de horário",
                },
              }
            : {}
        }
        onSelect={setDate}
        legend={[
          { swatch: "today", label: "Hoje" },
          { swatch: "selected", label: "Selecionado" },
          { swatch: "conflict", label: "Conflito" },
          { swatch: "off", label: "Sem aula" },
        ]}
      />
      <p
        aria-live="polite"
        className="flex flex-wrap items-center gap-2 text-body-sm"
      >
        Lab 03 · {formatShortDate(date)} · 20h50–22h30
        <StatusBadge status={conflict ? "conflito" : "livre"} />
      </p>
    </div>
  );
}

export function WeekGridDemo() {
  const [week, setWeek] = React.useState(0);
  const [selected, setSelected] = React.useState<WeekCell | null>({
    date: TODAY,
    slot: 4,
  });
  const current = WEEKS[week];
  const event = selected
    ? current.events.find(
        (e) => e.date === selected.date && e.slot === selected.slot,
      )
    : undefined;
  const selectedInWeek = !!selected && current.days.includes(selected.date);
  const selectedOff = !!selected && HOLIDAYS.includes(selected.date);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-2">
        <Button
          variant="subtle"
          size="icon"
          aria-label="Semana anterior"
          disabled={week === 0}
          onClick={() => setWeek(week - 1)}
        >
          <ChevronLeft />
        </Button>
        <Button
          variant="subtle"
          size="icon"
          aria-label="Próxima semana"
          disabled={week === WEEKS.length - 1}
          onClick={() => setWeek(week + 1)}
        >
          <ChevronRight />
        </Button>
        <span aria-live="polite" className="text-subtitle">
          {current.label}
        </span>
      </div>

      <WeekGrid
        key={week}
        days={current.days}
        slots={SLOTS}
        events={current.events}
        today={TODAY}
        offDates={HOLIDAYS}
        selected={selected}
        onSelect={setSelected}
        caption={`Ocupação do Lab 03, ${current.label}`}
        legend={[
          { swatch: "grade", label: "Grade" },
          { swatch: "avulsa", label: "Avulsa" },
          { swatch: "pending", label: "Aguardando aprovação" },
        ]}
      />

      {selected && selectedInWeek ? (
        <div className="flex flex-wrap items-center gap-4 rounded-md bg-surface-muted p-4">
          <div className="min-w-0 flex-[1_1_240px]">
            <p className="text-subtitle">
              {event ? event.title : selectedOff ? "Feriado" : "Horário livre"}
            </p>
            <p className="text-body-sm text-ink-muted">
              {formatShortDate(selected.date)} · {SLOTS[selected.slot].start}–
              {SLOTS[selected.slot].end}
              {event?.subtitle ? ` · ${event.subtitle}` : ""}
            </p>
          </div>
          <StatusBadge
            status={
              event
                ? event.kind === "avulsa"
                  ? "avulsa"
                  : "grade"
                : selectedOff
                  ? "ocupado"
                  : "livre"
            }
          >
            {selectedOff && !event ? "Sem aula" : undefined}
          </StatusBadge>
        </div>
      ) : null}
    </div>
  );
}
