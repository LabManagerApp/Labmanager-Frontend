"use client";

import * as React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, ChevronLeft, ChevronRight, Plus } from "lucide-react";

import { HORARIOS_DA_GRADE, TIPO_DO_EVENTO } from "@/components/horarios";
import { MonthCalendar } from "@/components/month-calendar";
import { SegmentedControl } from "@/components/segmented-control";
import { StatTile } from "@/components/stat";
import { Chip, StatusBadge, type Status } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { WeekGrid, type WeekCell } from "@/components/week-grid";
import { localDoLaboratorio } from "@/lib/domain/local";
import {
  addDays,
  addMonths,
  formatMonthYear,
  formatShortDate,
  formatWeekRange,
  isWeekend,
  monthOf,
  parseDateKey,
  startOfWeek,
  weekdays,
  weeksBetween,
  type DateKey,
} from "@/lib/date";
import { rotuloDoHorario } from "@/lib/domain/horarios";
import { resumoAgora } from "@/lib/domain/laboratorios";
import { linkDeNovaReserva } from "@/lib/domain/reserva";
import {
  useAgora,
  useAulasNoMes,
  useDadosAgenda,
  useEventosDoLaboratorio,
  useLaboratorio,
  useStatusDosLaboratorios,
  useUsuarioDemo,
} from "@/lib/services";

/** Quantas semanas e meses a agenda deixa navegar a partir de hoje. */
const SEMANAS = { atras: 12, adiante: 4 };
const MESES = { atras: 1, adiante: 1 };

const LEGENDA_DA_SEMANA = [
  { swatch: "grade", label: "Grade" },
  { swatch: "avulsa", label: "Avulsa" },
  { swatch: "pending", label: "Aguardando aprovação" },
  { swatch: "maintenance", label: "Manutenção" },
] as const;

const LEGENDA_DO_MES = [
  { swatch: "today", label: "Hoje" },
  { swatch: "has", label: "Dias com aula" },
  { swatch: "off", label: "Sem aula" },
] as const;

function Linha({
  rotulo,
  children,
}: {
  rotulo: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex justify-between gap-4 border-t border-border py-2.5 text-sm">
      <dt className="text-ink-muted">{rotulo}</dt>
      <dd className="text-right">{children}</dd>
    </div>
  );
}

function NaoEncontrado() {
  return (
    <div className="flex flex-col gap-6 pt-4 md:pt-8">
      <Link
        href="/laboratorios"
        className="inline-flex w-fit items-center gap-1.5 rounded-sm text-sm font-medium text-brand outline-none hover:text-brand-strong focus-visible:ring-3 focus-visible:ring-brand-soft"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        Laboratórios
      </Link>
      <Card className="items-center gap-2 px-6 py-12 text-center">
        <h1 className="text-card-title">Laboratório não encontrado</h1>
        <p className="text-ink-muted">
          Confira o endereço ou volte para a lista de laboratórios.
        </p>
        <Button asChild variant="outline">
          <Link href="/laboratorios">Ver laboratórios</Link>
        </Button>
      </Card>
    </div>
  );
}

/** Página de um laboratório: dados, agenda da semana e calendário do mês. */
export function DetalheDoLaboratorio({
  podeSolicitar,
}: {
  podeSolicitar: boolean;
}) {
  const { id } = useParams<{ id: string }>();
  const lab = useLaboratorio(id);
  return lab ? (
    <Conteudo labId={lab.id} podeSolicitar={podeSolicitar} />
  ) : (
    <NaoEncontrado />
  );
}

