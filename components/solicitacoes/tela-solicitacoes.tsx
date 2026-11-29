"use client";

import * as React from "react";
import { Check, Search } from "lucide-react";
import { RadioGroup } from "radix-ui";
import { toast } from "sonner";
import { cn } from "cn";

import { iniciais } from "@/components/app/navegacao";
import { Campo, InputComIcone } from "@/components/campo";
import { PlanoDasAulas } from "@/components/plano-das-aulas";
import { SegmentedControl } from "@/components/segmented-control";
import { StatusBadge, type Status } from "@/components/status-badge";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { formatDateList, formatDayMonth } from "@/lib/date";
import {
  quandoDaSolicitacao,
  periodoDaSolicitacao,
} from "@/lib/domain/minhas-reservas";
import { datasSemInternet } from "@/lib/domain/plano";
import { justificativaValida, MINIMO_JUSTIFICATIVA } from "@/lib/domain/regras";
import {
  ABAS_DA_FILA,
  contarNaFila,
  escolhaPadrao,
  filtrarFila,
  opcoesDeAtribuicao,
  preferenciasDaSolicitacao,
  proximaPendente,
  statusNaFila,
  type AbaDaFila,
  type FiltroDaFila,
} from "@/lib/domain/solicitacoes";
import type { Solicitacao } from "@/lib/domain/tipos";
import { useAcoes, useDadosAgenda, useNomeDoUsuario } from "@/lib/services";
import type { PerfilGestor } from "@/lib/domain/tipos";

const STATUS_NA_FILA: Record<string, Status> = {
  pendente: "pendente",
  aprovada: "aprovada",
  negada: "negada",
  cancelada: "cancelada",
  conflito: "conflito",
};

