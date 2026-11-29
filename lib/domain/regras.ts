/*
 * Regras de prazo e de validação das ações do sistema.
 */
import { parseDateKey, type DateKey } from "@/lib/date";

import { HORARIOS, minutos, primeiroHorario } from "./horarios";
import type { Agora, HorarioId, Solicitacao } from "./tipos";

/** Antecedência mínima para o professor cancelar uma aula, em horas. */
export const HORAS_PARA_CANCELAR = 24;

/** Tamanho mínimo da justificativa ao negar uma solicitação. */
export const MINIMO_JUSTIFICATIVA = 20;

function instante(data: DateKey, hora: string): number {
  return parseDateKey(data).getTime() + minutos(hora) * 60_000;
}

/** Horas que faltam do momento de referência até o início da aula. */
export function horasAteAAula(
  agora: Agora,
  data: DateKey,
  horario: HorarioId,
): number {
  const fim = instante(data, HORARIOS[horario].inicio);
  return (fim - instante(agora.data, agora.hora)) / 3_600_000;
}

/**
 * O professor pode cancelar uma aula até 24 horas antes do horário. Com 24
 * horas ou menos de antecedência, só a coordenação ou o administrador cancela.
 */
export function podeCancelarAula(
  agora: Agora,
  data: DateKey,
  horario: HorarioId,
): boolean {
  return horasAteAAula(agora, data, horario) > HORAS_PARA_CANCELAR;
}

export function justificativaValida(texto: string): boolean {
  return texto.trim().length >= MINIMO_JUSTIFICATIVA;
}

/** Datas que ainda vão acontecer, a partir do momento de referência. */
export function datasFuturas(
  agora: Agora,
  datas: DateKey[],
  horario: HorarioId,
): DateKey[] {
  return datas.filter((d) => horasAteAAula(agora, d, horario) > 0);
}

/** Aulas de uma solicitação que ainda vão acontecer: nem passaram, nem foram canceladas. */
export function restantesDa(
  s: Pick<Solicitacao, "datas" | "horarios">,
  canceladas: DateKey[],
  agora: Agora,
): DateKey[] {
  return datasFuturas(
    agora,
    s.datas.filter((d) => !canceladas.includes(d)),
    primeiroHorario(s.horarios),
  );
}
