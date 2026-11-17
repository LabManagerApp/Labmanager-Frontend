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
  Clock,
  Info,
  Monitor,
  Users,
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
import { HORARIOS, rotuloDoHorario } from "@/lib/domain/horarios";
import { todosOsSoftwares } from "@/lib/domain/laboratorios";
import {
  analisarReserva,
  datasParaAvulsa,
  escolhasDaUrl,
  formularioInicial,
  inicioDaGrade,
  montarSolicitacao,
  textoDeSoftwareFaltando,
  textoDoConflito,
  textoSemConflito,
  tituloDasAlternativas,
  tituloDoConflito,
  type FormularioDeReserva,
} from "@/lib/domain/reserva";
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
    () => ({ agora, fimDoSemestre: semestre.fim as DateKey }),
    [agora, semestre.fim],
  );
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
      mudar({ diaDaSemana: (parseDateKey(data).getDay() + 6) % 7 });
    } else {
      mudar({ data });
    }
  }

  function enviar() {
    acoes.criarSolicitacao(montarSolicitacao(form, analise, professor.id));
    toast("Solicitação enviada ao administrador");
    setEtapa(2);
  }

  function refazer() {
    setForm(formularioInicial(ctx));
    setMes({ year: 2026, month: 11 });
    setEtapa(0);
  }

  const periodo = ehGrade
    ? `Toda ${WEEKDAYS_LONG[form.diaDaSemana]} de ${formatDayMonth(inicio)} a ${formatDayMonth(semestre.fim as DateKey)} · ${analise.datas.length} ${analise.datas.length === 1 ? "aula" : "aulas"} (${formatDateList(analise.datas)})`
    : "";

  const diasDoCalendario: Record<DateKey, CalendarDayInfo> = {};
  if (ehGrade) {
    for (const d of analise.datas) diasDoCalendario[d] = { kind: "has" };
  }
  for (const c of analise.conflitos)
    diasDoCalendario[c.data] = { kind: "conflict" };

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
        ? `${capitalizar(WEEKDAYS_LONG[form.diaDaSemana])}s, ${rotuloDoHorario(form.horario)} · ${analise.datas.length} aulas`
        : `${formatShortDate(form.data)} · ${rotuloDoHorario(form.horario)}`,
    ],
    [
      "Laboratório",
      analise.lab
        ? `${analise.lab.nome} · ${analise.lab.local}`
        : "A definir pelo administrador",
    ],
    ["Projetor", form.projetor ? "Sim" : "Não"],
    ["Softwares", form.softwares.length ? form.softwares.join(", ") : "Nenhum"],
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
          O sistema verifica conflitos antes de enviar ao administrador.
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
                  ? "Repete toda semana até o fim do semestre, exceto feriados e recessos."
                  : "Vale para uma única data."}
              </p>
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
                <div className="flex flex-wrap items-end gap-4">
                  <div className="flex flex-col gap-1.5">
                    <RotuloDeGrupo id="rotulo-dia">Dia da semana</RotuloDeGrupo>
                    <div
                      role="group"
                      aria-labelledby="rotulo-dia"
                      className="flex flex-wrap gap-2"
                    >
                      {DIAS.map((d) => (
                        <button
                          key={d}
                          type="button"
                          aria-pressed={form.diaDaSemana === d}
                          aria-label={`${WEEKDAYS_SHORT[d]}, ${WEEKDAYS_LONG[d]}`}
                          onClick={() => mudar({ diaDaSemana: d })}
                          className={cn(
                            "h-10 min-w-14 rounded-md border px-3 text-sm font-medium outline-none focus-visible:ring-3 focus-visible:ring-brand-soft",
                            form.diaDaSemana === d
                              ? "border-ink bg-ink text-on-ink"
                              : "border-border-strong bg-surface text-ink hover:bg-surface-muted",
                          )}
                        >
                          {WEEKDAYS_SHORT[d]}
                        </button>
                      ))}
                    </div>
                  </div>
                  <Campo
                    rotulo="Horário"
                    htmlFor="horario"
                    className="flex-[1_1_200px]"
                  >
                    <SeletorDeHorario
                      valor={form.horario}
                      onChange={(horario) => mudar({ horario })}
                    />
                  </Campo>
                </div>
                <p className="text-body-sm text-ink-muted" aria-live="polite">
                  {periodo}
                </p>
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
                <Campo
                  rotulo="Horário"
                  htmlFor="horario"
                  className="flex-[1_1_200px]"
                >
                  <SeletorDeHorario
                    valor={form.horario}
                    onChange={(horario) => mudar({ horario })}
                  />
                </Campo>
              </div>
            )}

            <Divisor titulo="Laboratório e preferências" />
            <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
              {form.administradorEscolhe ? (
                <div className="flex min-w-0 flex-[1_1_260px] flex-col gap-1.5">
                  <RotuloDeGrupo>Laboratório</RotuloDeGrupo>
                  <p className="flex h-11 items-center rounded-md bg-surface-muted px-3 text-ink-muted">
                    Escolhido pelo administrador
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
                  Deixar o administrador escolher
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
                <AlertTitle>Escolha do administrador</AlertTitle>
                <AlertDescription>
                  Ele vai atribuir um laboratório livre que comporte a turma.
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
                    mes.month === monthOf(semestre.fim as DateKey) &&
                    mes.year === 2026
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
              showCaption={false}
              onSelect={escolherNoCalendario}
              legend={[
                { swatch: "has", label: "Suas aulas" },
                { swatch: "selected", label: "Data escolhida" },
                { swatch: "conflict", label: "Conflito" },
                { swatch: "off", label: "Sem aula" },
              ]}
            />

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
                          {lab.local}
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
          <Alert variant="info" icon={Info}>
            <AlertDescription>
              O administrador recebe a solicitação e você é avisado por e-mail e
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
            avisado quando o administrador aprovar ou negar.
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

function SeletorDeHorario({
  valor,
  onChange,
}: {
  valor: number;
  onChange: (horario: number) => void;
}) {
  return (
    <Select value={String(valor)} onValueChange={(v) => onChange(Number(v))}>
      <SelectTrigger id="horario">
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
  );
}
