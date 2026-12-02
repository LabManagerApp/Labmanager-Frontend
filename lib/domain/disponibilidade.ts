/*
 * Consulta de disponibilidade (tela do aluno): filtros dos laboratórios num
 * dia e horário e a lista de dias letivos para escolher.
 */
import { addDays, type DateKey } from "@/lib/date";

import { ehDiaSemAula, type StatusLaboratorio } from "./agenda";
import { localDoLaboratorio } from "./local";
import type { DadosAgenda, Laboratorio } from "./tipos";

export type LaboratorioComStatus = {
  lab: Laboratorio;
  status: StatusLaboratorio;
};

export type FiltroDeDisponibilidade = {
  /** "todos" ou o número do andar, como "2". */
  andar: string;
  situacao: "todos" | "livres" | "ocupados";
  busca: string;
};

export const SEM_FILTRO: FiltroDeDisponibilidade = {
  andar: "todos",
  situacao: "todos",
  busca: "",
};

export function temFiltro(filtro: FiltroDeDisponibilidade): boolean {
  return (
    filtro.andar !== "todos" ||
    filtro.situacao !== "todos" ||
    filtro.busca.trim() !== ""
  );
}

/** Texto em que a busca procura: nome, local, softwares e a aula em andamento. */
function textoDaBusca({ lab, status }: LaboratorioComStatus): string {
  const o = status.ocupacao;
  const aula = o ? `${o.disciplina} ${o.responsavel}` : "";
  return `${lab.nome} ${localDoLaboratorio(lab)} ${lab.softwares.join(" ")} ${aula}`.toLowerCase();
}

export function filtrarDisponibilidade(
  itens: LaboratorioComStatus[],
  filtro: FiltroDeDisponibilidade,
): LaboratorioComStatus[] {
  const busca = filtro.busca.trim().toLowerCase();
  return itens.filter((item) => {
    if (filtro.andar !== "todos" && String(item.lab.andar) !== filtro.andar)
      return false;
    const livre = item.status.estado === "livre";
    if (filtro.situacao === "livres" && !livre) return false;
    if (filtro.situacao === "ocupados" && livre) return false;
    return !busca || textoDaBusca(item).includes(busca);
  });
}

export function contarLivres(itens: LaboratorioComStatus[]): number {
  return itens.filter((i) => i.status.estado === "livre").length;
}

/** Dias com aula entre duas datas (sem fins de semana, feriados e recessos). */
export function diasLetivos(
  dados: Pick<DadosAgenda, "feriados">,
  inicio: DateKey,
  fim: DateKey,
): DateKey[] {
  const dias: DateKey[] = [];
  for (let d = inicio; d <= fim; d = addDays(d, 1)) {
    if (!ehDiaSemAula(dados, d)) dias.push(d);
  }
  return dias;
}
