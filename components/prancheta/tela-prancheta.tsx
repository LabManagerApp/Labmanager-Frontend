"use client";

import * as React from "react";
import Link from "next/link";
import { CalendarDays, Check, CircleAlert, Clock, Users } from "lucide-react";
import { cn } from "cn";

import { Campo, InputComIcone, RotuloDeGrupo } from "@/components/campo";
import { MonthCalendar } from "@/components/month-calendar";
import { SegmentedControl } from "@/components/segmented-control";
import { Chip } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { localDoLaboratorio } from "@/lib/domain/local";
import {
  formatMonthYear,
  formatShortDate,
  monthOf,
  parseDateKey,
  type DateKey,
} from "@/lib/date";
import {
  laboratoriosLivres,
  livresPorHorario,
  type OrdemDaPrancheta,
} from "@/lib/domain/prancheta";
import { HORARIOS, rotuloDoHorario } from "@/lib/domain/horarios";
import { linkDeNovaReserva } from "@/lib/domain/reserva";
import {
  useAgora,
  useDadosAgenda,
  useDiasLetivos,
  useSemestre,
} from "@/lib/services";

/**
 * Prancheta: escolha data e horário e veja quais laboratórios estão livres,
 * comparados com o número de alunos e o projetor. O professor pode pedir um
 * laboratório; o administrador só consulta.
 */
