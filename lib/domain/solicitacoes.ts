/*
 * Fila de solicitações do administrador: filtros, o status que aparece na
 * fila e as opções de laboratório para aprovar cada pedido.
 */
import { formatDateList } from "@/lib/date";

import { nomeDoUsuario } from "./agenda";
import {
  avisoDeSoftware,
  escolhaInicial,
  ocupacaoNosHorarios,
  opcoesParaAprovacao,
  softwaresFaltando,
  type VerificacaoDoLaboratorio,
} from "./conflito";
import { localDoLaboratorio } from "./local";
import type { DadosAgenda, Solicitacao, TipoReserva } from "./tipos";

export type AbaDaFila = "pendente" | "aprovada" | "negada";

export const ABAS_DA_FILA: { valor: AbaDaFila; rotulo: string }[] = [
  { valor: "pendente", rotulo: "Pendentes" },
  { valor: "aprovada", rotulo: "Aprovadas" },
  { valor: "negada", rotulo: "Negadas" },
];

export type FiltroDaFila = {
  aba: AbaDaFila;
  busca: string;
  tipo: "todos" | TipoReserva;
};

/** A fila mostra as mais antigas primeiro. */
function maisAntigasPrimeiro(a: Solicitacao, b: Solicitacao) {
  return (
    a.enviadaEm.localeCompare(b.enviadaEm) ||
    a.id.localeCompare(b.id, "pt", { numeric: true })
  );
}

export function contarNaFila(
  solicitacoes: Pick<Solicitacao, "status">[],
  aba: AbaDaFila,
): number {
  return solicitacoes.filter((s) => s.status === aba).length;
}

export function filtrarFila(
  dados: Pick<DadosAgenda, "solicitacoes" | "usuarios">,
  filtro: FiltroDaFila,
): Solicitacao[] {
  const busca = filtro.busca.trim().toLowerCase();
  return dados.solicitacoes
    .filter(
      (s) =>
        s.status === filtro.aba &&
        (filtro.tipo === "todos" || s.tipo === filtro.tipo) &&
        (!busca ||
          `${s.disciplina} ${nomeDoUsuario(dados, s.professorId)}`
            .toLowerCase()
            .includes(busca)),
    )
    .sort(maisAntigasPrimeiro);
}

function pedidoDe(s: Solicitacao) {
  return {
    datas: s.datas,
    horarios: s.horarios,
    alunos: s.alunos,
    projetor: s.projetor,
    softwares: s.softwares,
    labPreferido: s.labPreferido,
  };
}

/** Pendente cujo laboratório preferido não atende aparece como "Conflito". */
export function statusNaFila(
  dados: DadosAgenda,
  s: Solicitacao,
): Solicitacao["status"] | "conflito" {
  if (s.status !== "pendente" || !s.labPreferido) return s.status;
  const preferido = opcoesParaAprovacao(dados, pedidoDe(s)).find(
    (o) => o.lab.id === s.labPreferido,
  );
  return preferido && !preferido.ok ? "conflito" : s.status;
}

/** Laboratório já marcado ao abrir uma pendente. */
export function escolhaPadrao(
  dados: DadosAgenda,
  s: Solicitacao,
): string | null {
  return escolhaInicial(dados, pedidoDe(s));
}

export type OpcaoDeAtribuicao = {
  labId: string;
  nome: string;
  capacidade: number;
  /** Só dá para atribuir os que atendem ao pedido. */
  atende: boolean;
  detalhe: string;
  /** Software pedido que falta: avisa, mas não impede a aprovação. */
  aviso?: string;
  selo: { texto: string; estado: "livre" | "conflito" };
};

function descreverOpcao(
  dados: DadosAgenda,
  s: Solicitacao,
  v: VerificacaoDoLaboratorio,
): OpcaoDeAtribuicao {
  const prefixo =
    v.lab.id === s.labPreferido ? "Preferência do professor · " : "";
  let detalhe: string;
  let aviso: string | undefined;
  let selo: OpcaoDeAtribuicao["selo"];

  if (!v.comporta) {
    detalhe = `Não comporta ${s.alunos} alunos`;
    selo = { texto: "Pequeno", estado: "conflito" };
  } else if (v.conflitos.length > 0) {
    const o = ocupacaoNosHorarios(dados, v.lab.id, v.conflitos[0], s.horarios);
    detalhe = `Ocupado por ${o?.disciplina ?? "outra reserva"}${
      s.datas.length > 1
        ? ` em ${v.conflitos.length} de ${s.datas.length} datas`
        : ""
    }`;
    selo = { texto: "Conflito", estado: "conflito" };
  } else {
    const pedidos = s.softwares ?? [];
    // Os softwares pedidos aparecem primeiro entre os dois mostrados.
    const mostrados = [
      ...v.lab.softwares.filter((x) => pedidos.includes(x)),
      ...v.lab.softwares.filter((x) => !pedidos.includes(x)),
    ].slice(0, 2);
    detalhe = `${localDoLaboratorio(v.lab)}${v.lab.projetor ? " · Projetor" : ""} · ${mostrados.join(", ")}`;
    aviso = avisoDeSoftware(softwaresFaltando(v.lab, pedidos));
    selo = {
      texto: s.datas.length > 1 ? `Livre nas ${s.datas.length} datas` : "Livre",
      estado: "livre",
    };
  }
  return {
    labId: v.lab.id,
    nome: v.lab.nome,
    capacidade: v.lab.capacidade,
    atende: v.ok,
    detalhe: prefixo + detalhe,
    aviso,
    selo,
  };
}

/** Até três laboratórios que atendem e, se não estiver entre eles, o preferido. */
export function opcoesDeAtribuicao(
  dados: DadosAgenda,
  s: Solicitacao,
): OpcaoDeAtribuicao[] {
  return opcoesParaAprovacao(dados, pedidoDe(s)).map((v) =>
    descreverOpcao(dados, s, v),
  );
}

/** "Projetor · PostgreSQL · Lab 01", ou "—". */
export function preferenciasDaSolicitacao(
  dados: Pick<DadosAgenda, "laboratorios">,
  s: Solicitacao,
): string {
  const preferido = dados.laboratorios.find(
    (l) => l.id === s.labPreferido,
  )?.nome;
  return (
    [s.projetor ? "Projetor" : null, ...s.softwares, preferido ?? null]
      .filter(Boolean)
      .join(" · ") || "—"
  );
}

/** A próxima pendente da fila, para abrir depois de uma decisão. */
export function proximaPendente(
  solicitacoes: Solicitacao[],
  depoisDe: string,
): Solicitacao | null {
  return (
    solicitacoes
      .filter((s) => s.status === "pendente" && s.id !== depoisDe)
      .sort(maisAntigasPrimeiro)[0] ?? null
  );
}

/** "16, 23 e 30 nov" para o texto do detalhe. */
export function datasDaSolicitacao(s: Solicitacao): string {
  return formatDateList(s.datas);
}
