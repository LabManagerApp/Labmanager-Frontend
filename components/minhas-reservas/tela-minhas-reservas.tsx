"use client";

import * as React from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { cn } from "cn";

import { PlanoDasAulas } from "@/components/plano-das-aulas";
import { StatusBadge, type Status } from "@/components/status-badge";
import { StatTile } from "@/components/stat";
import {
  Principal,
  Tabela,
  TabelaCabecalho,
  TabelaCelula,
  TabelaCorpo,
  TabelaLinha,
  TabelaTitulo,
} from "@/components/tabela";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { localDoLaboratorio } from "@/lib/domain/local";
import {
  dayOf,
  formatDayMonth,
  WEEKDAYS_SHORT,
  weekdayIndex,
  type DateKey,
} from "@/lib/date";
import { rotuloDosHorarios } from "@/lib/domain/horarios";
import { linkDeNovaReserva } from "@/lib/domain/reserva";
import {
  ABAS_DE_STATUS,
  contarPorStatus,
  historicoDaSolicitacao,
  laboratorioDaSolicitacao,
  opcoesDeCancelamento,
  periodoDaSolicitacao,
  quandoDaSolicitacao,
  recursosDaSolicitacao,
} from "@/lib/domain/minhas-reservas";
import type { Solicitacao, StatusSolicitacao } from "@/lib/domain/tipos";
import {
  useAcoes,
  useAgora,
  useDadosAgenda,
  useSolicitacoesDoProfessor,
  useUsuarioDemo,
} from "@/lib/services";

const STATUS_DO_BADGE: Record<StatusSolicitacao, Status> = {
  pendente: "pendente",
  aprovada: "aprovada",
  negada: "negada",
  cancelada: "cancelada",
};

type Confirmacao = "uma" | "todas" | "avulsa" | "solicitacao" | null;

function diaCurto(data: DateKey) {
  return `${WEEKDAYS_SHORT[weekdayIndex(data)]} ${dayOf(data)}`;
}

