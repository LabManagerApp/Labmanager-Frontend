/*
 * Painel do administrador: o resumo das solicitações pendentes, o que o
 * sistema sugere para cada uma, o mapa de ocupação da semana e o andamento
 * do semestre.
 */
import {
  addDays,
  formatDayMonth,
  startOfWeek,
  weekdays,
  weeksBetween,
  type DateKey,
} from "@/lib/date";

import { ocupacao } from "./agenda";
import {
  escolhaInicial,
  softwaresFaltando,
  verificarLaboratorio,
} from "./conflito";
import { HORARIOS, inicioDoHorario } from "./horarios";
import type { DadosAgenda, Solicitacao } from "./tipos";

export type ResumoDasPendentes = {
  pendentes: Solicitacao[];
  grade: number;
  avulsas: number;
  /** Pendentes enviadas hoje. */
  novasHoje: number;
  /** Aprovadas hoje, pelo administrador. */
  aprovadasHoje: number;
};

export function resumoDasPendentes(
  dados: Pick<DadosAgenda, "solicitacoes">,
  hoje: DateKey,
): ResumoDasPendentes {
  const pendentes = dados.solicitacoes
    .filter((s) => s.status === "pendente")
    .sort(
      (a, b) =>
        a.enviadaEm.localeCompare(b.enviadaEm) ||
        a.id.localeCompare(b.id, "pt", { numeric: true }),
    );
  return {
    pendentes,
    grade: pendentes.filter((s) => s.tipo === "grade").length,
    avulsas: pendentes.filter((s) => s.tipo === "avulsa").length,
    novasHoje: pendentes.filter((s) => s.enviadaEm === hoje).length,
    aprovadasHoje: dados.solicitacoes.filter(
      (s) =>
        s.status === "aprovada" &&
        s.historico[0]?.data === hoje &&
        s.historico[0].texto.startsWith("Aprovada"),
    ).length,
  };
}

export type AnaliseDaPendente = {
  /** O laboratório que "Aprovar" atribui: o preferido, se atende, senão o melhor. */
  escolha: string | null;
  /** O professor pediu um laboratório que não atende. */
  conflitoComPreferido: boolean;
  /** Dá para aprovar direto, sem o administrador resolver nada. */
  podeAprovar: boolean;
  /** Softwares pedidos que o laboratório de "Aprovar" não tem. */
  softwaresFaltando: string[];
};

export function analisarPendente(
  dados: DadosAgenda,
  s: Solicitacao,
): AnaliseDaPendente {
  const pedido = {
    datas: s.datas,
    horarios: s.horarios,
    alunos: s.alunos,
    projetor: s.projetor,
    softwares: s.softwares,
    labPreferido: s.labPreferido,
  };
  const escolha = escolhaInicial(dados, pedido);
  const conflitoComPreferido =
    !!s.labPreferido && !verificarLaboratorio(dados, s.labPreferido, pedido).ok;
  const lab = dados.laboratorios.find((l) => l.id === escolha);
  return {
    escolha,
    softwaresFaltando: lab ? softwaresFaltando(lab, s.softwares ?? []) : [],
    conflitoComPreferido,
    podeAprovar: !conflitoComPreferido && escolha !== null,
  };
}

export type SituacaoDoHorario = "livre" | "aula" | "manutencao";

export type CelulaDoMapa = {
  data: DateKey;
  horarios: { situacao: SituacaoDoHorario; descricao: string }[];
  /** Quantos dos 4 horários têm aula ou manutenção. */
  ocupados: number;
};

export type LinhaDoMapa = { labId: string; nome: string; dias: CelulaDoMapa[] };

/** Mapa de ocupação de segunda a sexta de todos os laboratórios. */
export function mapaDeOcupacao(
  dados: DadosAgenda,
  segunda: DateKey,
): LinhaDoMapa[] {
  const dias = weekdays(segunda);
  return dados.laboratorios.map((lab) => ({
    labId: lab.id,
    nome: lab.nome,
    dias: dias.map((data) => {
      const horarios = HORARIOS.map((_, h) => {
        const o = ocupacao(dados, lab.id, data, h);
        const inicio = inicioDoHorario(h);
        const situacao: SituacaoDoHorario = !o
          ? "livre"
          : o.tipo === "manutencao"
            ? "manutencao"
            : "aula";
        return {
          situacao,
          descricao: o ? `${inicio} · ${o.disciplina}` : `${inicio} · livre`,
        };
      });
      return {
        data,
        horarios,
        ocupados: horarios.filter((x) => x.situacao !== "livre").length,
      };
    }),
  }));
}

export type ProgressoDoSemestre = {
  semanaAtual: number;
  totalDeSemanas: number;
  /** 0 a 100. */
  percentual: number;
  inicio: string;
  fim: string;
};

export function progressoDoSemestre(
  inicio: DateKey,
  fim: DateKey,
  hoje: DateKey,
): ProgressoDoSemestre {
  const total = weeksBetween(inicio, fim) + 1;
  const atual = Math.min(total, Math.max(1, weeksBetween(inicio, hoje) + 1));
  return {
    semanaAtual: atual,
    totalDeSemanas: total,
    percentual: Math.round((atual / total) * 100),
    inicio: formatDayMonth(inicio),
    fim: formatDayMonth(fim),
  };
}

/** Segunda-feira da semana de hoje ou da seguinte. */
export function segundaDaSemana(hoje: DateKey, proxima: boolean): DateKey {
  const segunda = startOfWeek(hoje);
  return proxima ? addDays(segunda, 7) : segunda;
}