function Conteudo({
  labId,
  podeSolicitar,
}: {
  labId: string;
  podeSolicitar: boolean;
}) {
  const agora = useAgora();
  const dados = useDadosAgenda();
  const professor = useUsuarioDemo("professor");
  const lab = useLaboratorio(labId)!;
  const status = useStatusDosLaboratorios(agora.data, agora.horario ?? 2).find(
    (i) => i.lab.id === labId,
  )!.status;
  const resumo = resumoAgora(status);

  const [visao, setVisao] = React.useState<"semana" | "mes">("semana");
  const [semana, setSemana] = React.useState(0);
  const [mes, setMes] = React.useState(0);
  const [selecao, setSelecao] = React.useState<WeekCell | null>(null);

  const segunda = addDays(startOfWeek(agora.data), semana * 7);
  const dias = weekdays(segunda);
  const eventos = useEventosDoLaboratorio(labId, dias);
  const { year, month } = addMonths(
    parseDateKey(agora.data).getFullYear(),
    monthOf(agora.data),
    mes,
  );
  const aulasDoMes = useAulasNoMes(labId, year, month);

  const naSemana = visao === "semana";
  const rotulo = naSemana
    ? formatWeekRange(segunda)
    : formatMonthYear(year, month);
  const foraDeHoje = naSemana ? semana !== 0 : mes !== 0;

  function voltar() {
    if (naSemana) {
      setSemana((s) => Math.max(-SEMANAS.atras, s - 1));
      setSelecao(null);
    } else {
      setMes((m) => Math.max(-MESES.atras, m - 1));
    }
  }
  function avancar() {
    if (naSemana) {
      setSemana((s) => Math.min(SEMANAS.adiante, s + 1));
      setSelecao(null);
    } else {
      setMes((m) => Math.min(MESES.adiante, m + 1));
    }
  }
  const noLimiteAtras = naSemana
    ? semana <= -SEMANAS.atras
    : mes <= -MESES.atras;
  const noLimiteAdiante = naSemana
    ? semana >= SEMANAS.adiante
    : mes >= MESES.adiante;

  function abrirSemanaDe(data: DateKey) {
    setSemana(weeksBetween(agora.data, data));
    setVisao("semana");
    setSelecao(null);
  }

  // O que existe no horário escolhido na grade.
  const evento = selecao
    ? eventos.find((e) => e.data === selecao.date && e.horario === selecao.slot)
    : undefined;
  const quando = selecao
    ? `${formatShortDate(selecao.date)} · ${rotuloDoHorario(selecao.slot)}`
    : "";
  const semAula =
    !!selecao &&
    !evento &&
    (isWeekend(selecao.date) || dados.feriados.includes(selecao.date));

  let detalhe: {
    titulo: string;
    sub: string;
    selo: Status;
    seloTexto?: string;
    livre: boolean;
    meu: boolean;
  } | null = null;
  if (selecao) {
    if (evento) {
      detalhe = {
        titulo: evento.titulo,
        sub:
          evento.tipo === "manutencao"
            ? quando
            : `${evento.responsavel} · ${quando}`,
        selo:
          evento.tipo === "grade"
            ? "grade"
            : evento.tipo === "avulsa"
              ? "avulsa"
              : evento.tipo === "pendente"
                ? "pendente"
                : "manutencao",
        livre: false,
        meu: evento.responsavelId === professor.id,
      };
    } else if (semAula) {
      detalhe = {
        titulo: "Sem aula",
        sub: `${quando} · feriado ou fim de semana`,
        selo: "ocupado",
        seloTexto: "Fechado",
        livre: false,
        meu: false,
      };
    } else {
      detalhe = {
        titulo: "Horário livre",
        sub: quando,
        selo: "livre",
        livre: true,
        meu: false,
      };
    }
  }

  return (
    <div className="flex flex-col gap-6 pt-4 md:pt-8">
      <Link
        href="/laboratorios"
        className="inline-flex w-fit items-center gap-1.5 rounded-sm text-sm font-medium text-brand outline-none hover:text-brand-strong focus-visible:ring-3 focus-visible:ring-brand-soft"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        Laboratórios
      </Link>

      <div>
        <h1 className="flex flex-wrap items-center gap-3 text-page-title">
          {lab.nome}
          <StatusBadge status={status.estado} />
        </h1>
        <p className="mt-1 text-ink-muted">
          {localDoLaboratorio(lab)} · {lab.capacidade} lugares
        </p>
      </div>

      <div className="flex flex-wrap items-start gap-4">
        <Card className="min-w-0 flex-[1_1_320px]">
          <CardHeader>
            <CardTitle>Sobre o laboratório</CardTitle>
          </CardHeader>

          <div className="grid grid-cols-2 gap-3">
            <StatTile
              label="Agora"
              value={resumo.valor}
              complement={resumo.complemento}
            />
            <StatTile
              label="Capacidade"
              value={lab.capacidade}
              complement="lugares"
            />
          </div>

          <dl>
            <Linha rotulo="Localização">{localDoLaboratorio(lab)}</Linha>
            <Linha rotulo="Projetor">{lab.projetor ? "Sim" : "Não"}</Linha>
            {lab.computadores ? (
              <Linha rotulo="Computadores">{lab.computadores}</Linha>
            ) : null}
          </dl>

          <div className="flex flex-col gap-2">
            <h2 className="text-label text-ink-muted">Softwares instalados</h2>
            <ul className="flex flex-wrap gap-1.5">
              {lab.softwares.map((s) => (
                <li key={s}>
                  <Chip>{s}</Chip>
                </li>
              ))}
            </ul>
          </div>

          {lab.observacoes ? (
            <div className="flex flex-col gap-1">
              <h2 className="text-label text-ink-muted">Observações</h2>
              <p className="text-sm">{lab.observacoes}</p>
            </div>
          ) : null}

          {podeSolicitar ? (
            <Button asChild variant="brand" size="lg" className="w-full">
              <Link href={linkDeNovaReserva({ labId })}>
                <Plus aria-hidden="true" />
                Solicitar reserva
              </Link>
            </Button>
          ) : null}
        </Card>

        <Card className="min-w-0 flex-[2.2_1_640px]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="subtle"
                size="icon"
                className="size-11"
                aria-label="Anterior"
                disabled={noLimiteAtras}
                onClick={voltar}
              >
                <ChevronLeft />
              </Button>
              <Button
                variant="subtle"
                size="icon"
                className="size-11"
                aria-label="Próximo"
                disabled={noLimiteAdiante}
                onClick={avancar}
              >
                <ChevronRight />
              </Button>
              <h2 className="px-1 text-subtitle" aria-live="polite">
                {rotulo}
              </h2>
              {foraDeHoje ? (
                <Button
                  variant="link"
                  className="px-2"
                  onClick={() => {
                    setSemana(0);
                    setMes(0);
                    setSelecao(null);
                  }}
                >
                  Hoje
                </Button>
              ) : null}
            </div>
            <SegmentedControl
              aria-label="Visão da agenda"
              options={[
                { value: "semana", label: "Semana" },
                { value: "mes", label: "Mês" },
              ]}
              value={visao}
              onValueChange={setVisao}
            />
          </div>

          {naSemana ? (
            <>
              <WeekGrid
                key={semana}
                days={dias}
                slots={HORARIOS_DA_GRADE}
                events={eventos.map((e) => ({
                  date: e.data,
                  slot: e.horario,
                  kind: TIPO_DO_EVENTO[e.tipo],
                  title: e.titulo,
                  subtitle: e.subtitulo,
                }))}
                today={agora.data}
                offDates={dados.feriados}
                selected={selecao}
                onSelect={setSelecao}
                caption={`Ocupação do ${lab.nome}, ${rotulo}`}
                legend={[...LEGENDA_DA_SEMANA]}
              />
              <div aria-live="polite">
                {detalhe ? (
                  <div className="flex flex-wrap items-center gap-4 rounded-md bg-surface-muted p-4">
                    <div className="min-w-0 flex-[1_1_240px]">
                      <p className="text-subtitle">{detalhe.titulo}</p>
                      <p className="text-body-sm text-ink-muted">
                        {detalhe.sub}
                      </p>
                    </div>
                    <StatusBadge status={detalhe.selo}>
                      {detalhe.seloTexto}
                    </StatusBadge>
                    {detalhe.livre && podeSolicitar ? (
                      <Button asChild size="sm">
                        <Link
                          href={linkDeNovaReserva({
                            labId,
                            data: selecao!.date,
                            horario: selecao!.slot,
                          })}
                        >
                          Solicitar este horário
                        </Link>
                      </Button>
                    ) : null}
                    {detalhe.meu ? (
                      <Button asChild variant="outline" size="sm">
                        <Link href="/minhas-reservas">
                          Ver em Minhas reservas
                        </Link>
                      </Button>
                    ) : null}
                  </div>
                ) : (
                  <p className="text-body-sm text-ink-muted">
                    Clique em um horário para ver os detalhes
                    {podeSolicitar ? " ou solicitar a reserva" : ""}.
                  </p>
                )}
              </div>
            </>
          ) : (
            <>
              <MonthCalendar
                year={year}
                month={month}
                today={agora.data}
                offDates={dados.feriados}
                size="large"
                showCaption={false}
                days={Object.fromEntries(
                  Object.entries(aulasDoMes).map(([data, n]) => [
                    data,
                    {
                      kind: "has" as const,
                      note: `${n} ${n === 1 ? "aula" : "aulas"}`,
                    },
                  ]),
                )}
                onSelect={abrirSemanaDe}
                legend={[...LEGENDA_DO_MES]}
              />
              <p className="text-body-sm text-ink-muted">
                Clique em um dia para abrir a semana.
              </p>
            </>
          )}
        </Card>
      </div>
    </div>
  );
}