/** Minhas reservas: acompanhar cada pedido e cancelar dentro do prazo de 24 horas. */
export function TelaMinhasReservas() {
  const agora = useAgora();
  const dados = useDadosAgenda();
  const professor = useUsuarioDemo("professor");
  const solicitacoes = useSolicitacoesDoProfessor(professor.id);
  const acoes = useAcoes();

  const [aba, setAba] =
    React.useState<(typeof ABAS_DE_STATUS)[number]["valor"]>("todas");
  const [escolhidaId, setEscolhidaId] = React.useState<string | null>(null);
  const [confirmacao, setConfirmacao] = React.useState<Confirmacao>(null);

  const selecionada: Solicitacao | undefined =
    solicitacoes.find((s) => s.id === escolhidaId) ?? solicitacoes[0];

  function escolher(id: string) {
    setEscolhidaId(id);
    setConfirmacao(null);
  }

  function executar(acao: () => void, mensagem: string) {
    try {
      acao();
      toast(mensagem);
    } catch (erro) {
      toast(
        erro instanceof Error ? erro.message : "Não foi possível cancelar.",
      );
    }
    setConfirmacao(null);
  }

  return (
    <div className="flex flex-col gap-6 pt-4 md:pt-8">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
        <div>
          <h1 className="text-page-title">Minhas reservas</h1>
          <p className="mt-1 text-ink-muted">
            Acompanhe o status de cada pedido e cancele dentro do prazo.
          </p>
        </div>
        <Button asChild variant="brand" size="lg" className="h-11">
          <Link href={linkDeNovaReserva()}>
            <Plus aria-hidden="true" />
            Nova reserva
          </Link>
        </Button>
      </div>

      {solicitacoes.length === 0 || !selecionada ? (
        <Card className="items-center gap-2 px-6 py-12 text-center">
          <h2 className="text-subtitle">
            Você ainda não pediu nenhuma reserva
          </h2>
          <p className="text-ink-muted">
            Peça um laboratório para uma data ou para a semana toda.
          </p>
          <Button asChild>
            <Link href={linkDeNovaReserva()}>Nova reserva</Link>
          </Button>
        </Card>
      ) : (
        <div className="flex flex-wrap items-start gap-4">
          <Card className="min-w-0 flex-[2.2_1_640px]">
            <Tabs value={aba} onValueChange={(v) => setAba(v as typeof aba)}>
              <TabsList aria-label="Filtrar por status">
                {ABAS_DE_STATUS.map((a) => (
                  <TabsTrigger key={a.valor} value={a.valor}>
                    {a.rotulo} · {contarPorStatus(solicitacoes, a.valor)}
                  </TabsTrigger>
                ))}
              </TabsList>
              {ABAS_DE_STATUS.map((a) => {
                const linhas = solicitacoes.filter(
                  (s) => a.valor === "todas" || s.status === a.valor,
                );
                return (
                  <TabsContent key={a.valor} value={a.valor}>
                    {linhas.length === 0 ? (
                      <p className="py-6 text-center text-ink-muted">
                        Nenhuma reserva com esse status.
                      </p>
                    ) : (
                      <Tabela
                        aria-label={`Reservas: ${a.rotulo.toLowerCase()}`}
                      >
                        <TabelaCabecalho>
                          <tr>
                            <TabelaTitulo>Disciplina</TabelaTitulo>
                            <TabelaTitulo>Laboratório</TabelaTitulo>
                            <TabelaTitulo>Quando</TabelaTitulo>
                            <TabelaTitulo>Tipo</TabelaTitulo>
                            <TabelaTitulo>Status</TabelaTitulo>
                            <TabelaTitulo>
                              <span className="sr-only">Ações</span>
                            </TabelaTitulo>
                          </tr>
                        </TabelaCabecalho>
                        <TabelaCorpo>
                          {linhas.map((s) => {
                            const aberta = s.id === selecionada.id;
                            const lab = laboratorioDaSolicitacao(dados, s);
                            return (
                              <TabelaLinha
                                key={s.id}
                                className={cn(
                                  aberta &&
                                    "bg-brand-softer max-md:border-brand",
                                )}
                              >
                                <TabelaCelula>
                                  <Principal
                                    titulo={s.disciplina}
                                    detalhe={`${s.curso} · ${s.alunos} alunos`}
                                  />
                                </TabelaCelula>
                                <TabelaCelula rotulo="Laboratório">
                                  {lab?.nome ?? "A definir"}
                                </TabelaCelula>
                                <TabelaCelula rotulo="Quando">
                                  <Principal
                                    className="max-md:items-end"
                                    titulo={quandoDaSolicitacao(s)}
                                    detalhe={periodoDaSolicitacao(s)}
                                  />
                                </TabelaCelula>
                                <TabelaCelula rotulo="Tipo">
                                  <StatusBadge status={s.tipo} />
                                </TabelaCelula>
                                <TabelaCelula rotulo="Status">
                                  <StatusBadge
                                    status={STATUS_DO_BADGE[s.status]}
                                  />
                                </TabelaCelula>
                                <TabelaCelula className="md:text-right">
                                  <Button
                                    size="sm"
                                    variant={aberta ? "default" : "outline"}
                                    aria-pressed={aberta}
                                    onClick={() => escolher(s.id)}
                                  >
                                    {aberta ? "Aberta" : "Ver"}
                                    <span className="sr-only">
                                      {" "}
                                      {s.disciplina}
                                    </span>
                                  </Button>
                                </TabelaCelula>
                              </TabelaLinha>
                            );
                          })}
                        </TabelaCorpo>
                      </Tabela>
                    )}
                  </TabsContent>
                );
              })}
            </Tabs>
          </Card>

          <Detalhe
            s={selecionada}
            confirmacao={confirmacao}
            onConfirmar={setConfirmacao}
            onExecutar={executar}
            professorId={professor.id}
            acoes={acoes}
            agora={agora}
          />
        </div>
      )}
    </div>
  );
}

