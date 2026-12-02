"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Info,
  Monitor,
  Users,
  WifiOff,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "cn";

import { Campo, InputComIcone, RotuloDeGrupo } from "@/components/campo";
import { ChipToggle } from "@/components/chip-toggle";
import {
  MonthCalendar,
  type CalendarDayInfo,
} from "@/components/month-calendar";
import { Passos } from "@/components/passos";
import { PlanoDasAulas } from "@/components/plano-das-aulas";
import { SegmentedControl } from "@/components/segmented-control";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { localDoLaboratorio } from "@/lib/domain/local";
import {
  addMonths,
  formatDateList,
  formatDayMonth,
  formatMonthYear,
  formatShortDate,
  monthOf,
  parseDateKey,
  WEEKDAYS_LONG,
  WEEKDAYS_SHORT,
  type DateKey,
} from "@/lib/date";
import {
  HORARIOS,
  rotuloDoHorario,
  rotuloDosHorarios,
} from "@/lib/domain/horarios";
import { todosOsSoftwares } from "@/lib/domain/laboratorios";
import { diasDaGrade } from "@/lib/domain/minhas-reservas";
import { datasSemInternet, planoDasDatas } from "@/lib/domain/plano";
import {
  alternarDataDaGrade,
  alternarDiaDaSemana,
  alternarHorario,
  analisarReserva,
  datasParaAvulsa,
  datasPossiveisDaGrade,
  escolhasDaUrl,
  formularioInicial,
  gradeLiberada,
  inicioDaGrade,
  montarSolicitacao,
  textoDeSoftwareFaltando,
  textoDoConflito,
  textoSemConflito,
  tituloDasAlternativas,
  tituloDoConflito,
  type FormularioDeReserva,
} from "@/lib/domain/reserva";
import type { PlanoDaAula } from "@/lib/domain/tipos";
import {
  useAcoes,
  useAgora,
  useDadosAgenda,
  useSemestre,
  useUsuarioDemo,
} from "@/lib/services";

const ETAPAS = ["Dados da reserva", "Revisão", "Enviada"];
const DIAS = [0, 1, 2, 3, 4];

