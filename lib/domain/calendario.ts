/*
 * Calendário do semestre (só o administrador): datas do semestre, prazo para
 * pedir grade e os períodos sem aula (feriados e recessos). Os períodos
 * viram a lista `feriados` que as regras de ocupação já usam.
 */
import { addDays, isWeekend, type DateKey } from "@/lib/date";

import { HORARIOS } from "./horarios";
import { ocupacao } from "./agenda";
import type { DadosAgenda, PeriodoSemAula, Semestre } from "./tipos";

/** Todos os dias de um período, do início ao fim. */
export function diasDoPeriodo(inicio: DateKey, fim: DateKey): DateKey[] {
  const dias: DateKey[] = [];
  for (let d = inicio; d <= fim; d = addDays(d, 1)) dias.push(d);
  return dias;
}

/** Dias úteis sem aula, sem repetição e em ordem, a partir dos períodos. */
export function diasSemAulaDosPeriodos(periodos: PeriodoSemAula[]): DateKey[] {
  const dias = new Set<DateKey>();
  for (const p of periodos) {
    for (const d of diasDoPeriodo(p.inicio, p.fim)) {
      if (!isWeekend(d)) dias.add(d);
    }
  }
  return [...dias].sort();
}

/** Ainda dá para pedir reserva de grade na data de hoje? */
export function gradeAberta(
  hoje: DateKey,
  semestre: Pick<Semestre, "prazoGrade">,
): boolean {
  return hoje <= semestre.prazoGrade;
}

export type ErrosDoSemestre = Partial<Record<keyof Semestre, string>>;

export function validarSemestre(s: Semestre): ErrosDoSemestre {
  const erros: ErrosDoSemestre = {};
  if (!s.nome.trim()) erros.nome = "Informe o nome do semestre, como 2026/2.";
  if (!s.inicio) erros.inicio = "Informe o primeiro dia de aula.";
  if (!s.fim) erros.fim = "Informe o último dia de aula.";
  else if (s.inicio && s.fim <= s.inicio)
    erros.fim = "O fim precisa ser depois do início.";
  if (!s.prazoGrade) erros.prazoGrade = "Informe até quando vale pedir grade.";
  else if (
    s.inicio &&
    s.fim &&
    (s.prazoGrade < s.inicio || s.prazoGrade > s.fim)
  )
    erros.prazoGrade = "O prazo precisa ficar dentro do semestre.";
  return erros;
}

export type FormularioDePeriodo = {
  inicio: DateKey | "";
  fim: DateKey | "";
  descricao: string;
  tipo: PeriodoSemAula["tipo"];
};

export type ErrosDoPeriodo = Partial<Record<keyof FormularioDePeriodo, string>>;

export function periodoVazio(): FormularioDePeriodo {
  return { inicio: "", fim: "", descricao: "", tipo: "feriado" };
}

export function validarPeriodo(p: FormularioDePeriodo): ErrosDoPeriodo {
  const erros: ErrosDoPeriodo = {};
  if (!p.descricao.trim()) erros.descricao = "Dê um nome, como Carnaval.";
  if (!p.inicio) erros.inicio = "Informe o dia.";
  if (p.fim && p.inicio && p.fim < p.inicio)
    erros.fim = "O fim não pode ser antes do início.";
  return erros;
}

/** Próximo id livre para um período novo. */
export function proximoIdDePeriodo(periodos: PeriodoSemAula[]): string {
  let n = periodos.length + 1;
  while (periodos.some((p) => p.id === `p-${n}`)) n++;
  return `p-${n}`;
}

/** O período salvo: um dia só quando o fim fica em branco. */
export function periodoDoFormulario(
  p: FormularioDePeriodo,
  periodos: PeriodoSemAula[],
): PeriodoSemAula {
  const inicio = p.inicio as DateKey;
  return {
    id: proximoIdDePeriodo(periodos),
    inicio,
    fim: (p.fim || inicio) as DateKey,
    descricao: p.descricao.trim().replace(/\s+/g, " "),
    tipo: p.tipo,
  };
}

/**
 * Aulas já reservadas que caem no período (RF-007, EX-007b): o administrador
 * vê quantas serão afetadas antes de confirmar.
 */
export function aulasAfetadas(
  dados: DadosAgenda,
  inicio: DateKey,
  fim: DateKey,
): number {
  let total = 0;
  for (const data of diasDoPeriodo(inicio, fim)) {
    if (isWeekend(data)) continue;
    for (const lab of dados.laboratorios) {
      for (let h = 0; h < HORARIOS.length; h++) {
        const o = ocupacao(dados, lab.id, data, h);
        if (o && o.tipo !== "manutencao") total++;
      }
    }
  }
  return total;
}

/** Períodos em ordem de data. */
export function periodosEmOrdem(periodos: PeriodoSemAula[]): PeriodoSemAula[] {
  return [...periodos].sort(
    (a, b) => a.inicio.localeCompare(b.inicio) || a.fim.localeCompare(b.fim),
  );
}