/** Fila de solicitações: analisar, atribuir um laboratório e aprovar ou negar com justificativa. */
export function TelaSolicitacoes({
  gestor = "admin",
}: {
  /** Quem decide: aparece no histórico ao aprovar ou negar. */
  gestor?: PerfilGestor;
}) {
  const dados = useDadosAgenda();
  const nomeDe = useNomeDoUsuario();
  const acoes = useAcoes(gestor);

  const [filtro, setFiltro] = React.useState<FiltroDaFila>({
    aba: "pendente",
    busca: "",
    tipo: "todos",
  });
  const [selecionadaId, setSelecionadaId] = React.useState<string | null>(null);
  const [escolha, setEscolha] = React.useState<string | null>(null);
  const [justificativa, setJustificativa] = React.useState("");
  const [erro, setErro] = React.useState(false);

  const fila = filtrarFila(dados, filtro);
  const primeiraPendente = proximaPendente(dados.solicitacoes, "");
  const selecionada: Solicitacao | undefined =
    dados.solicitacoes.find((s) => s.id === selecionadaId) ??
    primeiraPendente ??
    undefined;

  function abrir(s: Solicitacao) {
    setSelecionadaId(s.id);
    setEscolha(null);
    setJustificativa("");
    setErro(false);
  }

  function aposDecidir(decididaId: string) {
    const proxima = proximaPendente(dados.solicitacoes, decididaId);
    if (proxima) abrir(proxima);
    else {
      setEscolha(null);
      setJustificativa("");
      setErro(false);
    }
  }

  return (
    <div className="flex flex-col gap-6 pt-4 md:pt-8">
      <div>
        <h1 className="text-page-title">Solicitações</h1>
        <p className="mt-1 text-ink-muted">
          Analise, atribua um laboratório e aprove ou negue cada pedido.
        </p>
      </div>

      <div className="flex flex-wrap items-start gap-4">
        <Card className="min-w-0 flex-[1.4_1_560px]">
          <CardHeader>
            <CardTitle>Fila de solicitações</CardTitle>
            <SegmentedControl
              aria-label="Status"
              options={ABAS_DA_FILA.map((a) => ({
                value: a.valor,
                label: `${a.rotulo} · ${contarNaFila(dados.solicitacoes, a.valor)}`,
              }))}
              value={filtro.aba}
              onValueChange={(aba: AbaDaFila) => setFiltro({ ...filtro, aba })}
            />
          </CardHeader>

          <div className="flex flex-wrap items-end gap-4">
            <div className="flex min-w-0 flex-[2_1_240px] flex-col gap-1.5">
              <label htmlFor="busca-fila" className="text-label text-ink-muted">
                Buscar
              </label>
              <InputComIcone
                id="busca-fila"
                type="search"
                icone={Search}
                placeholder="Professor ou disciplina"
                value={filtro.busca}
                onChange={(e) =>
                  setFiltro({ ...filtro, busca: e.target.value })
                }
              />
            </div>
            <Campo
              rotulo="Tipo"
              htmlFor="filtro-tipo"
              className="flex-[1_1_140px]"
            >
              <Select
                value={filtro.tipo}
                onValueChange={(tipo) =>
                  setFiltro({ ...filtro, tipo: tipo as FiltroDaFila["tipo"] })
                }
              >
                <SelectTrigger id="filtro-tipo">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="todos">Todos</SelectItem>
                  <SelectItem value="grade">Grade</SelectItem>
                  <SelectItem value="avulsa">Avulsa</SelectItem>
                </SelectContent>
              </Select>
            </Campo>
          </div>

          {fila.length > 0 ? (
            <Tabela aria-label="Fila de solicitações">
              <TabelaCabecalho>
                <tr>
                  <TabelaTitulo>Disciplina e professor</TabelaTitulo>
                  <TabelaTitulo>Quando</TabelaTitulo>
                  <TabelaTitulo>Tipo</TabelaTitulo>
                  <TabelaTitulo>Alunos</TabelaTitulo>
                  <TabelaTitulo>Status</TabelaTitulo>
                  <TabelaTitulo>
                    <span className="sr-only">Ações</span>
                  </TabelaTitulo>
                </tr>
              </TabelaCabecalho>
              <TabelaCorpo>
                {fila.map((s) => {
                  const aberta = s.id === selecionada?.id;
                  return (
                    <TabelaLinha
                      key={s.id}
                      className={cn(
                        aberta && "bg-brand-softer max-md:border-brand",
                      )}
                    >
                      <TabelaCelula>
                        <Principal
                          titulo={s.disciplina}
                          detalhe={nomeDe(s.professorId)}
                        />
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
                      <TabelaCelula rotulo="Alunos">{s.alunos}</TabelaCelula>
                      <TabelaCelula rotulo="Status">
                        <StatusBadge
                          status={STATUS_NA_FILA[statusNaFila(dados, s)]}
                        />
                      </TabelaCelula>
                      <TabelaCelula className="md:text-right">
                        <Button
                          size="sm"
                          variant={aberta ? "default" : "outline"}
                          aria-pressed={aberta}
                          onClick={() => abrir(s)}
                        >
                          {aberta ? "Aberta" : "Analisar"}
                          <span className="sr-only"> {s.disciplina}</span>
                        </Button>
                      </TabelaCelula>
                    </TabelaLinha>
                  );
                })}
              </TabelaCorpo>
            </Tabela>
          ) : (
            <p className="py-6 text-center text-ink-muted">
              Nenhuma solicitação aqui.
            </p>
          )}

          <p className="text-body-sm text-ink-muted" aria-live="polite">
            {fila.length} {fila.length === 1 ? "solicitação" : "solicitações"}{" "}
            nesta lista
          </p>
        </Card>

        <Card
          className="min-w-0 flex-[1_1_380px]"
          aria-label="Análise da solicitação"
        >
          {selecionada ? (
            <Analise
              s={selecionada}
              escolha={escolha}
              onEscolha={setEscolha}
              justificativa={justificativa}
              onJustificativa={(texto) => {
                setJustificativa(texto);
                setErro(false);
              }}
              erro={erro}
              onAprovar={(labId) => {
                acoes.aprovar(selecionada.id, labId);
                toast(
                  `${selecionada.disciplina} aprovada no ${dados.laboratorios.find((l) => l.id === labId)?.nome}`,
                );
                aposDecidir(selecionada.id);
              }}
              onNegar={() => {
                if (!justificativaValida(justificativa)) {
                  setErro(true);
                  return;
                }
                acoes.negar(selecionada.id, justificativa);
                toast(`${selecionada.disciplina} negada`);
                aposDecidir(selecionada.id);
              }}
            />
          ) : (
            <p className="py-6 text-center text-ink-muted">
              Escolha uma solicitação na fila para analisar.
            </p>
          )}
        </Card>
      </div>
    </div>
  );
}

