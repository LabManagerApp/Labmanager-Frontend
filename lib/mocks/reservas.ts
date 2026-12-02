import { datasDaGrade } from "@/lib/domain/conflito";
import type { Reserva } from "@/lib/domain/tipos";

import { FERIADOS, SEMESTRE } from "./calendario";

/*
 * Grade semanal do semestre (as aulas fixas de cada laboratório) e as
 * reservas avulsas, do protótipo. Dia da semana: 0 = segunda … 4 = sexta.
 * Horário: índice em HORARIOS (2 = 18h45, 3 = 20h35).
 */
const GRADE: [
  lab: string,
  dia: number,
  horario: number,
  disciplina: string,
  responsavel: string,
  solicitacao?: string,
][] = [
  ["lab-01", 0, 2, "Programação Web", "andre-pires"],
  ["lab-01", 1, 2, "Estrutura de Dados", "paulo-nogueira"],
  ["lab-01", 3, 2, "Estrutura de Dados", "paulo-nogueira"],
  ["lab-01", 2, 0, "Lógica de Programação", "helena-costa"],
  ["lab-01", 4, 3, "Sistemas Operacionais", "andre-pires"],
  ["lab-02", 0, 0, "Introdução à Computação", "helena-costa"],
  ["lab-02", 2, 3, "Programação Web", "andre-pires"],
  ["lab-02", 3, 3, "Desenvolvimento Mobile", "marina-duarte", "r7"],
  ["lab-03", 0, 0, "Algoritmos", "helena-costa"],
  ["lab-03", 2, 0, "Algoritmos", "helena-costa"],
  ["lab-03", 2, 2, "Engenharia de Software", "marina-duarte", "r9"],
  ["lab-03", 1, 2, "Projeto Integrador", "andre-pires"],
  ["lab-04", 0, 2, "Algoritmos", "helena-costa"],
  ["lab-04", 3, 2, "Algoritmos", "helena-costa"],
  ["lab-04", 2, 2, "Inteligência Artificial", "paulo-nogueira"],
  ["lab-05", 0, 3, "Segurança da Informação", "andre-pires"],
  ["lab-05", 1, 3, "Redes de Computadores", "andre-pires"],
  ["lab-05", 3, 3, "Redes de Computadores", "andre-pires"],
  ["lab-07", 0, 3, "Programação Orientada a Objetos", "paulo-nogueira"],
  ["lab-07", 1, 1, "Modelagem de Negócios", "helena-costa"],
  ["lab-07", 3, 1, "Programação Orientada a Objetos", "paulo-nogueira"],
  ["lab-08", 1, 1, "Desenho Técnico", "rui-moraes"],
  ["lab-08", 3, 1, "Desenho Técnico", "rui-moraes"],
];

const AVULSAS: [
  lab: string,
  data: string,
  horario: number,
  disciplina: string,
  responsavel: string,
  solicitacao?: string,
][] = [
  ["lab-02", "2026-11-13", 2, "Oficina de Git", "marina-duarte", "r10"],
  ["lab-03", "2026-11-18", 3, "Semana de Tecnologia", "coordenacao-si"],
  ["lab-03", "2026-11-25", 3, "Semana de Tecnologia", "coordenacao-si"],
  ["lab-07", "2026-11-19", 2, "Palestra de Carreira", "coordenacao-si"],
];

export function reservasIniciais(): Reserva[] {
  const grade: Reserva[] = GRADE.map(
    ([labId, dia, horario, disciplina, responsavelId, solicitacaoId], i) => ({
      id: `grade-${String(i + 1).padStart(2, "0")}`,
      labId,
      tipo: "grade",
      horario,
      datas: datasDaGrade(
        { feriados: FERIADOS },
        dia,
        SEMESTRE.inicio,
        SEMESTRE.fim,
      ),
      datasCanceladas: [],
      disciplina,
      responsavelId,
      solicitacaoId,
      status: "ativa",
    }),
  );

  const avulsas: Reserva[] = AVULSAS.map(
    ([labId, data, horario, disciplina, responsavelId, solicitacaoId], i) => ({
      id: `avulsa-${String(i + 1).padStart(2, "0")}`,
      labId,
      tipo: "avulsa",
      horario,
      datas: [data],
      datasCanceladas: [],
      disciplina,
      responsavelId,
      solicitacaoId,
      status: "ativa",
    }),
  );

  // Reserva que a professora cancelou antes da demonstração.
  const cancelada: Reserva = {
    id: "avulsa-05",
    labId: "lab-08",
    tipo: "avulsa",
    horario: 2,
    datas: ["2026-11-05"],
    datasCanceladas: [],
    disciplina: "Banca de TCC",
    responsavelId: "marina-duarte",
    solicitacaoId: "r11",
    status: "cancelada",
  };

  return [...grade, ...avulsas, cancelada];
}
