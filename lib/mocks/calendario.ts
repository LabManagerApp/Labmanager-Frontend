import type { DateKey } from "@/lib/date";

/** Feriados de 2026 que caem no semestre e no calendário exibido. */
export const FERIADOS: DateKey[] = [
  "2026-10-12", // Nossa Senhora Aparecida
  "2026-11-02", // Finados
  "2026-11-20", // Consciência Negra
  "2026-12-25", // Natal
];

/** Semestre letivo 2026/2. As reservas de grade valem dentro dele. */
export const SEMESTRE = {
  nome: "2026/2",
  inicio: "2026-08-03",
  fim: "2026-12-09",
} as const;
