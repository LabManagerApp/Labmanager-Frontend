/*
 * Regras de ocupação: quem está num laboratório numa data e horário,
 * o status do laboratório ("Livre até…", "Ocupado") e o que aparece na
 * grade semanal e no calendário do mês.
 */
import {
  addDays,
  buildMonthGrid,
  formatWeekdayDate,
  isWeekend,
  monthOf,
  weekdayIndex,
  type DateKey,
} from "@/lib/date";

import { fimDoHorario, HORARIOS, inicioDoHorario } from "./horarios";
import type {
  DadosAgenda,
  HorarioId,
  Laboratorio,
  Reserva,
  Usuario,
} from "./tipos";

export type Ocupacao =
  | { tipo: "manutencao"; disciplina: "Em manutenção"; responsavel: string }
  | {
      tipo: "grade" | "avulsa";
      reserva: Reserva;
      disciplina: string;
      responsavel: string;
    };

export function buscarLaboratorio(
  dados: Pick<DadosAgenda, "laboratorios">,
  labId: string,
): Laboratorio {
  const lab = dados.laboratorios.find((l) => l.id === labId);
  if (!lab) throw new Error(`Laboratório não encontrado: ${labId}`);
  return lab;
}

/** "Profa. Marina Duarte" */
export function nomeDeExibicao(usuario: Usuario | undefined): string {
  if (!usuario) return "—";
  return usuario.titulo ? `${usuario.titulo} ${usuario.nome}` : usuario.nome;
}

export function nomeDoUsuario(
  dados: Pick<DadosAgenda, "usuarios">,
  id: string,
): string {
  return nomeDeExibicao(dados.usuarios.find((u) => u.id === id));
}

/** Fim de semana, feriado ou recesso. */
export function ehDiaSemAula(
  dados: Pick<DadosAgenda, "feriados">,
  data: DateKey,
): boolean {
  return isWeekend(data) || dados.feriados.includes(data);
}

export function emManutencao(lab: Laboratorio, data: DateKey): boolean {
  const m = lab.manutencao;
  return !!m && data >= m.inicio && data <= m.fim && !isWeekend(data);
}

/** A reserva vale nessa data (está ativa e a ocorrência não foi cancelada). */
export function reservaAconteceEm(reserva: Reserva, data: DateKey): boolean {
  return (
    reserva.status === "ativa" &&
    reserva.datas.includes(data) &&
    !reserva.datasCanceladas.includes(data)
  );
}

/**
 * Quem ocupa o laboratório na data e no horário, ou null se está livre.
 * Mesma ordem do protótipo: manutenção, depois dia sem aula (livre), depois
 * reserva avulsa e por fim reserva de grade.
 */
export function ocupacao(
  dados: DadosAgenda,
  labId: string,
  data: DateKey,
  horario: HorarioId,
): Ocupacao | null {
  const lab = buscarLaboratorio(dados, labId);
  if (emManutencao(lab, data)) {
    const volta = addDays(lab.manutencao!.fim, 1);
    const proximoDiaUtil = isWeekend(volta)
      ? addDays(volta, 7 - weekdayIndex(volta))
      : volta;
    return {
      tipo: "manutencao",
      disciplina: "Em manutenção",
      responsavel: `Volta na ${formatWeekdayDate(proximoDiaUtil)}`,
    };
  }
  if (ehDiaSemAula(dados, data)) return null;

  const daqui = dados.reservas.filter(
    (r) =>
      r.labId === labId && r.horario === horario && reservaAconteceEm(r, data),
  );
  const reserva =
    daqui.find((r) => r.tipo === "avulsa") ??
    daqui.find((r) => r.tipo === "grade");
  if (!reserva) return null;
  return {
    tipo: reserva.tipo,
    reserva,
    disciplina: reserva.disciplina,
    responsavel: nomeDoUsuario(dados, reserva.responsavelId),
  };
}

export type StatusLaboratorio = {
  estado: "livre" | "ocupado" | "manutencao";
  /** "Livre até 20h35", "Estrutura de Dados · Prof. Paulo Nogueira · até 20h25"… */
  detalhe: string;
  ocupacao: Ocupacao | null;
};

/** Próximo horário ocupado no mesmo dia, para o "Livre até…". */
export function livreAte(
  dados: DadosAgenda,
  labId: string,
  data: DateKey,
  horario: HorarioId,
): string {
  for (let k = horario + 1; k < HORARIOS.length; k++) {
    if (ocupacao(dados, labId, data, k))
      return `Livre até ${inicioDoHorario(k)}`;
  }
  return "Livre o resto do dia";
}

