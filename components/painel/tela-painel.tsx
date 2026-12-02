"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowUpRight, Check, ChevronLeft, ChevronRight } from "lucide-react";
import { toast } from "sonner";
import { cn } from "cn";

import { iniciais } from "@/components/app/navegacao";
import { BarraDeProgresso } from "@/components/barra-de-progresso";
import { ItemDeSolicitacao } from "@/components/item-de-solicitacao";
import { MonthCalendar } from "@/components/month-calendar";
import { SegmentedControl } from "@/components/segmented-control";
import { StatTile, Kpi } from "@/components/stat";
import { StatusBadge } from "@/components/status-badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { andaresDosLaboratorios, nomeDoAndar } from "@/lib/domain/local";
import {
  addMonths,
  dayOf,
  formatMonthYear,
  formatShortDate,
  parseDateKey,
  weekdayIndex,
  WEEKDAYS_SHORT,
  type DateKey,
  monthOf,
} from "@/lib/date";
import { contarLivres } from "@/lib/domain/disponibilidade";
import { formatarHora, inicioDoHorario } from "@/lib/domain/horarios";
import { quandoDaSolicitacao } from "@/lib/domain/minhas-reservas";
import {
  analisarPendente,
  mapaDeOcupacao,
  progressoDoSemestre,
  resumoDasPendentes,
  segundaDaSemana,
  type SituacaoDoHorario,
} from "@/lib/domain/painel";
import {
  useAcoes,
  useAgora,
  useAulasDoDia,
  useDiasComAula,
  useDadosAgenda,
  useIndicadoresDoPainel,
  useNomeDoUsuario,
  useSemestre,
  useStatusDosLaboratorios,
} from "@/lib/services";
import type { PerfilGestor } from "@/lib/domain/tipos";

const COR_DO_HORARIO: Record<SituacaoDoHorario, string> = {
  livre: "bg-surface-muted",
  aula: "bg-brand",
  manutencao: "bg-warning-soft ring-1 ring-warning/40 ring-inset",
};

