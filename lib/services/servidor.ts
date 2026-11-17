/*
 * Serviços do servidor: o que as API Routes leem. Funções puras sobre os
 * dados de demonstração, sem o estado do navegador. Para usar um banco de
 * verdade, só este módulo e o lib/services/index.ts mudam.
 */
import { addDays, parseDateKey, type DateKey, toDateKey } from "@/lib/date";
import {
  buscarLaboratorio,
  eventosDoLaboratorio,
  ehDiaSemAula,
  statusDoLaboratorio,
} from "@/lib/domain/agenda";
import { fimDoHorario, inicioDoHorario } from "@/lib/domain/horarios";
import type {
  DadosAgenda,
  Laboratorio,
  Reserva,
  Solicitacao,
  StatusSolicitacao,
  TipoReserva,
} from "@/lib/domain/tipos";
import { AGORA, dadosIniciais } from "@/lib/mocks";

/** Os dados de demonstração, como estavam no começo (uma cópia nova a cada chamada). */
export function dadosDoServidor(): DadosAgenda {
  return dadosIniciais();
}

/** Lê "AAAA-MM-DD" de um parâmetro, ou null se não for uma data real. */
export function lerData(valor: string | null): DateKey | null {
  if (!valor || !/^\d{4}-\d{2}-\d{2}$/.test(valor)) return null;
  const data = parseDateKey(valor);
  return toDateKey(data) === valor ? valor : null;
}

export type FiltrosDeLaboratorios = {
  bloco?: string;
  projetor?: boolean;
  capacidadeMinima?: number;
  /** "livre" ou "ocupado" agora (quinta, 12 nov 2026, 19h00). */
  situacao?: "livre" | "ocupado";
};

export type LaboratorioNaApi = Laboratorio & {
  statusAgora: { estado: "livre" | "ocupado" | "manutencao"; detalhe: string };
};

function comStatusAgora(
  dados: DadosAgenda,
  lab: Laboratorio,
): LaboratorioNaApi {
  const s = statusDoLaboratorio(dados, lab.id, AGORA.data, 4);
  return { ...lab, statusAgora: { estado: s.estado, detalhe: s.detalhe } };
}

export function listarLaboratorios(
  dados: DadosAgenda,
  filtros: FiltrosDeLaboratorios = {},
): LaboratorioNaApi[] {
  return dados.laboratorios
    .map((lab) => comStatusAgora(dados, lab))
    .filter(
      (lab) =>
        (!filtros.bloco ||
          lab.bloco.toLowerCase() === filtros.bloco.toLowerCase()) &&
        (filtros.projetor === undefined || lab.projetor === filtros.projetor) &&
        (filtros.capacidadeMinima === undefined ||
          lab.capacidade >= filtros.capacidadeMinima) &&
        (!filtros.situacao ||
          (filtros.situacao === "livre") ===
            (lab.statusAgora.estado === "livre")),
    );
}

export function buscarLaboratorioNaApi(
  dados: DadosAgenda,
  id: string,
): LaboratorioNaApi | null {
  const lab = dados.laboratorios.find((l) => l.id === id);
  return lab ? comStatusAgora(dados, lab) : null;
}

export type EventoDaAgendaNaApi = {
  data: DateKey;
  horario: number;
  inicio: string;
  fim: string;
  tipo: "grade" | "avulsa" | "manutencao";
  titulo: string;
  responsavel: string | null;
};

/** Maior intervalo que a agenda devolve de uma vez, em dias. */
export const MAXIMO_DE_DIAS_NA_AGENDA = 62;

/**
 * Agenda de um laboratório entre duas datas: as reservas confirmadas e a
 * manutenção, nos dias com aula. Sem pedidos pendentes.
 */
export function agendaDoLaboratorio(
  dados: DadosAgenda,
  labId: string,
  inicio: DateKey,
  fim: DateKey,
): EventoDaAgendaNaApi[] {
  buscarLaboratorio(dados, labId);
  const dias: DateKey[] = [];
  for (let d = inicio; d <= fim; d = addDays(d, 1)) {
    if (!ehDiaSemAula(dados, d)) dias.push(d);
  }
  return eventosDoLaboratorio(dados, labId, dias, { pendentes: false })
    .filter((e) => e.tipo !== "pendente")
    .map((e) => ({
      data: e.data,
      horario: e.horario,
      inicio: inicioDoHorario(e.horario),
      fim: fimDoHorario(e.horario),
      tipo: e.tipo as "grade" | "avulsa" | "manutencao",
      titulo: e.titulo,
      responsavel: e.tipo === "manutencao" ? null : (e.responsavel ?? null),
    }));
}

export type FiltrosDeSolicitacoes = {
  status?: StatusSolicitacao;
  tipo?: TipoReserva;
  professorId?: string;
};

export function listarSolicitacoes(
  dados: DadosAgenda,
  filtros: FiltrosDeSolicitacoes = {},
): Solicitacao[] {
  return dados.solicitacoes.filter(
    (s) =>
      (!filtros.status || s.status === filtros.status) &&
      (!filtros.tipo || s.tipo === filtros.tipo) &&
      (!filtros.professorId || s.professorId === filtros.professorId),
  );
}

export type FiltrosDeReservas = {
  labId?: string;
  data?: DateKey;
  status?: Reserva["status"];
};

export function listarReservas(
  dados: DadosAgenda,
  filtros: FiltrosDeReservas = {},
): Reserva[] {
  return dados.reservas.filter(
    (r) =>
      (!filtros.labId || r.labId === filtros.labId) &&
      (!filtros.data || r.datas.includes(filtros.data)) &&
      (!filtros.status || r.status === filtros.status),
  );
}
