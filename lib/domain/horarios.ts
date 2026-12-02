import type { Agora, HorarioId } from "./tipos";

/** Os seis horários de aula da universidade. */
export const HORARIOS = [
  { inicio: "07:40", fim: "09:20" },
  { inicio: "09:40", fim: "11:20" },
  { inicio: "13:30", fim: "15:10" },
  { inicio: "15:20", fim: "17:00" },
  { inicio: "18:45", fim: "20:25" },
  { inicio: "20:35", fim: "22:15" },
] as const;

/** "18:45" → "18h45" */
export function formatarHora(hora: string): string {
  return hora.replace(":", "h");
}

export function inicioDoHorario(horario: HorarioId): string {
  return formatarHora(HORARIOS[horario].inicio);
}

export function fimDoHorario(horario: HorarioId): string {
  return formatarHora(HORARIOS[horario].fim);
}

/** "18h45–20h25" */
export function rotuloDoHorario(horario: HorarioId): string {
  return `${inicioDoHorario(horario)}–${fimDoHorario(horario)}`;
}

/**
 * Rótulo de vários horários: "18h45–22h15" quando são seguidos, ou
 * "07h40–09h20 e 13h30–15h10" quando há intervalo entre eles.
 */
export function rotuloDosHorarios(horarios: HorarioId[]): string {
  const ordem = [...horarios].sort((a, b) => a - b);
  const blocos: HorarioId[][] = [];
  for (const h of ordem) {
    const ultimo = blocos.at(-1);
    if (ultimo && h === ultimo.at(-1)! + 1) ultimo.push(h);
    else blocos.push([h]);
  }
  const textos = blocos.map(
    (b) => `${inicioDoHorario(b[0])}–${fimDoHorario(b.at(-1)!)}`,
  );
  return textos.length > 1
    ? `${textos.slice(0, -1).join(", ")} e ${textos.at(-1)}`
    : (textos[0] ?? "");
}

/**
 * Horários dentro de uma frase: "das 18h45 às 22h15" quando são seguidos,
 * ou "em 07h40–09h20 e 13h30–15h10".
 */
export function textoDosHorarios(horarios: HorarioId[]): string {
  const ordem = [...horarios].sort((a, b) => a - b);
  const seguidos = ordem.every((h, i) => i === 0 || h === ordem[i - 1] + 1);
  return seguidos && ordem.length > 0
    ? `das ${inicioDoHorario(ordem[0])} às ${fimDoHorario(ordem.at(-1)!)}`
    : `em ${rotuloDosHorarios(ordem)}`;
}

/** O primeiro horário do pedido: é por ele que conta o prazo de 24 horas. */
export function primeiroHorario(horarios: HorarioId[]): HorarioId {
  return Math.min(...horarios);
}

export function minutos(hora: string): number {
  const [h, m] = hora.split(":").map(Number);
  return h * 60 + m;
}

/** Horário de aula em andamento no momento, ou null fora dos horários. */
export function horarioAtual(agora: Agora): HorarioId | null {
  const t = minutos(agora.hora);
  const i = HORARIOS.findIndex(
    (h) => t >= minutos(h.inicio) && t < minutos(h.fim),
  );
  return i >= 0 ? i : null;
}
