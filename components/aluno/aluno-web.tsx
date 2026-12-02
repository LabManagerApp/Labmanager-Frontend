"use client";

import * as React from "react";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Info,
  MapPin,
  Search,
} from "lucide-react";
import { toast } from "sonner";

import { Campo, InputComIcone, RotuloDeGrupo } from "@/components/campo";
import { LabCard } from "@/components/lab-card";
import { SegmentedControl } from "@/components/segmented-control";
import { Kpi } from "@/components/stat";
import { StatusBadge, Chip } from "@/components/status-badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { WeekGrid, type WeekCell } from "@/components/week-grid";
import {
  andaresDosLaboratorios,
  localDoLaboratorio,
  nomeDoAndar,
} from "@/lib/domain/local";
import {
  addDays,
  formatShortDate,
  formatWeekRange,
  startOfWeek,
  weekdays,
  type DateKey,
} from "@/lib/date";
import {
  contarLivres,
  filtrarDisponibilidade,
  SEM_FILTRO,
  temFiltro,
  type FiltroDeDisponibilidade,
} from "@/lib/domain/disponibilidade";
import { inicioDoHorario, rotuloDoHorario } from "@/lib/domain/horarios";
import {
  useAgora,
  useDadosAgenda,
  useDiasLetivos,
  useEventosDoLaboratorio,
  useLaboratorios,
  useStatusDosLaboratorios,
  useUsuarioDemo,
  useSemestre,
} from "@/lib/services";

import { HORARIOS_DA_GRADE, TIPO_DO_EVENTO } from "@/components/horarios";

/** Quantas semanas a grade deixa voltar e avançar a partir da semana de hoje. */
const SEMANAS_ATRAS = 2;
const SEMANAS_ADIANTE = 4;

const LEGENDA_DA_GRADE = [
  { swatch: "grade", label: "Aula de grade" },
  { swatch: "avulsa", label: "Evento avulso" },
  { swatch: "maintenance", label: "Manutenção" },
] as const;

function Dica() {
  return (
    <Alert variant="info" icon={Info}>
      <AlertDescription>
        Alunos podem usar laboratórios livres para estudar. Para reservar, fale
        com um professor.
      </AlertDescription>
    </Alert>
  );
}

