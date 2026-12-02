/*
 * Detecção de conflito para reservas avulsas e de grade, alternativas e o
 * melhor laboratório para uma solicitação.
 */
import { addDays, weekdayIndex, type DateKey } from "@/lib/date";

import {
  buscarLaboratorio,
  ehDiaSemAula,
  ocupacao,
  type Ocupacao,
} from "./agenda";
import type { DadosAgenda, HorarioId, Laboratorio } from "./tipos";

/** O que um pedido precisa para caber num laboratório. */
export type Pedido = {
  datas: DateKey[];
  horarios: HorarioId[];
  alunos: number;
  projetor?: boolean;
  softwares?: string[];
};

/** Quem ocupa o laboratório na data em algum dos horários, ou null. */
export function ocupacaoNosHorarios(
  dados: DadosAgenda,
  labId: string,
  data: DateKey,
  horarios: HorarioId[],
): Ocupacao | null {
  for (const h of horarios) {
    const o = ocupacao(dados, labId, data, h);
    if (o) return o;
  }
  return null;
}

/** Datas do pedido em que o laboratório já está ocupado em algum dos horários. */
export function datasEmConflito(
  dados: DadosAgenda,
  labId: string,
  datas: DateKey[],
  horarios: HorarioId[],
): DateKey[] {
  return datas.filter((data) =>
    ocupacaoNosHorarios(dados, labId, data, horarios),
  );
}

export type VerificacaoDoLaboratorio = {
  lab: Laboratorio;
  conflitos: DateKey[];
  comporta: boolean;
  /** Comporta os alunos e está livre em todas as datas. */
  ok: boolean;
};

export function verificarLaboratorio(
  dados: DadosAgenda,
  labId: string,
  pedido: Pedido,
): VerificacaoDoLaboratorio {
  const lab = buscarLaboratorio(dados, labId);
  const conflitos = datasEmConflito(
    dados,
    labId,
    pedido.datas,
    pedido.horarios,
  );
  const comporta = lab.capacidade >= pedido.alunos;
  return { lab, conflitos, comporta, ok: comporta && conflitos.length === 0 };
}

/**
 * Laboratórios que atendem ao pedido, em ordem de preferência: primeiro os
 * que têm (ou não têm) projetor como pedido, depois o menor que comporta.
 */
export function laboratoriosQueAtendem(
  dados: DadosAgenda,
  pedido: Pedido,
): VerificacaoDoLaboratorio[] {
  const querProjetor = !!pedido.projetor;
  return dados.laboratorios
    .map((l) => verificarLaboratorio(dados, l.id, pedido))
    .filter((v) => v.ok)
    .sort(
      (a, b) =>
        Number(b.lab.projetor === querProjetor) -
          Number(a.lab.projetor === querProjetor) ||
        a.lab.capacidade - b.lab.capacidade,
    );
}

/** O laboratório sugerido ao administrador para aprovar o pedido. */
export function melhorLaboratorio(
  dados: DadosAgenda,
  pedido: Pedido,
): string | null {
  return laboratoriosQueAtendem(dados, pedido)[0]?.lab.id ?? null;
}

/**
 * Laboratórios oferecidos na aprovação: até três que atendem e, se não
 * estiver entre eles, o preferido pelo professor no topo da lista.
 */
export function opcoesParaAprovacao(
  dados: DadosAgenda,
  pedido: Pedido & { labPreferido?: string },
): VerificacaoDoLaboratorio[] {
  const opcoes = laboratoriosQueAtendem(dados, pedido).slice(0, 3);
  const pref = pedido.labPreferido;
  if (pref && !opcoes.some((o) => o.lab.id === pref)) {
    opcoes.unshift(verificarLaboratorio(dados, pref, pedido));
  }
  return opcoes;
}

/** Laboratório que já vem marcado na aprovação. */
export function escolhaInicial(
  dados: DadosAgenda,
  pedido: Pedido & { labPreferido?: string },
): string | null {
  const pref = pedido.labPreferido;
  if (pref && verificarLaboratorio(dados, pref, pedido).ok) return pref;
  return melhorLaboratorio(dados, pedido);
}

/**
 * Alternativas no formulário de reserva: outros laboratórios livres em todas
 * as datas, que comportam os alunos e têm o projetor e os softwares pedidos.
 * Os menores primeiro.
 */
export function alternativas(
  dados: DadosAgenda,
  pedido: Pedido & { labAtual: string },
  limite = 3,
): Laboratorio[] {
  const softwares = pedido.softwares ?? [];
  return dados.laboratorios
    .filter(
      (l) =>
        l.id !== pedido.labAtual &&
        l.capacidade >= pedido.alunos &&
        (!pedido.projetor || l.projetor) &&
        softwares.every((s) => l.softwares.includes(s)) &&
        datasEmConflito(dados, l.id, pedido.datas, pedido.horarios).length ===
          0,
    )
    .sort((a, b) => a.capacidade - b.capacidade)
    .slice(0, limite);
}

/** Softwares pedidos que o laboratório não tem. */
export function softwaresFaltando(lab: Laboratorio, softwares: string[]) {
  return softwares.filter((s) => !lab.softwares.includes(s));
}

/** Aviso para quem aprova, ou undefined se o laboratório tem tudo. */
export function avisoDeSoftware(faltando: string[]): string | undefined {
  return faltando.length > 0 ? `Não tem ${faltando.join(", ")}` : undefined;
}

/**
 * Datas de uma reserva de grade: o mesmo dia da semana (0 = segunda) entre
 * início e fim, pulando fins de semana, feriados e recessos.
 */
export function datasDaGrade(
  dados: Pick<DadosAgenda, "feriados">,
  diaDaSemana: number,
  inicio: DateKey,
  fim: DateKey,
): DateKey[] {
  const datas: DateKey[] = [];
  let data = addDays(inicio, (diaDaSemana - weekdayIndex(inicio) + 7) % 7);
  while (data <= fim) {
    if (!ehDiaSemAula(dados, data)) datas.push(data);
    data = addDays(data, 7);
  }
  return datas;
}

/**
 * Datas de uma grade em vários dias da semana (ex.: terças e quintas), em
 * ordem, menos as que o professor tirou porque não vai usar o laboratório.
 */
export function datasDaGradeNosDias(
  dados: Pick<DadosAgenda, "feriados">,
  diasDaSemana: number[],
  inicio: DateKey,
  fim: DateKey,
  excluidas: DateKey[] = [],
): DateKey[] {
  return Array.from(
    new Set(diasDaSemana.flatMap((d) => datasDaGrade(dados, d, inicio, fim))),
  )
    .filter((d) => !excluidas.includes(d))
    .sort();
}
