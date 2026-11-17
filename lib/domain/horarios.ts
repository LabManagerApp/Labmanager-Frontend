import type { Agora, HorarioId } from "./tipos";

/** Os seis horários de aula da universidade. */
export const HORARIOS = [
  { inicio: "07:30", fim: "09:10" },
  { inicio: "09:20", fim: "11:00" },
  { inicio: "13:30", fim: "15:10" },
  { inicio: "15:20", fim: "17:00" },
  { inicio: "19:00", fim: "20:40" },
  { inicio: "20:50", fim: "22:30" },
] as const;

/** "19:00" → "19h00" */
export function formatarHora(hora: string): string {
  return hora.replace(":", "h");
}

export function inicioDoHorario(horario: HorarioId): string {
  return formatarHora(HORARIOS[horario].inicio);
}

export function fimDoHorario(horario: HorarioId): string {
  return formatarHora(HORARIOS[horario].fim);
}

/** "19h00–20h40" */
export function rotuloDoHorario(horario: HorarioId): string {
  return `${inicioDoHorario(horario)}–${fimDoHorario(horario)}`;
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