/** Painel do administrador: pendências, calendário, laboratórios agora e ocupação da semana. */
export function TelaPainel({
  gestor = "admin",
}: {
  /** Quem decide: aparece no histórico ao aprovar ou negar. */
  gestor?: PerfilGestor;
}) {
  const agora = useAgora();
  const dados = useDadosAgenda();
  const semestre = useSemestre();
  const indicadores = useIndicadoresDoPainel();
  const nomeDe = useNomeDoUsuario();
  const acoes = useAcoes(gestor);

  const [andar, setAndar] = React.useState("todos");
  const [dia, setDia] = React.useState<DateKey>(agora.data);
  const [mes, setMes] = React.useState({
    year: parseDateKey(agora.data).getFullYear(),
    month: monthOf(agora.data),
  });
  const [proximaSemana, setProximaSemana] = React.useState(false);

  const resumo = resumoDasPendentes(dados, agora.data);
  const status = useStatusDosLaboratorios(agora.data, agora.horario ?? 2);
  const livresAgora = contarLivres(status);
  const progresso = progressoDoSemestre(
    semestre.inicio,
    semestre.fim,
    agora.data,
  );

  const labsDoAndar = dados.laboratorios
    .filter((l) => andar === "todos" || String(l.andar) === andar)
    .map((l) => l.id);
  const aulasDoDia = useAulasDoDia(dia, labsDoAndar);
  const nomeDoLab = (id: string) =>
    dados.laboratorios.find((l) => l.id === id)?.nome ?? id;

  const segunda = segundaDaSemana(agora.data, proximaSemana);
  const mapa = mapaDeOcupacao(dados, segunda);
  const diasDoMapa = mapa[0].dias.map((d) => d.data);

  // Dias do mês com pelo menos uma aula nos laboratórios do andar.
  const diasComAula = useDiasComAula(mes.year, mes.month, labsDoAndar);

  function aprovar(id: string, labId: string, disciplina: string) {
    acoes.aprovar(id, labId);
    toast(`${disciplina} aprovada no ${nomeDoLab(labId)}`);
  }

  return (
    <div className="flex flex-col gap-6 pt-4 md:pt-8">
      <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-6">
        <div>
          <h1 className="text-page-title">Painel</h1>
          <p className="mt-1 text-ink-muted">
            Quinta, 12 de novembro · Semestre {semestre.nome}
          </p>
        </div>
        <div
          className="grid grid-cols-2 gap-x-8 gap-y-6 sm:flex sm:flex-wrap sm:gap-x-14"
          aria-live="polite"
        >
          <Kpi
            value={livresAgora}
            unit={` de ${dados.laboratorios.length}`}
            label="Labs livres agora"
            detail={`${formatShortDate(agora.data).slice(0, 3)}, ${formatarHora(agora.hora).slice(0, 3)}`}
          />
          <Kpi
            value={resumo.pendentes.length}
            label="Solicitações pendentes"
            detail={
              resumo.aprovadasHoje > 0
                ? `${resumo.aprovadasHoje} ${resumo.aprovadasHoje === 1 ? "aprovada" : "aprovadas"} agora`
                : `${resumo.novasHoje} ${resumo.novasHoje === 1 ? "nova" : "novas"} hoje`
            }
          />
          <Kpi
            value={indicadores.ocupacaoDaSemana}
            unit="%"
            label="Ocupação na semana"
            detail={`${indicadores.variacaoDaOcupacao} pontos acima da anterior`}
          />
          <Kpi
            value={indicadores.conflitosEvitados}
            label="Conflitos evitados"
            detail="neste mês"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-start gap-4">
        <Card className="min-w-0 flex-[1.3_1_480px]">
          <CardHeader>
            <CardTitle>Solicitações pendentes</CardTitle>
            <Button
              asChild
              variant="subtle"
              size="icon"
              aria-label="Abrir solicitações"
            >
              <Link href="/admin/solicitacoes">
                <ArrowUpRight />
              </Link>
            </Button>
          </CardHeader>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <StatTile label="Pendentes" value={resumo.pendentes.length} />
            <StatTile label="Grade" value={resumo.grade} />
            <StatTile label="Avulsas" value={resumo.avulsas} />
            <StatTile label="Aprovadas hoje" value={resumo.aprovadasHoje} />
          </div>

          <div>
            {resumo.pendentes.slice(0, 4).map((s) => {
              const analise = analisarPendente(dados, s);
              return (
                <ItemDeSolicitacao
                  key={s.id}
                  iniciais={iniciais(
                    nomeDe(s.professorId).replace(/^Profa?\.\s*/, ""),
                  )}
                  titulo={`${s.disciplina} · ${s.alunos} alunos`}
                  detalhe={`${nomeDe(s.professorId)} · ${s.tipo === "grade" ? "Grade" : "Avulsa"} · ${quandoDaSolicitacao(s)}`}
                  aviso={
                    analise.podeAprovar && analise.softwaresFaltando.length > 0
                      ? `${nomeDoLab(analise.escolha!)} não tem ${analise.softwaresFaltando.join(", ")}`
                      : undefined
                  }
                >
                  {analise.podeAprovar ? (
                    <>
                      <Button
                        size="sm"
                        onClick={() =>
                          aprovar(s.id, analise.escolha!, s.disciplina)
                        }
                      >
                        Aprovar
                      </Button>
                      <Button asChild variant="outline" size="sm">
                        <Link href="/admin/solicitacoes">Negar</Link>
                      </Button>
                    </>
                  ) : (
                    <>
                      <StatusBadge status="conflito" />
                      <Button asChild variant="outline" size="sm">
                        <Link href="/admin/solicitacoes">Resolver</Link>
                      </Button>
                    </>
                  )}
                </ItemDeSolicitacao>
              );
            })}
          </div>

          {resumo.pendentes.length === 0 ? (
            <Alert variant="success" icon={Check}>
              <AlertTitle>Tudo em dia</AlertTitle>
              <AlertDescription>
                Não há solicitações pendentes.
              </AlertDescription>
            </Alert>
          ) : null}

          <Button asChild variant="link" className="w-fit">
            <Link href="/admin/solicitacoes">Ver todas as solicitações</Link>
          </Button>
        </Card>

        <Card className="min-w-0 flex-[1_1_340px]">
          <CardHeader>
            <CardTitle>Calendário</CardTitle>
          </CardHeader>

          <Tabs value={andar} onValueChange={setAndar}>
            <TabsList aria-label="Andares">
              <TabsTrigger value="todos">Todos os labs</TabsTrigger>
              {andaresDosLaboratorios(dados.laboratorios).map((a) => (
                <TabsTrigger key={a} value={String(a)}>
                  {nomeDoAndar(a)}
                </TabsTrigger>
              ))}
            </TabsList>
            {/* O painel abaixo é filtrado pelo andar; este conteúdo vazio dá destino ao aria-controls da aba. */}
            <TabsContent value={andar} className="hidden" />
          </Tabs>

          <div className="flex items-center justify-between gap-2">
            <h3 className="text-subtitle" aria-live="polite">
              {formatMonthYear(mes.year, mes.month)}
            </h3>
            <div className="flex gap-1">
              <Button
                variant="subtle"
                size="icon"
                aria-label="Mês anterior"
                disabled={mes.month === 10}
                onClick={() => setMes(addMonths(mes.year, mes.month, -1))}
              >
                <ChevronLeft />
              </Button>
              <Button
                variant="subtle"
                size="icon"
                aria-label="Próximo mês"
                disabled={mes.month === 12}
                onClick={() => setMes(addMonths(mes.year, mes.month, 1))}
              >
                <ChevronRight />
              </Button>
            </div>
          </div>
          <MonthCalendar
            year={mes.year}
            month={mes.month}
            today={agora.data}
            selected={dia}
            offDates={dados.feriados}
            days={Object.fromEntries(
              diasComAula.map((d) => [d, { kind: "has" as const }]),
            )}
            showCaption={false}
            onSelect={setDia}
            legend={[
              { swatch: "today", label: "Hoje" },
              { swatch: "selected", label: "Dia escolhido" },
              { swatch: "has", label: "Com aulas" },
              { swatch: "off", label: "Sem aula" },
            ]}
          />

          <div className="flex flex-col gap-2" aria-live="polite">
            <h3 className="text-subtitle">
              {dia === agora.data ? "Hoje, " : ""}
              {formatShortDate(dia)} · {aulasDoDia.length}{" "}
              {aulasDoDia.length === 1 ? "aula" : "aulas"}
            </h3>
            {aulasDoDia.slice(0, 4).map((a) => (
              <div
                key={`${a.horario}-${a.labId}`}
                className="flex items-center gap-3 border-t border-border py-2 first:border-t-0"
              >
                <span className="w-9 flex-none text-sm font-medium">
                  {inicioDoHorario(a.horario).slice(0, 2)}h
                  <span className="text-xs text-ink-muted">
                    {inicioDoHorario(a.horario).slice(3)}
                  </span>
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{a.disciplina}</p>
                  <p className="truncate text-xs text-ink-muted">
                    {nomeDoLab(a.labId)} · {a.responsavel}
                  </p>
                </div>
                <StatusBadge status={a.tipo} />
              </div>
            ))}
            {aulasDoDia.length === 0 ? (
              <p className="text-body-sm text-ink-muted">
                Nenhuma aula nesse dia.
              </p>
            ) : null}
            {aulasDoDia.length > 4 ? (
              <span className="text-body-sm text-ink-muted">
                e mais {aulasDoDia.length - 4} nesse dia
              </span>
            ) : null}
          </div>
        </Card>

        <div className="flex min-w-0 flex-[1_1_300px] flex-col gap-4">
          <Card>
            <CardHeader>
              <CardTitle>Agora nos laboratórios</CardTitle>
            </CardHeader>
            <ul>
              {status.map(({ lab, status: s }) => (
                <li
                  key={lab.id}
                  className="flex items-center gap-3 border-t border-border py-3 first:border-t-0"
                >
                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/laboratorios/${lab.id}`}
                      className="rounded-sm text-sm font-medium outline-none hover:underline focus-visible:ring-3 focus-visible:ring-brand-soft"
                    >
                      {lab.nome}
                    </Link>
                    <p className="truncate text-xs text-ink-muted">
                      {s.detalhe}
                    </p>
                  </div>
                  <StatusBadge status={s.estado} />
                </li>
              ))}
            </ul>
          </Card>

          <Card>
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-sm font-medium">
                Semestre {semestre.nome}
              </span>
              <span className="text-body-sm text-ink-muted">
                Semana {progresso.semanaAtual} de {progresso.totalDeSemanas}
              </span>
            </div>
            <BarraDeProgresso
              percentual={progresso.percentual}
              rotulo={`Andamento do semestre: semana ${progresso.semanaAtual} de ${progresso.totalDeSemanas}`}
            />
            <div className="flex justify-between text-xs text-ink-muted">
              <span>{progresso.inicio}</span>
              <span>{progresso.fim}</span>
            </div>
          </Card>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Ocupação da semana</CardTitle>
          <SegmentedControl
            aria-label="Semana"
            options={[
              { value: "esta", label: "Esta semana" },
              { value: "proxima", label: "Próxima" },
            ]}
            value={proximaSemana ? "proxima" : "esta"}
            onValueChange={(v) => setProximaSemana(v === "proxima")}
          />
        </CardHeader>

        <div className="overflow-x-auto">
          <div className="min-w-[560px]">
            <div className="grid grid-cols-[72px_repeat(5,minmax(0,1fr))] gap-2 pb-2 text-label text-ink-muted">
              <span />
              {diasDoMapa.map((d) => (
                <span key={d} className="text-center">
                  {WEEKDAYS_SHORT[weekdayIndex(d)]} {dayOf(d)}
                </span>
              ))}
            </div>
            {mapa.map((linha) => (
              <div
                key={linha.labId}
                className="grid grid-cols-[72px_repeat(5,minmax(0,1fr))] items-center gap-2 py-1"
              >
                <span className="text-sm font-medium">{linha.nome}</span>
                {linha.dias.map((celula) => (
                  <span
                    key={celula.data}
                    role="img"
                    aria-label={`${linha.nome}, ${formatShortDate(celula.data)}: ${celula.ocupados} de ${celula.horarios.length} horários ocupados`}
                    className="grid grid-cols-4 gap-0.5"
                  >
                    {celula.horarios.map((h, i) => (
                      <span
                        key={i}
                        title={h.descricao}
                        className={cn(
                          "h-6 rounded-[3px]",
                          COR_DO_HORARIO[h.situacao],
                        )}
                      />
                    ))}
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>

        <ul className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-ink-muted">
          {[
            ["Livre", "bg-surface-muted"],
            ["Com aula", "bg-brand"],
            ["Manutenção", "bg-warning-soft ring-1 ring-warning/40 ring-inset"],
          ].map(([rotulo, classe]) => (
            <li key={rotulo} className="inline-flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className={cn("size-2.5 rounded-[3px]", classe)}
              />
              {rotulo}
            </li>
          ))}
        </ul>
        <p className="text-body-sm text-ink-muted">
          Cada dia mostra os 4 horários, de manhã e à noite.
        </p>
      </Card>
    </div>
  );
}
