import { datasDaGrade } from "@/lib/domain/conflito";
import type { Reserva } from "@/lib/domain/tipos";

import { FERIADOS, SEMESTRE } from "./calendario";

/*
 * Grade semanal do semestre (as aulas fixas de cada laboratório) e as
 * reservas avulsas, do protótipo. Dia da semana: 0 = segunda … 4 = sexta.
 * Horário: índice em HORARIOS (4 = 19h00, 5 = 20h35).
 */
const GRADE: [
  lab: string,
  dia: number,
  horario: number,
  disciplina: string,
  responsavel: string,
  solicitacao?: string,
][] = [
  ["lab-01", 0, 4, "Programação Web", "andre-pires"],
  ["lab-01", 1, 4, "Estrutura de Dados", "paulo-nogueira"],
  ["lab-01", 3, 4, "Estrutura de Dados", "paulo-nogueira"],
  ["lab-01", 2, 0, "Lógica de Programação", "helena-costa"],
  ["lab-01", 4, 5, "Sistemas Operacionais", "andre-pires"],
  ["lab-02", 0, 0, "Introdução à Computação", "helena-costa"],
  ["lab-02", 2, 5, "Programação Web", "andre-pires"],
  ["lab-02", 3, 5, "Desenvolvimento Mobile", "marina-duarte", "r7"],
  ["lab-03", 0, 0, "Algoritmos", "helena-costa"],
  ["lab-03", 2, 0, "Algoritmos", "helena-costa"],
  ["lab-03", 2, 4, "Engenharia de Software", "marina-duarte", "r9"],
  ["lab-03", 4, 2, "Banco de Dados", "paulo-nogueira"],
  ["lab-03", 1, 4, "Projeto Integrador", "andre-pires"],
  ["lab-04", 0, 4, "Algoritmos", "helena-costa"],
  ["lab-04", 3, 4, "Algoritmos", "helena-costa"],
  ["lab-04", 1, 2, "Python para Dados", "marina-duarte"],
  ["lab-04", 2, 4, "Inteligência Artificial", "paulo-nogueira"],
  ["lab-05", 0, 5, "Segurança da Informação", "andre-pires"],
  ["lab-05", 1, 5, "Redes de Computadores", "andre-pires"],
  ["lab-05", 3, 5, "Redes de Computadores", "andre-pires"],
  ["lab-07", 0, 5, "Programação Orientada a Objetos", "paulo-nogueira"],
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
  ["lab-02", "2026-11-13", 4, "Oficina de Git", "marina-duarte", "r10"],
  ["lab-03", "2026-11-18", 5, "Semana de Tecnologia", "coordenacao-si"],
  ["lab-03", "2026-11-25", 5, "Semana de Tecnologia", "coordenacao-si"],
  ["lab-07", "2026-11-19", 4, "Palestra de Carreira", "coordenacao-si"],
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
    horario: 4,
    datas: ["2026-11-05"],
    datasCanceladas: [],
    disciplina: "Banca de TCC",
    responsavelId: "marina-duarte",
    solicitacaoId: "r11",
    status: "cancelada",
  };

  return [...grade, ...avulsas, cancelada];
}
