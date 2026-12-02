import {
  HORARIOS,
  inicioDoHorario,
  rotuloDoHorario,
} from "@/lib/domain/horarios";

/** Horários de aula no formato que a grade semanal espera ("07h40"). */
export const HORARIOS_DA_GRADE = HORARIOS.map((h) => ({
  start: h.inicio.replace(":", "h"),
  end: h.fim.replace(":", "h"),
}));

export { inicioDoHorario, rotuloDoHorario };

/** Tipo de evento do domínio para o tipo que a grade semanal desenha. */
export const TIPO_DO_EVENTO = {
  grade: "grade",
  avulsa: "avulsa",
  pendente: "pending",
  manutencao: "maintenance",
} as const;