export function statusDoLaboratorio(
  dados: DadosAgenda,
  labId: string,
  data: DateKey,
  horario: HorarioId,
): StatusLaboratorio {
  const o = ocupacao(dados, labId, data, horario);
  if (!o) {
    return {
      estado: "livre",
      detalhe: livreAte(dados, labId, data, horario),
      ocupacao: null,
    };
  }
  if (o.tipo === "manutencao") {
    const lab = buscarLaboratorio(dados, labId);
    return {
      estado: "manutencao",
      detalhe: `Em manutenção até ${formatWeekdayDate(lab.manutencao!.fim)}`,
      ocupacao: o,
    };
  }
  return {
    estado: "ocupado",
    detalhe: `${o.disciplina} · ${o.responsavel} · até ${fimDoHorario(horario)}`,
    ocupacao: o,
  };
}

export type EventoDaAgenda = {
  data: DateKey;
  horario: HorarioId;
  tipo: "grade" | "avulsa" | "pendente" | "manutencao";
  titulo: string;
  /** Professor ou responsável; "Manutenção" ou "Aguardando aprovação". */
  subtitulo: string;
  /** Quem reservou ou pediu, com o nome completo; vazio na manutenção. */
  responsavel?: string;
  responsavelId?: string;
};

/**
 * Eventos de um laboratório nos dias pedidos, para a grade semanal.
 * Solicitações pendentes que pedem este laboratório aparecem nos horários
 * que ainda estão livres, como "Aguardando aprovação".
 */
export function eventosDoLaboratorio(
  dados: DadosAgenda,
  labId: string,
  dias: DateKey[],
  { pendentes = true }: { pendentes?: boolean } = {},
): EventoDaAgenda[] {
  const eventos: EventoDaAgenda[] = [];
  for (const data of dias) {
    for (let h = 0; h < HORARIOS.length; h++) {
      const o = ocupacao(dados, labId, data, h);
      if (o) {
        eventos.push({
          data,
          horario: h,
          tipo: o.tipo,
          titulo: o.disciplina,
          subtitulo: o.tipo === "manutencao" ? "Manutenção" : o.responsavel,
          ...(o.tipo === "manutencao"
            ? {}
            : {
                responsavel: o.responsavel,
                responsavelId: o.reserva.responsavelId,
              }),
        });
        continue;
      }
      if (!pendentes || ehDiaSemAula(dados, data)) continue;
      const pendente = dados.solicitacoes.find(
        (s) =>
          s.status === "pendente" &&
          s.labPreferido === labId &&
          s.horarios.includes(h) &&
          s.datas.includes(data),
      );
      if (pendente) {
        eventos.push({
          data,
          horario: h,
          tipo: "pendente",
          titulo: pendente.disciplina,
          subtitulo: "Aguardando aprovação",
          responsavel: nomeDoUsuario(dados, pendente.professorId),
          responsavelId: pendente.professorId,
        });
      }
    }
  }
  return eventos;
}

/** Aulas de um laboratório por dia do mês (dias úteis com pelo menos uma). */
export function aulasNoMes(
  dados: DadosAgenda,
  labId: string,
  ano: number,
  mes: number,
): Record<DateKey, number> {
  const resultado: Record<DateKey, number> = {};
  for (const data of buildMonthGrid(ano, mes)) {
    if (monthOf(data) !== mes || ehDiaSemAula(dados, data)) continue;
    let aulas = 0;
    for (let h = 0; h < HORARIOS.length; h++) {
      if (ocupacao(dados, labId, data, h)) aulas++;
    }
    if (aulas > 0) resultado[data] = aulas;
  }
  return resultado;
}

export type AulaDoDia = {
  horario: HorarioId;
  labId: string;
  tipo: "grade" | "avulsa";
  disciplina: string;
  responsavel: string;
};

/** Aulas de um dia em todos os laboratórios (ou nos filtrados), por horário. */
export function aulasDoDia(
  dados: DadosAgenda,
  data: DateKey,
  labIds: string[] = dados.laboratorios.map((l) => l.id),
): AulaDoDia[] {
  const aulas: AulaDoDia[] = [];
  for (let h = 0; h < HORARIOS.length; h++) {
    for (const labId of labIds) {
      const o = ocupacao(dados, labId, data, h);
      if (o && o.tipo !== "manutencao") {
        aulas.push({
          horario: h,
          labId,
          tipo: o.tipo,
          disciplina: o.disciplina,
          responsavel: o.responsavel,
        });
      }
    }
  }
  return aulas;
}

/** Dias do mês (dias letivos) em que pelo menos um dos laboratórios tem aula. */
export function diasComAulaNoMes(
  dados: DadosAgenda,
  labIds: string[],
  ano: number,
  mes: number,
): DateKey[] {
  return buildMonthGrid(ano, mes).filter(
    (data) =>
      monthOf(data) === mes &&
      !ehDiaSemAula(dados, data) &&
      aulasDoDia(dados, data, labIds).length > 0,
  );
}