function Analise({
  s,
  escolha,
  onEscolha,
  justificativa,
  onJustificativa,
  erro,
  onAprovar,
  onNegar,
}: {
  s: Solicitacao;
  escolha: string | null;
  onEscolha: (labId: string) => void;
  justificativa: string;
  onJustificativa: (texto: string) => void;
  erro: boolean;
  onAprovar: (labId: string) => void;
  onNegar: () => void;
}) {
  const dados = useDadosAgenda();
  const nomeDe = useNomeDoUsuario();
  const pendente = s.status === "pendente";
  const opcoes = pendente ? opcoesDeAtribuicao(dados, s) : [];
  const escolhido = escolha ?? (pendente ? escolhaPadrao(dados, s) : null);
  const labEscolhido = dados.laboratorios.find((l) => l.id === escolhido);
  const tamanho = justificativa.trim().length;
  const invalida = erro && !justificativaValida(justificativa);
  const labAprovado = dados.laboratorios.find((l) => l.id === s.labAtribuido);

  const linhas: [string, string][] = [
    ["Curso", s.curso],
    ["Alunos", String(s.alunos)],
    ["Tipo", s.tipo === "grade" ? "Grade" : "Avulsa"],
    ["Quando", quandoDaSolicitacao(s)],
    [
      "Período",
      s.tipo === "grade"
        ? `${periodoDaSolicitacao(s)} · ${s.datas.length} datas`
        : "Data única",
    ],
    ["Preferências", preferenciasDaSolicitacao(dados, s)],
  ];
  const semInternet = datasSemInternet(s);
  if (semInternet.length > 0)
    linhas.push(["Internet bloqueada", formatDateList(semInternet)]);

  return (
    <>
      <div className="flex items-center gap-3">
        <span
          aria-hidden="true"
          className="inline-flex size-11 flex-none items-center justify-center rounded-full bg-brand-soft text-sm font-medium text-brand-strong"
        >
          {iniciais(nomeDe(s.professorId).replace(/^Profa?\.\s*/, ""))}
        </span>
        <div className="min-w-0">
          <h2 className="text-card-title">{s.disciplina}</h2>
          <p className="text-body-sm text-ink-muted">
            {nomeDe(s.professorId)} · enviada em {formatDayMonth(s.enviadaEm)}
          </p>
        </div>
      </div>

      <dl>
        {linhas.map(([rotulo, valor]) => (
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

      {pendente ? (
        <>
          <div className="flex flex-col gap-2">
            <h3 id="atribuir" className="text-subtitle">
              Atribuir laboratório
            </h3>
            {opcoes.length === 0 ? (
              <p className="text-body-sm text-ink-muted">
                Nenhum laboratório comporta a turma e está livre em todas as
                datas e horários. Negue com uma justificativa ou combine outro
                horário com o professor.
              </p>
            ) : null}
            <RadioGroup.Root
              aria-labelledby="atribuir"
              value={escolhido ?? ""}
              onValueChange={onEscolha}
              className="flex flex-col gap-2"
            >
              {opcoes.map((o) => (
                <RadioGroup.Item
                  key={o.labId}
                  value={o.labId}
                  disabled={!o.atende}
                  className={cn(
                    "group flex items-center gap-3 rounded-md border-[1.5px] p-3 text-left outline-none focus-visible:ring-3 focus-visible:ring-brand-soft",
                    "data-[state=checked]:border-brand data-[state=checked]:bg-brand-softer",
                    "border-border bg-surface enabled:hover:bg-brand-softer/60",
                    "disabled:cursor-not-allowed disabled:opacity-80",
                  )}
                >
                  <span
                    aria-hidden="true"
                    className="inline-flex size-[18px] flex-none items-center justify-center rounded-full border-[1.5px] border-border-strong bg-surface group-data-[state=checked]:border-brand"
                  >
                    <RadioGroup.Indicator className="size-2.5 rounded-full bg-brand" />
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="text-sm font-medium">
                      {o.nome} · {o.capacidade} lugares
                    </span>
                    <span
                      className={cn(
                        "text-xs",
                        o.atende ? "text-ink-muted" : "text-danger",
                      )}
                    >
                      {o.detalhe}
                    </span>
                  </span>
                  <StatusBadge
                    status={o.selo.estado === "livre" ? "livre" : "conflito"}
                  >
                    {o.selo.texto}
                  </StatusBadge>
                </RadioGroup.Item>
              ))}
            </RadioGroup.Root>
          </div>

          <Campo
            rotulo={`Justificativa (obrigatória para negar, mínimo de ${MINIMO_JUSTIFICATIVA} caracteres)`}
            htmlFor="justificativa"
            erro={
              invalida
                ? `Escreva pelo menos ${MINIMO_JUSTIFICATIVA} caracteres para negar.`
                : undefined
            }
            dica={`${tamanho} de ${MINIMO_JUSTIFICATIVA} caracteres mínimos`}
          >
            <Textarea
              id="justificativa"
              placeholder="Explique o motivo ao professor"
              value={justificativa}
              aria-invalid={invalida || undefined}
              onChange={(e) => onJustificativa(e.target.value)}
            />
          </Campo>

          <div className="flex flex-wrap gap-2">
            {labEscolhido ? (
              <Button onClick={() => onAprovar(labEscolhido.id)}>
                <Check aria-hidden="true" />
                Aprovar no {labEscolhido.nome}
              </Button>
            ) : (
              <Button disabled>Escolha um laboratório</Button>
            )}
            <Button variant="outline" onClick={onNegar}>
              Negar
            </Button>
          </div>
        </>
      ) : null}

      {s.status === "aprovada" ? (
        <Alert variant="success" icon={Check}>
          <AlertTitle>
            Aprovada no {labAprovado?.nome ?? "laboratório"}
          </AlertTitle>
          <AlertDescription>
            O professor foi avisado por e-mail e no sistema.
          </AlertDescription>
        </Alert>
      ) : null}

      {s.status === "negada" ? (
        <Alert variant="danger">
          <AlertTitle>Negada</AlertTitle>
          <AlertDescription>{s.justificativa}</AlertDescription>
        </Alert>
      ) : null}

      {s.status === "cancelada" ? (
        <Alert variant="info">
          <AlertDescription>
            O professor cancelou esta solicitação.
          </AlertDescription>
        </Alert>
      ) : null}
    </>
  );
}