function capitalizar(texto: string) {
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

function Divisor({ titulo }: { titulo: string }) {
  return (
    <div className="flex items-center gap-3 pt-2">
      <h2 className="text-subtitle">{titulo}</h2>
      <span aria-hidden="true" className="h-px flex-1 bg-border" />
    </div>
  );
}

/** Nova reserva: formulário com verificação de conflito em tempo real, revisão e envio. */
export function TelaNovaReserva() {
  const agora = useAgora();
  const dados = useDadosAgenda();
  const semestre = useSemestre();
  const professor = useUsuarioDemo("professor");
  const acoes = useAcoes();
  const parametros = useSearchParams();

  const ctx = React.useMemo(
    () => ({
      agora,
      fimDoSemestre: semestre.fim,
      prazoGrade: semestre.prazoGrade,
    }),
    [agora, semestre.fim, semestre.prazoGrade],
  );
  const gradeAberta = gradeLiberada(ctx);
  const [form, setForm] = React.useState<FormularioDeReserva>(() =>
    formularioInicial(ctx, escolhasDaUrl(parametros, dados, ctx)),
  );
  const [etapa, setEtapa] = React.useState<0 | 1 | 2>(0);
  const [mes, setMes] = React.useState(() => {
    const data = escolhasDaUrl(parametros, dados, ctx).data;
    return {
      year: parseDateKey(data ?? agora.data).getFullYear(),
      month: monthOf(data ?? agora.data),
    };
  });
  const tituloRef = React.useRef<HTMLHeadingElement>(null);

  const analise = analisarReserva(dados, form, ctx);
  const ehGrade = form.tipo === "grade";
  const datasAvulsas = datasParaAvulsa(dados, ctx);
  const softwares = todosOsSoftwares(dados.laboratorios);
  const inicio = inicioDaGrade(agora);

  const mudar = (mudancas: Partial<FormularioDeReserva>) =>
    setForm((f) => ({ ...f, ...mudancas }));

  React.useEffect(() => {
    if (etapa === 0) return;
    window.scrollTo({ top: 0 });
    tituloRef.current?.focus();
  }, [etapa]);

  function alternarSoftware(nome: string) {
    mudar({
      softwares: form.softwares.includes(nome)
        ? form.softwares.filter((s) => s !== nome)
        : [...form.softwares, nome],
    });
  }

  function escolherNoCalendario(data: DateKey) {
    if (ehGrade) {
      setForm((f) => ({ ...f, ...alternarDataDaGrade(f, data) }));
    } else {
      mudar({ data });
    }
  }

  function mudarPlano(data: DateKey, mudancas: PlanoDaAula) {
    setForm((f) => ({
      ...f,
      plano: { ...f.plano, [data]: { ...f.plano[data], ...mudancas } },
    }));
  }

  function enviar() {
    acoes.criarSolicitacao(montarSolicitacao(form, analise, professor.id));
    toast("Solicitação enviada à coordenação");
    setEtapa(2);
  }

  function refazer() {
    setForm(formularioInicial(ctx));
    setMes({ year: 2026, month: 11 });
    setEtapa(0);
  }

  const possiveis = ehGrade ? datasPossiveisDaGrade(dados, form, ctx) : [];
  const excluidas = possiveis.filter((d) => form.datasExcluidas.includes(d));
  const periodo =
    ehGrade && form.diasDaSemana.length > 0
      ? `${capitalizar(diasDaGrade(possiveis))} de ${formatDayMonth(inicio)} a ${formatDayMonth(semestre.fim)} · ${analise.datas.length} ${analise.datas.length === 1 ? "aula" : "aulas"}${analise.datas.length > 0 ? ` (${formatDateList(analise.datas)})` : ""}`
      : "";

  const diasDoCalendario: Record<DateKey, CalendarDayInfo> = {};
  if (ehGrade) {
    for (const d of analise.datas) diasDoCalendario[d] = { kind: "has" };
    for (const d of excluidas)
      diasDoCalendario[d] = { description: "tirada da grade" };
  }
  for (const c of analise.conflitos)
    diasDoCalendario[c.data] = { kind: "conflict" };

  const plano = planoDasDatas(form.plano, analise.datas);
  const semInternet = datasSemInternet({
    datas: analise.datas,
    planoDasAulas: plano,
  });

  const resumo: [string, string][] = [
    ["Disciplina", form.disciplina.trim()],
    [
      "Curso e período",
      [form.curso.trim(), form.periodo.trim()].filter(Boolean).join(" · "),
    ],
    ["Alunos", String(analise.alunos)],
    ["Tipo", ehGrade ? "Grade (toda semana)" : "Avulsa"],
    [
      "Quando",
      ehGrade
        ? `${capitalizar(diasDaGrade(analise.datas))}, ${rotuloDosHorarios(form.horarios)} · ${analise.datas.length} aulas`
        : `${formatShortDate(form.data)} · ${rotuloDosHorarios(form.horarios)}`,
    ],
    ...(ehGrade && excluidas.length > 0
      ? ([["Sem laboratório em", formatDateList(excluidas)]] as [
          string,
          string,
        ][])
      : []),
    [
      "Laboratório",
      analise.lab
        ? `${analise.lab.nome} · ${localDoLaboratorio(analise.lab)}`
        : "A definir pela coordenação",
    ],
    ["Projetor", form.projetor ? "Sim" : "Não"],
    ["Softwares", form.softwares.length ? form.softwares.join(", ") : "Nenhum"],
    [
      "Internet bloqueada",
      semInternet.length ? formatDateList(semInternet) : "Em nenhuma aula",
    ],
  ];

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
        <h1 className="text-page-title">Nova reserva</h1>
        <p className="mt-1 text-ink-muted">
          O sistema verifica conflitos antes de enviar à coordenação.
        </p>
      </div>

      {etapa === 0 ? (
        <div className="flex flex-wrap items-start gap-4">
          <Card className="min-w-0 flex-[1.6_1_560px]">
            <Passos etapas={ETAPAS} atual={0} />

            <div className="flex flex-col gap-2">
              <SegmentedControl
                aria-label="Tipo de reserva"
                options={[
                  { value: "avulsa", label: "Avulsa" },
                  { value: "grade", label: "Grade (toda semana)" },
                ]}
                value={form.tipo}
                onValueChange={(tipo) => mudar({ tipo })}
              />
              <p className="text-body-sm text-ink-muted">
                {ehGrade
                  ? `Repete toda semana até o fim do semestre, exceto feriados e recessos. Pedidos de grade até ${formatDayMonth(semestre.prazoGrade)}.`
                  : "Vale para uma única data."}
              </p>
              {ehGrade && !gradeAberta ? (
                <Alert variant="warning" icon={Info}>
                  <AlertTitle>Prazo da grade encerrado</AlertTitle>
                  <AlertDescription>
                    Os pedidos de grade deste semestre iam até{" "}
                    {formatDayMonth(semestre.prazoGrade)}. Agora só dá para
                    pedir reserva avulsa.
                  </AlertDescription>
                </Alert>
              ) : null}
            </div>

            <Divisor titulo="Turma" />
            <div className="grid gap-4 sm:grid-cols-2">
              <Campo rotulo="Disciplina" htmlFor="disciplina">
                <Input
                  id="disciplina"
                  value={form.disciplina}
                  onChange={(e) => mudar({ disciplina: e.target.value })}
                />
              </Campo>
              <Campo rotulo="Curso" htmlFor="curso">
                <Input
                  id="curso"
                  value={form.curso}
                  onChange={(e) => mudar({ curso: e.target.value })}
                />
              </Campo>
              <Campo rotulo="Período" htmlFor="periodo">
                <Input
                  id="periodo"
                  value={form.periodo}
                  onChange={(e) => mudar({ periodo: e.target.value })}
                />
              </Campo>
              <Campo
                rotulo="Número de alunos"
                htmlFor="alunos"
                erro={
                  analise.capacidadeExcedida
                    ? `O ${analise.lab!.nome} comporta ${analise.lab!.capacidade} alunos.`
                    : undefined
                }
              >
                <InputComIcone
                  id="alunos"
                  type="number"
                  inputMode="numeric"
                  min={0}
                  icone={Users}
                  value={form.alunos}
                  aria-invalid={analise.capacidadeExcedida || undefined}
                  onChange={(e) => mudar({ alunos: e.target.value })}
                />
              </Campo>
            </div>

            <Divisor titulo="Quando" />
            {ehGrade ? (
              <>
                <div className="flex flex-col gap-1.5">
                  <RotuloDeGrupo id="rotulo-dia">Dias da semana</RotuloDeGrupo>
                  <div
                    role="group"
                    aria-labelledby="rotulo-dia"
                    className="flex flex-wrap gap-2"
                  >
                    {DIAS.map((d) => {
                      const ativo = form.diasDaSemana.includes(d);
                      return (
                        <button
                          key={d}
                          type="button"
                          aria-pressed={ativo}
                          aria-label={`${WEEKDAYS_SHORT[d]}, ${WEEKDAYS_LONG[d]}`}
                          onClick={() =>
                            setForm((f) => ({
                              ...f,
                              ...alternarDiaDaSemana(f, d),
                            }))
                          }
                          className={cn(
                            "h-10 min-w-14 rounded-md border px-3 text-sm font-medium outline-none focus-visible:ring-3 focus-visible:ring-brand-soft",
                            ativo
                              ? "border-ink bg-ink text-on-ink"
                              : "border-border-strong bg-surface text-ink hover:bg-surface-muted",
                          )}
                        >
                          {WEEKDAYS_SHORT[d]}
                        </button>
                      );
                    })}
                  </div>
                  <span className="text-body-sm text-ink-muted">
                    Escolha mais de um se a turma usa o laboratório em dias
                    diferentes.
                  </span>
                </div>
                <SeletorDeHorarios
                  valor={form.horarios}
                  onAlternar={(h) =>
                    setForm((f) => ({ ...f, ...alternarHorario(f, h) }))
                  }
                />
                <div aria-live="polite" className="flex flex-col gap-1">
                  <p className="text-body-sm text-ink-muted">{periodo}</p>
                  {excluidas.length > 0 ? (
                    <p className="text-body-sm text-ink-muted">
                      Sem laboratório em {formatDateList(excluidas)}.{" "}
                      <button
                        type="button"
                        className="rounded-sm font-medium text-brand underline-offset-2 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-brand-soft"
                        onClick={() => mudar({ datasExcluidas: [] })}
                      >
                        Devolver todas
                      </button>
                    </p>
                  ) : form.diasDaSemana.length > 0 ? (
                    <p className="text-body-sm text-ink-muted">
                      Não vai usar o laboratório em alguma semana? Clique na
                      data no calendário para tirá-la da grade.
                    </p>
                  ) : null}
                </div>
              </>
            ) : (
              <div className="flex flex-wrap items-end gap-4">
                <Campo
                  rotulo="Data"
                  htmlFor="data"
                  className="flex-[1_1_220px]"
                >
                  <Select
                    value={form.data}
                    onValueChange={(data) => {
                      mudar({ data });
                      setMes({
                        year: parseDateKey(data).getFullYear(),
                        month: monthOf(data),
                      });
                    }}
                  >
                    <SelectTrigger id="data">
                      <CalendarDays
                        aria-hidden="true"
                        className="text-ink-muted"
                      />
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {datasAvulsas.map((d) => (
                        <SelectItem key={d} value={d}>
                          {formatShortDate(d)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Campo>
              </div>
            )}
            {!ehGrade ? (
              <SeletorDeHorarios
                valor={form.horarios}
                onAlternar={(h) =>
                  setForm((f) => ({ ...f, ...alternarHorario(f, h) }))
                }
              />
            ) : null}

            {analise.datas.length > 0 && form.horarios.length > 0 ? (
              <PlanejarAulas
                datas={analise.datas}
                plano={form.plano}
                onMudar={mudarPlano}
              />
            ) : null}

            <Divisor titulo="Laboratório e preferências" />
            <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
              {form.administradorEscolhe ? (
                <div className="flex min-w-0 flex-[1_1_260px] flex-col gap-1.5">
                  <RotuloDeGrupo>Laboratório</RotuloDeGrupo>
                  <p className="flex h-11 items-center rounded-md bg-surface-muted px-3 text-ink-muted">
                    Escolhido pela coordenação
                  </p>
                </div>
              ) : (
                <Campo
                  rotulo="Laboratório"
                  htmlFor="laboratorio"
                  className="flex-[1_1_260px]"
                >
                  <Select
                    value={form.labId}
                    onValueChange={(labId) => mudar({ labId })}
                  >
                    <SelectTrigger id="laboratorio">
                      <Monitor aria-hidden="true" className="text-ink-muted" />
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {dados.laboratorios.map((l) => (
                        <SelectItem key={l.id} value={l.id}>
                          {l.nome} · {l.capacidade} lugares
                          {l.projetor ? " · projetor" : ""}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Campo>
              )}
              <div className="flex flex-col gap-2 pb-2.5">
                <label className="flex cursor-pointer items-center gap-2 text-sm">
                  <Checkbox
                    checked={form.projetor}
                    onCheckedChange={(v) => mudar({ projetor: v === true })}
                  />
                  Precisa de projetor
                </label>
                <label className="flex cursor-pointer items-center gap-2 text-sm">
                  <Checkbox
                    checked={form.administradorEscolhe}
                    onCheckedChange={(v) =>
                      mudar({ administradorEscolhe: v === true })
                    }
                  />
                  Deixar a coordenação escolher
                </label>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <span id="rotulo-softwares" className="text-label text-ink-muted">
                Softwares necessários
              </span>
              <ul
                aria-labelledby="rotulo-softwares"
                className="flex flex-wrap gap-2"
              >
                {softwares.map((nome) => (
                  <li key={nome}>
                    <ChipToggle
                      ativo={form.softwares.includes(nome)}
                      onClick={() => alternarSoftware(nome)}
                    >
                      {nome}
                    </ChipToggle>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-2 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
              <Button asChild variant="ghost">
                <Link href="/laboratorios">Cancelar</Link>
              </Button>
              <div className="flex flex-wrap items-center justify-end gap-3">
                {analise.motivoDoBloqueio ? (
                  <span className="text-body-sm text-ink-muted">
                    {analise.motivoDoBloqueio}
                  </span>
                ) : null}
                <Button disabled={!analise.valido} onClick={() => setEtapa(1)}>
                  Continuar para revisão
                </Button>
              </div>
            </div>
          </Card>

          <Card className="min-w-0 flex-[1_1_360px]">
            <CardHeader>
              <CardTitle>Verificação de conflitos</CardTitle>
            </CardHeader>

            {analise.conflitos.length > 0 ? (
              <Alert variant="danger">
                <AlertTitle>{tituloDoConflito(form, analise)}</AlertTitle>
                <AlertDescription>
                  {textoDoConflito(form, analise)}
                </AlertDescription>
              </Alert>
            ) : analise.lab && analise.datas.length > 0 ? (
              <Alert variant="success">
                <AlertTitle>Nenhum conflito</AlertTitle>
                <AlertDescription>
                  {textoSemConflito(form, analise)}
                </AlertDescription>
              </Alert>
            ) : null}
            {form.administradorEscolhe ? (
              <Alert variant="info">
                <AlertTitle>Escolha da coordenação</AlertTitle>
                <AlertDescription>
                  Ela vai atribuir um laboratório livre que comporte a turma.
                </AlertDescription>
              </Alert>
            ) : null}
            {analise.softwaresFaltando.length > 0 ? (
              <Alert variant="warning" icon={Info}>
                <AlertTitle>Software não instalado</AlertTitle>
                <AlertDescription>
                  {textoDeSoftwareFaltando(analise)}
                </AlertDescription>
              </Alert>
            ) : null}

            <div className="flex items-center justify-between gap-2">
              <h3 className="text-subtitle" aria-live="polite">
                {formatMonthYear(mes.year, mes.month)}
              </h3>
              <div className="flex gap-1">
                <Button
                  variant="subtle"
                  size="icon"
                  aria-label="Mês anterior"
                  disabled={
                    mes.month === monthOf(agora.data) && mes.year === 2026
                  }
                  onClick={() => setMes(addMonths(mes.year, mes.month, -1))}
                >
                  <ChevronLeft />
                </Button>
                <Button
                  variant="subtle"
                  size="icon"
                  aria-label="Próximo mês"
                  disabled={
                    mes.month === monthOf(semestre.fim) && mes.year === 2026
                  }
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
              selected={ehGrade ? undefined : form.data}
              days={diasDoCalendario}
              offDates={dados.feriados}
              minDate={ehGrade ? inicio : datasAvulsas[0]}
              maxDate={semestre.fim}
              showCaption={false}
              onSelect={escolherNoCalendario}
              legend={[
                { swatch: "has", label: "Suas aulas" },
                ...(ehGrade
                  ? []
                  : [{ swatch: "selected" as const, label: "Data escolhida" }]),
                { swatch: "conflict", label: "Conflito" },
                { swatch: "off", label: "Sem aula" },
              ]}
            />
            {ehGrade ? (
              <p className="text-body-sm text-ink-muted">
                Clique numa aula para tirá-la da grade, ou num dia de outra
                semana para acrescentar esse dia. O semestre termina em{" "}
                {formatDayMonth(semestre.fim)}.
              </p>
            ) : null}

            {analise.alternativas.length > 0 ? (
              <div className="flex flex-col gap-2">
                <h3 className="text-subtitle">{tituloDasAlternativas(form)}</h3>
                <ul className="flex flex-col gap-2">
                  {analise.alternativas.map((lab) => (
                    <li
                      key={lab.id}
                      className="flex items-center gap-3 rounded-md border border-border p-3"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium">
                          {lab.nome} · {lab.capacidade} lugares
                        </p>
                        <p className="truncate text-xs text-ink-muted">
                          {localDoLaboratorio(lab)}
                          {lab.projetor ? " · Projetor" : ""} ·{" "}
                          {lab.softwares.slice(0, 2).join(", ")}
                        </p>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          mudar({ labId: lab.id });
                          toast(`${lab.nome} selecionado`);
                        }}
                      >
                        Usar este
                      </Button>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </Card>
        </div>
      ) : etapa === 1 ? (
        <Card className="max-w-3xl">
          <Passos etapas={ETAPAS} atual={1} />
          <h2
            ref={tituloRef}
            tabIndex={-1}
            className="text-card-title outline-none"
          >
            Confira antes de enviar
          </h2>
          <dl>
            {resumo.map(([rotulo, valor]) => (
              <div
                key={rotulo}
                className="flex justify-between gap-4 border-t border-border py-2.5 text-sm"
              >
                <dt className="text-ink-muted">{rotulo}</dt>
                <dd className="text-right">{valor}</dd>
              </div>
            ))}
          </dl>
          <PlanoDasAulas
            solicitacao={{ datas: analise.datas, planoDasAulas: plano }}
          />
          <Alert variant="info" icon={Info}>
            <AlertDescription>
              A coordenação recebe a solicitação e você é avisado por e-mail e
              aqui no sistema quando ela for respondida.
            </AlertDescription>
          </Alert>
          <div className="flex flex-wrap justify-end gap-3">
            <Button variant="outline" onClick={() => setEtapa(0)}>
              Voltar e editar
            </Button>
            <Button onClick={enviar}>
              <Check aria-hidden="true" />
              Enviar solicitação
            </Button>
          </div>
        </Card>
      ) : (
        <Card className="max-w-3xl items-center gap-4 px-6 py-12 text-center">
          <Passos etapas={ETAPAS} atual={2} className="justify-center" />
          <span
            aria-hidden="true"
            className="inline-flex size-14 items-center justify-center rounded-full bg-success-soft text-success"
          >
            <Check className="size-7" />
          </span>
          <h2
            ref={tituloRef}
            tabIndex={-1}
            className="text-card-title outline-none"
          >
            Solicitação enviada
          </h2>
          <p className="max-w-md text-ink-muted">
            {form.disciplina.trim()} foi enviada com status Pendente. Você será
            avisado quando a coordenação aprovar ou negar.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Button asChild>
              <Link href="/minhas-reservas">Ver em Minhas reservas</Link>
            </Button>
            <Button variant="outline" onClick={refazer}>
              Fazer outra reserva
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
}

/** Um ou mais horários; seguidos, viram uma aula longa (ex.: 18h45–22h15). */
function SeletorDeHorarios({
  valor,
  onAlternar,
}: {
  valor: number[];
  onAlternar: (horario: number) => void;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <RotuloDeGrupo id="rotulo-horarios">Horários</RotuloDeGrupo>
      <ul aria-labelledby="rotulo-horarios" className="flex flex-wrap gap-2">
        {HORARIOS.map((_, i) => (
          <li key={i}>
            <ChipToggle ativo={valor.includes(i)} onClick={() => onAlternar(i)}>
              {rotuloDoHorario(i)}
            </ChipToggle>
          </li>
        ))}
      </ul>
      <span className="text-body-sm text-ink-muted" aria-live="polite">
        {valor.length > 1
          ? `Aula de ${rotuloDosHorarios(valor)}.`
          : "Marque dois horários seguidos para uma aula longa, como 18h45–22h15."}
      </span>
    </div>
  );
}

/**
 * Plano opcional de cada aula, como a planilha de grade: título, objetivo e
 * se é avaliação com a internet bloqueada.
 */
function PlanejarAulas({
  datas,
  plano,
  onMudar,
}: {
  datas: DateKey[];
  plano: Record<DateKey, PlanoDaAula>;
  onMudar: (data: DateKey, mudancas: PlanoDaAula) => void;
}) {
  const preenchidas = planoDasDatas(plano, datas);
  const total = Object.keys(preenchidas ?? {}).length;
  const avaliacoes = datasSemInternet({ datas, planoDasAulas: preenchidas });

  return (
    <details className="group rounded-md border border-border">
      <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-2 rounded-md p-3 outline-none focus-visible:ring-3 focus-visible:ring-brand-soft [&::-webkit-details-marker]:hidden">
        <span className="flex items-center gap-2">
          <ChevronRight
            aria-hidden="true"
            className="size-4 transition-transform group-open:rotate-90"
          />
          <span className="text-subtitle">Plano das aulas (opcional)</span>
        </span>
        <span className="text-body-sm text-ink-muted">
          {total} de {datas.length} {datas.length === 1 ? "aula" : "aulas"}
          {avaliacoes.length > 0 ? ` · ${avaliacoes.length} sem internet` : ""}
        </span>
      </summary>
      <div className="flex flex-col border-t border-border px-3 pb-3">
        <p className="py-2 text-body-sm text-ink-muted">
          Ajuda o técnico a preparar o laboratório. Marque as avaliações para
          ele bloquear a internet.
        </p>
        <ul className="flex flex-col">
          {datas.map((data) => {
            const aula = plano[data] ?? {};
            const rotulo = formatShortDate(data);
            return (
              <li
                key={data}
                className="flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-border py-3 first:border-t-0"
              >
                <span className="w-24 flex-none text-sm font-medium">
                  {rotulo}
                </span>
                <Input
                  aria-label={`Título da aula de ${rotulo}`}
                  placeholder="Título da aula"
                  value={aula.titulo ?? ""}
                  onChange={(e) => onMudar(data, { titulo: e.target.value })}
                  className="min-w-0 flex-[1_1_180px]"
                />
                <Input
                  aria-label={`Objetivo da aula de ${rotulo}`}
                  placeholder="Objetivo"
                  value={aula.objetivo ?? ""}
                  onChange={(e) => onMudar(data, { objetivo: e.target.value })}
                  className="min-w-0 flex-[1_1_180px]"
                />
                <label className="flex cursor-pointer items-center gap-2 text-sm whitespace-nowrap">
                  <Checkbox
                    checked={!!aula.semInternet}
                    onCheckedChange={(v) =>
                      onMudar(data, { semInternet: v === true })
                    }
                    aria-label={`Avaliação sem internet em ${rotulo}`}
                  />
                  <WifiOff
                    aria-hidden="true"
                    className="size-4 text-ink-muted"
                  />
                  Avaliação
                </label>
              </li>
            );
          })}
        </ul>
      </div>
    </details>
  );
}
