/*
 * Minhas reservas: como cada solicitação do professor aparece na lista e no
 * painel de detalhes, e o que ele pode cancelar dentro do prazo de 24 horas.
 */
import {
  formatDayMonth,
  formatShortDate,
  WEEKDAYS_LONG,
  weekdayIndex,
  type DateKey,
} from "@/lib/date";

import { nomeDoUsuario } from "./agenda";
import { primeiroHorario, rotuloDosHorarios } from "./horarios";
import { podeCancelarAula, restantesDa } from "./regras";
import type {
  Agora,
  DadosAgenda,
  Laboratorio,
  Solicitacao,
  StatusSolicitacao,
} from "./tipos";

export const ABAS_DE_STATUS: {
  valor: "todas" | StatusSolicitacao;
  rotulo: string;
}[] = [
  { valor: "todas", rotulo: "Todas" },
  { valor: "aprovada", rotulo: "Aprovadas" },
  { valor: "pendente", rotulo: "Pendentes" },
  { valor: "negada", rotulo: "Negadas" },
  { valor: "cancelada", rotulo: "Canceladas" },
];

export function contarPorStatus(
  lista: Pick<Solicitacao, "status">[],
  aba: "todas" | StatusSolicitacao,
): number {
  return aba === "todas"
    ? lista.length
    : lista.filter((s) => s.status === aba).length;
}

/**
 * Laboratório que aparece na lista: o atribuído nas aprovadas e canceladas,
 * o pedido nas negadas e "A definir" enquanto está pendente.
 */
export function laboratorioDaSolicitacao(
  dados: Pick<DadosAgenda, "laboratorios">,
  s: Solicitacao,
): Laboratorio | null {
  const id =
    s.status === "negada"
      ? s.labPreferido
      : s.status === "pendente"
        ? undefined
        : s.labAtribuido;
  return dados.laboratorios.find((l) => l.id === id) ?? null;
}

function capitalizar(texto: string) {
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

/** "terças e quintas", a partir das datas de uma grade. */
export function diasDaGrade(datas: DateKey[]): string {
  const dias = Array.from(new Set(datas.map(weekdayIndex)))
    .sort((a, b) => a - b)
    .map((d) => `${WEEKDAYS_LONG[d]}s`);
  return dias.length > 1
    ? `${dias.slice(0, -1).join(", ")} e ${dias.at(-1)}`
    : (dias[0] ?? "");
}

/**
 * "Quartas, 18h45–20h25", "Terças e quintas, 18h45–22h15" (grade) ou
 * "Seg, 23 nov · 20h35–22h15" (avulsa).
 */
export function quandoDaSolicitacao(s: Solicitacao): string {
  if (s.tipo === "avulsa") {
    return `${formatShortDate(s.datas[0])} · ${rotuloDosHorarios(s.horarios)}`;
  }
  return `${capitalizar(diasDaGrade(s.datas))}, ${rotuloDosHorarios(s.horarios)}`;
}

/** "05 ago a 09 dez" (grade) ou "Data única". */
export function periodoDaSolicitacao(s: Solicitacao): string {
  if (s.tipo === "avulsa") return "Data única";
  return `${formatDayMonth(s.datas[0])} a ${formatDayMonth(s.datas[s.datas.length - 1])}`;
}

export function recursosDaSolicitacao(s: Solicitacao): string {
  return (
    [s.projetor ? "Projetor" : null, ...s.softwares]
      .filter(Boolean)
      .join(" · ") || "—"
  );
}

export type EventoDoHistorico = { texto: string; quando: string };

/** "30 jul · Carlos Lima", ou "você" para o próprio professor. */
export function historicoDaSolicitacao(
  dados: Pick<DadosAgenda, "usuarios">,
  s: Solicitacao,
  professorId: string,
): EventoDoHistorico[] {
  return s.historico.map((e) => ({
    texto: e.texto,
    quando: `${formatDayMonth(e.data)} · ${e.autorId === professorId ? "você" : nomeDoUsuario(dados, e.autorId)}`,
  }));
}

export type OpcoesDeCancelamento = {
  /** Aulas que ainda vão acontecer. */
  restantes: DateKey[];
  /** A próxima aula, mesmo que já esteja fora do prazo. */
  proxima: DateKey | null;
  /** Restantes a mais de 24 horas: só essas o professor cancela. */
  cancelaveis: DateKey[];
  /** Restantes a 24 horas ou menos: só a coordenação ou o administrador cancela. */
  foraDoPrazo: DateKey[];
  /** A próxima aula que ele ainda pode cancelar. */
  umaAula: DateKey | null;
};

export function opcoesDeCancelamento(
  dados: Pick<DadosAgenda, "reservas">,
  s: Solicitacao,
  agora: Agora,
): OpcoesDeCancelamento {
  const canceladas =
    dados.reservas.find((r) => r.solicitacaoId === s.id)?.datasCanceladas ?? [];
  const restantes =
    s.status === "aprovada" ? restantesDa(s, canceladas, agora) : [];
  const cancelaveis = restantes.filter((d) =>
    podeCancelarAula(agora, d, primeiroHorario(s.horarios)),
  );
  return {
    restantes,
    proxima: restantes[0] ?? null,
    cancelaveis: cancelaveis,
    foraDoPrazo: restantes.filter((d) => !cancelaveis.includes(d)),
    umaAula: cancelaveis[0] ?? null,
  };
}
