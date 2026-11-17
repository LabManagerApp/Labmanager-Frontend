/*
 * Prancheta: laboratórios livres numa data e horário, comparados com o que
 * o pedido precisa (número de alunos e projetor).
 */
import type { DateKey } from "@/lib/date";

import { ocupacao } from "./agenda";
import type { DadosAgenda, HorarioId, Laboratorio } from "./tipos";
import { HORARIOS } from "./horarios";

export type PedidoDaPrancheta = {
  alunos: number;
  projetor: boolean;
};

export type ResultadoDaPrancheta = {
  lab: Laboratorio;
  /** Comporta os alunos e tem projetor, se pedido. */
  atende: boolean;
  lugaresQueFaltam: number;
  faltaProjetor: boolean;
  /** "Comporta 38 alunos e tem projetor" ou "Faltam 2 lugares e não tem projetor". */
  nota: string;
  /** Quanto menor, melhor a compatibilidade com o pedido. */
  pontuacao: number;
};

export type OrdemDaPrancheta = "compatibilidade" | "capacidade";

function primeiraMaiuscula(texto: string) {
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

export function avaliarLaboratorio(
  lab: Laboratorio,
  pedido: PedidoDaPrancheta,
): ResultadoDaPrancheta {
  const lugaresQueFaltam = Math.max(0, pedido.alunos - lab.capacidade);
  const faltaProjetor = pedido.projetor && !lab.projetor;
  const atende = lugaresQueFaltam === 0 && !faltaProjetor;

  const motivos: string[] = [];
  if (lugaresQueFaltam) motivos.push(`faltam ${lugaresQueFaltam} lugares`);
  if (faltaProjetor) motivos.push("não tem projetor");

  return {
    lab,
    atende,
    lugaresQueFaltam,
    faltaProjetor,
    nota: atende
      ? `Comporta ${pedido.alunos} alunos${pedido.projetor ? " e tem projetor" : ""}`
      : primeiraMaiuscula(motivos.join(" e ")),
    pontuacao:
      (atende ? 0 : 1000) + lugaresQueFaltam * 10 + (faltaProjetor ? 5 : 0),
  };
}

/**
 * Laboratórios livres na data e horário (manutenção conta como ocupado),
 * já ordenados: por compatibilidade com o pedido ou do maior para o menor.
 */
export function laboratoriosLivres(
  dados: DadosAgenda,
  data: DateKey,
  horario: HorarioId,
  pedido: PedidoDaPrancheta,
  ordem: OrdemDaPrancheta = "compatibilidade",
): ResultadoDaPrancheta[] {
  const livres = dados.laboratorios
    .filter((lab) => !ocupacao(dados, lab.id, data, horario))
    .map((lab) => avaliarLaboratorio(lab, pedido));

  return livres.sort(
    ordem === "compatibilidade"
      ? (a, b) =>
          a.pontuacao - b.pontuacao || a.lab.capacidade - b.lab.capacidade
      : (a, b) => b.lab.capacidade - a.lab.capacidade,
  );
}

/** Quantos laboratórios estão livres em cada horário de aula do dia. */
export function livresPorHorario(dados: DadosAgenda, data: DateKey): number[] {
  return HORARIOS.map(
    (_, h) =>
      dados.laboratorios.filter((lab) => !ocupacao(dados, lab.id, data, h))
        .length,
  );
}
