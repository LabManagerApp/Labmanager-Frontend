/*
 * Lista de laboratórios (professor e administrador): filtros por texto,
 * capacidade, projetor, disponibilidade agora e softwares, e o resumo
 * "Agora" da página de cada laboratório.
 */
import type { LaboratorioComStatus } from "./disponibilidade";
import { localDoLaboratorio } from "./local";
import type { Laboratorio } from "./tipos";

export type FiltroDeLaboratorios = {
  busca: string;
  /** Capacidade mínima; 0 é "qualquer". */
  capacidadeMinima: number;
  projetor: "todos" | "com" | "sem";
  disponibilidade: "todas" | "livres" | "ocupados";
  softwares: string[];
};

export const SEM_FILTROS: FiltroDeLaboratorios = {
  busca: "",
  capacidadeMinima: 0,
  projetor: "todos",
  disponibilidade: "todas",
  softwares: [],
};

export const CAPACIDADES_MINIMAS = [0, 30, 36, 40, 45] as const;

export function temFiltros(f: FiltroDeLaboratorios): boolean {
  return (
    f.busca.trim() !== "" ||
    f.capacidadeMinima > 0 ||
    f.projetor !== "todos" ||
    f.disponibilidade !== "todas" ||
    f.softwares.length > 0
  );
}

/** Todos os softwares dos laboratórios, na ordem em que aparecem, sem repetir. */
export function todosOsSoftwares(laboratorios: Laboratorio[]): string[] {
  const vistos: string[] = [];
  for (const lab of laboratorios) {
    for (const s of lab.softwares) if (!vistos.includes(s)) vistos.push(s);
  }
  return vistos;
}

export function filtrarLaboratorios(
  itens: LaboratorioComStatus[],
  filtro: FiltroDeLaboratorios,
): LaboratorioComStatus[] {
  const busca = filtro.busca.trim().toLowerCase();
  return itens.filter(({ lab, status }) => {
    if (
      busca &&
      !`${lab.nome} ${localDoLaboratorio(lab)} ${lab.softwares.join(" ")}`
        .toLowerCase()
        .includes(busca)
    ) {
      return false;
    }
    if (lab.capacidade < filtro.capacidadeMinima) return false;
    if (filtro.projetor === "com" && !lab.projetor) return false;
    if (filtro.projetor === "sem" && lab.projetor) return false;
    const livre = status.estado === "livre";
    if (filtro.disponibilidade === "livres" && !livre) return false;
    if (filtro.disponibilidade === "ocupados" && livre) return false;
    return filtro.softwares.every((s) => lab.softwares.includes(s));
  });
}

/** Valor e complemento do quadro "Agora" na página do laboratório. */
export function resumoAgora(status: {
  estado: "livre" | "ocupado" | "manutencao";
  detalhe: string;
}): { valor: string; complemento: string } {
  if (status.estado === "livre") {
    return {
      valor: "Livre",
      complemento: status.detalhe.replace(/^Livre /, ""),
    };
  }
  return {
    valor: status.estado === "ocupado" ? "Ocupado" : "Manutenção",
    complemento: status.detalhe,
  };
}
