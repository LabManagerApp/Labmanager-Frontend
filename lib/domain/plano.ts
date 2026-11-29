/*
 * Plano das aulas: o que a planilha de reserva de grade pedia para cada
 * data (título, objetivo e bloqueio de internet em avaliação). É opcional:
 * só as datas que o professor preencheu ficam guardadas.
 */
import type { DateKey } from "@/lib/date";

import type { PlanoDaAula, Solicitacao } from "./tipos";

export type AulaPlanejada = PlanoDaAula & { data: DateKey };

/** Plano sem espaços sobrando e sem os campos vazios. */
export function limparPlano(plano: PlanoDaAula): PlanoDaAula {
  const titulo = plano.titulo?.trim();
  const objetivo = plano.objetivo?.trim();
  return {
    ...(titulo ? { titulo } : {}),
    ...(objetivo ? { objetivo } : {}),
    ...(plano.semInternet ? { semInternet: true } : {}),
  };
}

export function planoVazio(plano: PlanoDaAula | undefined): boolean {
  return !plano || Object.keys(limparPlano(plano)).length === 0;
}

/**
 * Plano que vai na solicitação: só das datas pedidas e só o que foi
 * preenchido. Datas tiradas da grade levam o plano junto.
 */
export function planoDasDatas(
  plano: Record<DateKey, PlanoDaAula>,
  datas: DateKey[],
): Record<DateKey, PlanoDaAula> | undefined {
  const resultado: Record<DateKey, PlanoDaAula> = {};
  for (const data of datas) {
    if (!planoVazio(plano[data])) resultado[data] = limparPlano(plano[data]);
  }
  return Object.keys(resultado).length > 0 ? resultado : undefined;
}

/** Aulas com algo planejado, em ordem de data. */
export function aulasPlanejadas(
  s: Pick<Solicitacao, "datas" | "planoDasAulas">,
): AulaPlanejada[] {
  const plano = s.planoDasAulas ?? {};
  return s.datas
    .filter((d) => !planoVazio(plano[d]))
    .map((data) => ({ data, ...plano[data] }));
}

/** Datas de avaliação, em que o técnico bloqueia a internet. */
export function datasSemInternet(
  s: Pick<Solicitacao, "datas" | "planoDasAulas">,
): DateKey[] {
  return s.datas.filter((d) => s.planoDasAulas?.[d]?.semInternet);
}