function Detalhe({
  s,
  confirmacao,
  onConfirmar,
  onExecutar,
  professorId,
  acoes,
  agora,
}: {
  s: Solicitacao;
  confirmacao: Confirmacao;
  onConfirmar: (c: Confirmacao) => void;
  onExecutar: (acao: () => void, mensagem: string) => void;
  professorId: string;
  acoes: ReturnType<typeof useAcoes>;
  agora: ReturnType<typeof useAgora>;
}) {
  const dados = useDadosAgenda();
  const lab = laboratorioDaSolicitacao(dados, s);
  const opcoes = opcoesDeCancelamento(dados, s, agora);
  const ehGrade = s.tipo === "grade";
  const aprovada = s.status === "aprovada";

  const proximaData = aprovada
    ? opcoes.proxima
    : ehGrade && s.status === "cancelada"
      ? null
      : (s.datas[0] ?? null);
  const subDoHorario = ehGrade
    ? quandoDaSolicitacao(s)
    : rotuloDosHorarios(s.horarios);
  const historico = historicoDaSolicitacao(dados, s, professorId);

  // O que o professor pode cancelar agora, e o que já passou do prazo.
  const podeUma = aprovada && ehGrade && opcoes.umaAula !== null;
  const podeTodas = aprovada && ehGrade && opcoes.cancelaveis.length > 0;
  const podeAvulsa = aprovada && !ehGrade && opcoes.umaAula !== null;
  const foraDoPrazo = aprovada && opcoes.foraDoPrazo.length > 0;

  const textos: Record<Exclude<Confirmacao, null>, [string, string]> = {
    uma: [
      `Cancelar a aula de ${opcoes.umaAula ? formatDayMonth(opcoes.umaAula) : ""}?`,
      "Só essa ocorrência será cancelada. As outras aulas da grade continuam.",
    ],
    todas: [
      "Cancelar todas as aulas restantes?",
      `As ${opcoes.cancelaveis.length} aulas restantes serão canceladas e o laboratório fica livre nesses horários.${
        foraDoPrazo
          ? ` A aula de ${opcoes.foraDoPrazo.map(formatDayMonth).join(", ")} está fora do prazo e continua.`
          : ""
      }`,
    ],
    avulsa: [
      "Cancelar esta reserva?",
      "O laboratório fica livre nesse horário.",
    ],
    solicitacao: [
      "Cancelar esta solicitação?",
      "A coordenação não vai mais analisar este pedido.",
    ],
  };

  function confirmar() {
    if (confirmacao === "uma" && opcoes.umaAula) {
      const data = opcoes.umaAula;
      onExecutar(
        () => acoes.cancelarAula(s.id, data),
        `Aula de ${formatDayMonth(data)} cancelada`,
      );
    } else if (confirmacao === "todas") {
      onExecutar(
        () => acoes.cancelarAulasRestantes(s.id),
        foraDoPrazo
          ? "Aulas canceladas, menos a que está fora do prazo"
          : "Grade cancelada",
      );
    } else if (confirmacao === "avulsa" && opcoes.umaAula) {
      const data = opcoes.umaAula;
      onExecutar(() => acoes.cancelarAula(s.id, data), "Reserva cancelada");
    } else if (confirmacao === "solicitacao") {
      onExecutar(
        () => acoes.cancelarSolicitacao(s.id),
        "Solicitação cancelada",
      );
    }
  }

  return (
    <Card className="min-w-0 flex-[1_1_320px]" aria-label="Detalhes da reserva">
      <CardHeader className="flex-col items-start gap-1">
        <CardTitle>{s.disciplina}</CardTitle>
        <p className="text-body-sm text-ink-muted">
          {s.curso} · {s.alunos} alunos
        </p>
      </CardHeader>

      <div className="flex flex-wrap gap-2">
        <StatusBadge status={STATUS_DO_BADGE[s.status]} />
        <StatusBadge status={s.tipo} />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <StatTile
          label={s.status === "cancelada" ? "Era em" : "Próxima aula"}
          value={proximaData ? diaCurto(proximaData) : "—"}
          complement={subDoHorario}
        />
        <StatTile
          label="Laboratório"
          value={lab?.nome ?? "A definir"}
          complement={lab ? localDoLaboratorio(lab) : "pela coordenação"}
        />
      </div>

      <dl>
        {[
          ["Quando", quandoDaSolicitacao(s)],
          [
            "Período",
            ehGrade && aprovada
              ? `${periodoDaSolicitacao(s)} · ${opcoes.restantes.length} aulas restantes`
              : periodoDaSolicitacao(s),
          ],
          ["Recursos", recursosDaSolicitacao(s)],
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

      <PlanoDasAulas solicitacao={s} />

      <div className="flex flex-col gap-2">
        <h3 className="text-subtitle">Histórico</h3>
        <ol className="flex flex-col gap-3">
          {historico.map((h, i) => (
            <li key={`${h.texto}-${i}`} className="flex gap-3">
              <span
                aria-hidden="true"
                className={cn(
                  "mt-1.5 size-2 flex-none rounded-full",
                  i === 0 ? "bg-ink" : "bg-border-strong",
                )}
              />
              <div>
                <p className="text-sm">{h.texto}</p>
                <p className="text-xs text-ink-muted">{h.quando}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>

      {aprovada && ehGrade && opcoes.restantes.length > 0 ? (
        <Alert variant="info">
          <AlertDescription>
            Você pode cancelar uma aula até 24 horas antes do horário.
          </AlertDescription>
        </Alert>
      ) : null}

      {foraDoPrazo ? (
        <Alert variant="warning">
          <AlertTitle>Fora do prazo de cancelamento</AlertTitle>
          <AlertDescription>
            {ehGrade
              ? `Faltam menos de 24 horas para a aula de ${opcoes.foraDoPrazo.map(formatDayMonth).join(", ")}. Fale com a coordenação para cancelar.`
              : "Faltam menos de 24 horas para esta reserva. Fale com a coordenação para cancelar."}
          </AlertDescription>
        </Alert>
      ) : null}

      {s.status === "pendente" ? (
        <Alert variant="info">
          <AlertTitle>Aguardando a coordenação</AlertTitle>
          <AlertDescription>
            Você será avisado quando a solicitação for respondida.
          </AlertDescription>
        </Alert>
      ) : null}

      {s.status === "negada" ? (
        <>
          <Alert variant="danger">
            <AlertTitle>Motivo da negação</AlertTitle>
            <AlertDescription>{s.justificativa}</AlertDescription>
          </Alert>
          <Button asChild variant="outline">
            <Link href={linkDeNovaReserva()}>Solicitar de novo</Link>
          </Button>
        </>
      ) : null}

      {s.status === "cancelada" ? (
        <Alert variant="info">
          <AlertDescription>
            {s.labAtribuido
              ? "Esta reserva foi cancelada e o horário voltou a ficar livre."
              : "Esta solicitação foi cancelada."}
          </AlertDescription>
        </Alert>
      ) : null}

      {confirmacao ? (
        <div
          role="group"
          aria-label="Confirmar cancelamento"
          className="flex flex-col gap-3 rounded-md border border-danger bg-danger-soft p-4"
        >
          <p className="font-medium text-danger">{textos[confirmacao][0]}</p>
          <p className="text-sm">{textos[confirmacao][1]}</p>
          <div className="flex flex-wrap gap-2">
            <Button variant="danger" onClick={confirmar}>
              Sim, cancelar
            </Button>
            <Button variant="outline" onClick={() => onConfirmar(null)}>
              Voltar
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap gap-2">
          {podeUma ? (
            <Button variant="danger" onClick={() => onConfirmar("uma")}>
              Cancelar a aula de {formatDayMonth(opcoes.umaAula!)}
            </Button>
          ) : null}
          {podeTodas ? (
            <Button variant="danger" onClick={() => onConfirmar("todas")}>
              Cancelar todas
            </Button>
          ) : null}
          {podeAvulsa ? (
            <Button variant="danger" onClick={() => onConfirmar("avulsa")}>
              Cancelar reserva
            </Button>
          ) : null}
          {s.status === "pendente" ? (
            <Button variant="danger" onClick={() => onConfirmar("solicitacao")}>
              Cancelar solicitação
            </Button>
          ) : null}
        </div>
      )}
    </Card>
  );
}