export function TelaPrancheta({ podeSolicitar }: { podeSolicitar: boolean }) {
  const agora = useAgora();
  const dados = useDadosAgenda();
  const semestre = useSemestre();
  const dias = useDiasLetivos("2026-11-09", semestre.fim);

  const [dia, setDia] = React.useState<DateKey>(agora.data);
  const [horario, setHorario] = React.useState(agora.horario ?? 2);
  const [alunosTexto, setAlunosTexto] = React.useState("38");
  const [projetor, setProjetor] = React.useState(true);
  const [ordem, setOrdem] = React.useState<OrdemDaPrancheta>("compatibilidade");

  const alunos = parseInt(alunosTexto, 10) || 0;
  const resultados = laboratoriosLivres(
    dados,
    dia,
    horario,
    { alunos, projetor },
    ordem,
  );
  const atendem = resultados.filter((r) => r.atende).length;
  const porHorario = livresPorHorario(dados, dia);
  const ano = parseDateKey(dia).getFullYear();
  const mes = monthOf(dia);

  return (
    <div className="flex flex-col gap-6 pt-4 md:pt-8">
      <div>
        <h1 className="text-page-title">Prancheta</h1>
        <p className="mt-1 text-ink-muted">
          Escolha data e horário para ver quais laboratórios estão livres.
        </p>
      </div>

      <Card aria-label="Pedido">
        <div className="flex flex-wrap items-end gap-4">
          <Campo
            rotulo="Data"
            htmlFor="prancheta-data"
            className="flex-[1_1_220px]"
          >
            <Select value={dia} onValueChange={setDia}>
              <SelectTrigger id="prancheta-data">
                <CalendarDays aria-hidden="true" className="text-ink-muted" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {dias.map((d) => (
                  <SelectItem key={d} value={d}>
                    {formatShortDate(d)}
                    {d === agora.data ? " · hoje" : ""}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Campo>

          <Campo
            rotulo="Horário"
            htmlFor="prancheta-horario"
            className="flex-[1_1_200px]"
          >
            <Select
              value={String(horario)}
              onValueChange={(v) => setHorario(Number(v))}
            >
              <SelectTrigger id="prancheta-horario">
                <Clock aria-hidden="true" className="text-ink-muted" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {HORARIOS.map((_, i) => (
                  <SelectItem key={i} value={String(i)}>
                    {rotuloDoHorario(i)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Campo>

          <div className="flex min-w-0 flex-[1_1_140px] flex-col gap-1.5">
            <label
              htmlFor="prancheta-alunos"
              className="text-label text-ink-muted"
            >
              Alunos
            </label>
            <InputComIcone
              id="prancheta-alunos"
              type="number"
              inputMode="numeric"
              min={0}
              icone={Users}
              value={alunosTexto}
              onChange={(e) => setAlunosTexto(e.target.value)}
            />
          </div>

          <label className="flex h-11 cursor-pointer items-center gap-2 text-sm">
            <Checkbox
              checked={projetor}
              onCheckedChange={(v) => setProjetor(v === true)}
            />
            Precisa de projetor
          </label>
        </div>
      </Card>

      <div className="flex flex-wrap items-start gap-4">
        <section
          aria-labelledby="titulo-resultados"
          className="flex min-w-0 flex-[2_1_520px] flex-col gap-4"
        >
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div aria-live="polite">
              <h2 id="titulo-resultados" className="text-card-title">
                {resultados.length}{" "}
                {resultados.length === 1
                  ? "laboratório livre"
                  : "laboratórios livres"}
              </h2>
              <p className="text-body-sm text-ink-muted">
                {formatShortDate(dia)} · {rotuloDoHorario(horario)} · {atendem}{" "}
                atendem ao pedido
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <RotuloDeGrupo>Ordenar por</RotuloDeGrupo>
              <SegmentedControl
                aria-label="Ordenar por"
                options={[
                  { value: "compatibilidade", label: "Compatibilidade" },
                  { value: "capacidade", label: "Capacidade" },
                ]}
                value={ordem}
                onValueChange={setOrdem}
              />
            </div>
          </div>

          {resultados.length > 0 ? (
            <ul className="flex flex-col gap-3">
              {resultados.map(({ lab, atende, nota }) => (
                <li key={lab.id}>
                  <Card className="flex-row flex-wrap items-center gap-x-6 gap-y-3 p-4">
                    <div className="min-w-0 flex-[1_1_140px]">
                      <h3 className="text-subtitle">
                        <Link
                          href={`/laboratorios/${lab.id}`}
                          className="rounded-sm outline-none hover:underline focus-visible:ring-3 focus-visible:ring-brand-soft"
                        >
                          {lab.nome}
                        </Link>
                      </h3>
                      <p className="text-body-sm text-ink-muted">
                        {lab.capacidade} lugares · {localDoLaboratorio(lab)}
                      </p>
                    </div>
                    <ul
                      aria-label="Softwares"
                      className="flex min-w-0 flex-[2_1_150px] flex-wrap gap-1.5"
                    >
                      {lab.softwares.map((s) => (
                        <li key={s}>
                          <Chip>{s}</Chip>
                        </li>
                      ))}
                    </ul>
                    <p
                      className={cn(
                        "inline-flex flex-[1_1_170px] items-center gap-1.5 text-body-sm [&_svg]:size-4",
                        atende ? "text-success" : "text-warning",
                      )}
                    >
                      {atende ? (
                        <Check aria-hidden="true" />
                      ) : (
                        <CircleAlert aria-hidden="true" />
                      )}
                      {nota}
                    </p>
                    {podeSolicitar ? (
                      <Button
                        asChild
                        size="sm"
                        variant={atende ? "default" : "outline"}
                      >
                        <Link
                          href={linkDeNovaReserva({
                            labId: lab.id,
                            data: dia,
                            horario,
                            alunos,
                            projetor,
                          })}
                        >
                          Solicitar
                        </Link>
                      </Button>
                    ) : null}
                  </Card>
                </li>
              ))}
            </ul>
          ) : (
            <Card className="items-center gap-2 px-6 py-12 text-center">
              <h3 className="text-subtitle">
                Nenhum laboratório livre nesse horário
              </h3>
              <p className="text-ink-muted">
                Escolha um dos horários próximos ao lado.
              </p>
            </Card>
          )}
        </section>

        <Card className="min-w-0 flex-[1_1_320px]">
          <CardHeader>
            <CardTitle>Horários do dia</CardTitle>
          </CardHeader>
          <p className="text-body-sm text-ink-muted">
            Quantos laboratórios estão livres em cada horário de{" "}
            {formatShortDate(dia)}.
          </p>
          <ul className="grid grid-cols-2 gap-2">
            {HORARIOS.map((_, i) => (
              <li key={i}>
                <button
                  type="button"
                  aria-pressed={i === horario}
                  onClick={() => setHorario(i)}
                  className={cn(
                    "flex w-full flex-col items-start rounded-md border-[1.5px] px-3 py-2 text-left outline-none focus-visible:ring-3 focus-visible:ring-brand-soft",
                    i === horario
                      ? "border-brand bg-brand-softer"
                      : "border-transparent bg-surface-muted hover:bg-brand-softer/60",
                  )}
                >
                  <span className="text-sm font-medium">
                    {rotuloDoHorario(i)}
                  </span>
                  <span className="text-xs text-ink-muted">
                    {porHorario[i]} livres
                  </span>
                </button>
              </li>
            ))}
          </ul>

          <h3 className="text-subtitle">{formatMonthYear(ano, mes)}</h3>
          <MonthCalendar
            year={ano}
            month={mes}
            today={agora.data}
            selected={dia}
            offDates={dados.feriados}
            minDate="2026-11-09"
            maxDate={dias.at(-1)}
            showCaption={false}
            onSelect={(d) => dias.includes(d) && setDia(d)}
            legend={[
              { swatch: "selected", label: "Data escolhida" },
              { swatch: "today", label: "Hoje" },
              { swatch: "off", label: "Sem aula" },
            ]}
          />
        </Card>
      </div>
    </div>
  );
}