/** Versão web (a partir de 768px) da tela do aluno. */
export function AlunoWeb() {
  const agora = useAgora();
  const usuario = useUsuarioDemo("aluno");
  const laboratorios = useLaboratorios();
  const { feriados } = useDadosAgenda();
  const semestre = useSemestre();
  const dias = useDiasLetivos("2026-11-09", semestre.fim);
  const horarioDeAgora = agora.horario ?? 2;

  const [dia, setDia] = React.useState<DateKey>(agora.data);
  const [horario, setHorario] = React.useState(horarioDeAgora);
  const [filtro, setFiltro] =
    React.useState<FiltroDeDisponibilidade>(SEM_FILTRO);
  const [labId, setLabId] = React.useState("lab-03");
  const [semana, setSemana] = React.useState(0);

  const todos = useStatusDosLaboratorios(dia, horario);
  const lista = filtrarDisponibilidade(todos, filtro);
  const livres = contarLivres(todos);
  const selecionado = todos.find((i) => i.lab.id === labId) ?? todos[0];

  const segunda = addDays(startOfWeek(agora.data), semana * 7);
  const diasDaSemana = weekdays(segunda);
  const eventos = useEventosDoLaboratorio(selecionado.lab.id, diasDaSemana, {
    pendentes: false,
  });

  const ehAgora = dia === agora.data && horario === horarioDeAgora;
  const quando = `${ehAgora ? "Agora · " : ""}${formatShortDate(dia)} · ${rotuloDoHorario(horario)}`;
  const primeiroNome = usuario.nome.split(" ")[0];

  function escolherNaGrade({ date, slot }: WeekCell) {
    if (!dias.includes(date)) return;
    setDia(date);
    setHorario(slot);
    toast(`Mostrando ${formatShortDate(date)} às ${inicioDoHorario(slot)}`);
  }

  function escolherLab(id: string) {
    setLabId(id);
    document.getElementById("grade")?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <div className="flex flex-col gap-6 pt-4 md:pt-8">
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <div>
          <h1 className="text-page-title">Olá, {primeiroNome}</h1>
          <p className="mt-1 text-ink-muted">
            Veja quais laboratórios estão livres para estudar e onde está cada
            aula.
          </p>
        </div>
        <div aria-live="polite">
          <Kpi
            value={livres}
            unit={` de ${laboratorios.length}`}
            label={`laboratórios livres · ${quando}`}
          />
        </div>
      </div>

      <Card aria-label="Filtros">
        <div className="flex flex-wrap items-end gap-4">
          <Campo rotulo="Dia" htmlFor="filtro-dia" className="flex-[1_1_200px]">
            <Select value={dia} onValueChange={setDia}>
              <SelectTrigger id="filtro-dia">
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

          <div className="flex min-w-0 flex-[2_1_420px] flex-col gap-1.5">
            <RotuloDeGrupo id="rotulo-horario">Horário</RotuloDeGrupo>
            <SegmentedControl
              aria-label="Horário"
              options={HORARIOS_DA_GRADE.map((h, i) => ({
                value: String(i),
                label: `${h.start}${i === horarioDeAgora && dia === agora.data ? " · agora" : ""}`,
              }))}
              value={String(horario)}
              onValueChange={(v) => setHorario(Number(v))}
            />
          </div>

          <Campo
            rotulo="Andar"
            htmlFor="filtro-andar"
            className="flex-[1_1_170px]"
          >
            <Select
              value={filtro.andar}
              onValueChange={(andar) => setFiltro({ ...filtro, andar })}
            >
              <SelectTrigger id="filtro-andar">
                <MapPin aria-hidden="true" className="text-ink-muted" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">Todos os andares</SelectItem>
                {andaresDosLaboratorios(laboratorios).map((a) => (
                  <SelectItem key={a} value={String(a)}>
                    {nomeDoAndar(a)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Campo>
        </div>

        <div className="flex flex-wrap items-end gap-4">
          <div className="min-w-0 flex-[2_1_320px]">
            <label htmlFor="busca" className="sr-only">
              Buscar laboratório, disciplina ou professor
            </label>
            <InputComIcone
              id="busca"
              type="search"
              icone={Search}
              placeholder="Buscar laboratório, disciplina ou professor"
              value={filtro.busca}
              onChange={(e) => setFiltro({ ...filtro, busca: e.target.value })}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <RotuloDeGrupo>Mostrar</RotuloDeGrupo>
            <SegmentedControl
              aria-label="Mostrar"
              options={[
                { value: "todos", label: "Todos" },
                { value: "livres", label: "Livres" },
                { value: "ocupados", label: "Ocupados" },
              ]}
              value={filtro.situacao}
              onValueChange={(situacao) => setFiltro({ ...filtro, situacao })}
            />
          </div>
          {temFiltro(filtro) ? (
            <Button
              variant="ghost"
              size="lg"
              className="h-11"
              onClick={() => setFiltro(SEM_FILTRO)}
            >
              Limpar filtros
            </Button>
          ) : null}
        </div>
      </Card>

      <section
        id="labs"
        aria-labelledby="titulo-labs"
        className="flex scroll-mt-6 flex-col gap-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="titulo-labs" className="text-card-title" aria-live="polite">
            {lista.length} {lista.length === 1 ? "laboratório" : "laboratórios"}
          </h2>
          <span className="text-body-sm text-ink-muted">
            Clique em um laboratório para ver a grade da semana
          </span>
        </div>

        {lista.length > 0 ? (
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-4">
            {lista.map(({ lab, status }) => (
              <li key={lab.id} className="flex">
                <LabCard
                  className="flex-1"
                  name={lab.nome}
                  capacity={lab.capacidade}
                  location={localDoLaboratorio(lab)}
                  hasProjector={lab.projetor}
                  software={lab.softwares}
                  availability={{
                    state: status.estado,
                    detail: status.detalhe,
                  }}
                  selected={lab.id === selecionado.lab.id}
                  onSelect={() => escolherLab(lab.id)}
                />
              </li>
            ))}
          </ul>
        ) : (
          <Card className="items-center gap-2 px-6 py-12 text-center">
            <Search aria-hidden="true" className="size-6 text-ink-muted" />
            <h3 className="text-subtitle">Nenhum laboratório encontrado</h3>
            <p className="text-ink-muted">
              Tente outro horário, andar ou termo de busca.
            </p>
            <Button variant="outline" onClick={() => setFiltro(SEM_FILTRO)}>
              Limpar filtros
            </Button>
          </Card>
        )}
      </section>

      <section
        id="grade"
        aria-label="Grade da semana"
        className="flex scroll-mt-6 flex-wrap items-start gap-4"
      >
        <Card className="min-w-0 flex-[3_1_640px]">
          <CardHeader>
            <div>
              <CardTitle>Grade da semana · {selecionado.lab.nome}</CardTitle>
              <p className="text-body-sm text-ink-muted" aria-live="polite">
                {formatWeekRange(segunda)}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="subtle"
                size="icon"
                className="size-11"
                aria-label="Semana anterior"
                disabled={semana <= -SEMANAS_ATRAS}
                onClick={() => setSemana(semana - 1)}
              >
                <ChevronLeft />
              </Button>
              <Button
                variant="outline"
                className="h-11 px-[18px]"
                onClick={() => setSemana(0)}
              >
                Esta semana
              </Button>
              <Button
                variant="subtle"
                size="icon"
                className="size-11"
                aria-label="Próxima semana"
                disabled={semana >= SEMANAS_ADIANTE}
                onClick={() => setSemana(semana + 1)}
              >
                <ChevronRight />
              </Button>
            </div>
          </CardHeader>

          <WeekGrid
            key={semana}
            days={diasDaSemana}
            slots={HORARIOS_DA_GRADE}
            events={eventos.map((e) => ({
              date: e.data,
              slot: e.horario,
              kind: TIPO_DO_EVENTO[e.tipo],
              title: e.titulo,
              subtitle: e.subtitulo,
            }))}
            today={agora.data}
            offDates={feriados}
            selected={{ date: dia, slot: horario }}
            onSelect={escolherNaGrade}
            caption={`Ocupação do ${selecionado.lab.nome}, ${formatWeekRange(segunda)}`}
            legend={[...LEGENDA_DA_GRADE]}
          />
          <p className="text-body-sm text-ink-muted">
            Clique em um horário para ver quais laboratórios estão livres nele.
          </p>
        </Card>

        <Card className="min-w-0 flex-[1_1_320px]">
          <CardHeader className="flex-nowrap">
            <CardTitle>{selecionado.lab.nome}</CardTitle>
            <StatusBadge status={selecionado.status.estado} />
          </CardHeader>
          <p
            className={
              selecionado.status.estado === "livre"
                ? "text-sm text-success"
                : selecionado.status.estado === "manutencao"
                  ? "text-sm text-warning"
                  : "text-sm text-ink-muted"
            }
          >
            {selecionado.status.detalhe}
          </p>
          <dl>
            {[
              ["Localização", localDoLaboratorio(selecionado.lab)],
              ["Capacidade", `${selecionado.lab.capacidade} lugares`],
              ["Projetor", selecionado.lab.projetor ? "Sim" : "Não"],
              [
                "Horário consultado",
                `${formatShortDate(dia)} · ${inicioDoHorario(horario)}`,
              ],
            ].map(([rotulo, valor]) => (
              <div
                key={rotulo}
                className="flex justify-between gap-4 border-t border-border py-2.5 text-sm"
              >
                <dt className="text-ink-muted">{rotulo}</dt>
                <dd className="text-right">{valor}</dd>
              </div>
            ))}
          </dl>
          <div className="flex flex-col gap-2">
            <h3 className="text-label text-ink-muted">Softwares instalados</h3>
            <ul className="flex flex-wrap gap-1.5">
              {selecionado.lab.softwares.map((s) => (
                <li key={s}>
                  <Chip>{s}</Chip>
                </li>
              ))}
            </ul>
          </div>
          <Dica />
        </Card>
      </section>
    </div>
  );
}
