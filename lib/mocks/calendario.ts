import type { DateKey } from "@/lib/date";
import { diasSemAulaDosPeriodos } from "@/lib/domain/calendario";
import type { PeriodoSemAula, Semestre } from "@/lib/domain/tipos";

/** Semestre letivo 2026/2. As reservas de grade valem dentro dele. */
export const SEMESTRE: Semestre = {
  nome: "2026/2",
  inicio: "2026-08-03",
  fim: "2026-12-09",
  // Depois desta data só vale reserva avulsa. Fica depois do "agora" da
  // demonstração (12 nov) para a grade continuar aberta; o administrador
  // pode antecipar no Calendário para mostrar o bloqueio.
  prazoGrade: "2026-11-27",
};

/** Feriados e recessos de 2026 que caem no semestre e no calendário exibido. */
export const PERIODOS_SEM_AULA: PeriodoSemAula[] = [
  {
    id: "p-aparecida",
    inicio: "2026-10-12",
    fim: "2026-10-12",
    descricao: "Nossa Senhora Aparecida",
    tipo: "feriado",
  },
  {
    id: "p-finados",
    inicio: "2026-11-02",
    fim: "2026-11-02",
    descricao: "Finados",
    tipo: "feriado",
  },
  {
    id: "p-consciencia-negra",
    inicio: "2026-11-20",
    fim: "2026-11-20",
    descricao: "Consciência Negra",
    tipo: "feriado",
  },
  {
    id: "p-natal",
    inicio: "2026-12-25",
    fim: "2026-12-25",
    descricao: "Natal",
    tipo: "feriado",
  },
];

/** Os dias sem aula que o resto do sistema usa (calculados dos períodos). */
export const FERIADOS: DateKey[] = diasSemAulaDosPeriodos(PERIODOS_SEM_AULA);
