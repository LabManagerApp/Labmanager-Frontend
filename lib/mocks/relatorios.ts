import type { PeriodoDeRelatorio, Relatorio } from "@/lib/domain/relatorios";

/*
 * Números dos relatórios do protótipo (Relatorios.dc.html). São resumos do
 * semestre: não dá para derivá-los dos poucos dados de exemplo da agenda.
 * A ordem de ocupacaoPorLab e ocupacaoNoturna é a dos laboratórios (Lab 01 a Lab 08).
 */
export const RELATORIOS: Record<PeriodoDeRelatorio, Relatorio> = {
  semestre: {
    id: "semestre",
    rotulo: "Semestre 2026/2",
    descricao: "Uso dos laboratórios de 03 ago a 12 nov de 2026.",
    arquivo: "labmanager-semestre-2026-2",
    indicadores: {
      ocupacaoMedia: 68,
      reservas: 214,
      aprovadas: 92,
      diasAteResposta: 1.4,
      detalhes: [
        "noturno: 84%",
        "31 avulsas, 183 de grade",
        "17 negadas",
        "em média",
      ],
    },
    ocupacaoPorLab: [81, 62, 74, 86, 55, 41, 70, 33],
    ocupacaoNoturna: [92, 78, 88, 95, 71, 40, 84, 28],
    ocupacaoPorTurno: [38, 46, 84],
    demanda: [
      {
        disciplina: "Algoritmos",
        curso: "Ciência da Computação",
        horas: 64,
        turmas: 3,
      },
      {
        disciplina: "Estrutura de Dados",
        curso: "Sistemas de Informação",
        horas: 56,
        turmas: 2,
      },
      {
        disciplina: "Engenharia de Software",
        curso: "Sistemas de Informação",
        horas: 36,
        turmas: 1,
      },
      {
        disciplina: "Redes de Computadores",
        curso: "Sistemas de Informação",
        horas: 36,
        turmas: 2,
      },
      {
        disciplina: "Desenho Técnico",
        curso: "Arquitetura",
        horas: 30,
        turmas: 2,
      },
    ],
    professores: [
      { nome: "Paulo Nogueira", solicitacoes: 14, aprovadas: 13, negadas: 1 },
      { nome: "Helena Costa", solicitacoes: 11, aprovadas: 11, negadas: 0 },
      { nome: "Marina Duarte", solicitacoes: 9, aprovadas: 7, negadas: 2 },
      { nome: "André Pires", solicitacoes: 6, aprovadas: 6, negadas: 0 },
    ],
  },
  outubro: {
    id: "outubro",
    rotulo: "Outubro de 2026",
    descricao: "Uso dos laboratórios em outubro de 2026.",
    arquivo: "labmanager-outubro-2026",
    indicadores: {
      ocupacaoMedia: 71,
      reservas: 62,
      aprovadas: 94,
      diasAteResposta: 1.1,
      detalhes: [
        "noturno: 86%",
        "9 avulsas, 53 de grade",
        "4 negadas",
        "em média",
      ],
    },
    ocupacaoPorLab: [84, 66, 77, 88, 58, 45, 72, 35],
    ocupacaoNoturna: [94, 80, 90, 96, 74, 46, 86, 30],
    ocupacaoPorTurno: [40, 49, 86],
    demanda: [
      {
        disciplina: "Algoritmos",
        curso: "Ciência da Computação",
        horas: 18,
        turmas: 3,
      },
      {
        disciplina: "Estrutura de Dados",
        curso: "Sistemas de Informação",
        horas: 16,
        turmas: 2,
      },
      {
        disciplina: "Redes de Computadores",
        curso: "Sistemas de Informação",
        horas: 12,
        turmas: 2,
      },
      {
        disciplina: "Engenharia de Software",
        curso: "Sistemas de Informação",
        horas: 10,
        turmas: 1,
      },
      {
        disciplina: "Desenho Técnico",
        curso: "Arquitetura",
        horas: 8,
        turmas: 2,
      },
    ],
    professores: [
      { nome: "Paulo Nogueira", solicitacoes: 5, aprovadas: 5, negadas: 0 },
      { nome: "Helena Costa", solicitacoes: 4, aprovadas: 4, negadas: 0 },
      { nome: "André Pires", solicitacoes: 3, aprovadas: 2, negadas: 1 },
      { nome: "Marina Duarte", solicitacoes: 2, aprovadas: 2, negadas: 0 },
    ],
  },
  novembro: {
    id: "novembro",
    rotulo: "Novembro de 2026",
    descricao: "Uso dos laboratórios de 01 a 12 nov de 2026.",
    arquivo: "labmanager-novembro-2026",
    indicadores: {
      ocupacaoMedia: 64,
      reservas: 38,
      aprovadas: 85,
      diasAteResposta: 1.8,
      detalhes: [
        "noturno: 80%",
        "7 avulsas, 31 de grade",
        "2 negadas",
        "em média",
      ],
    },
    ocupacaoPorLab: [79, 60, 70, 83, 52, 12, 66, 30],
    ocupacaoNoturna: [90, 75, 84, 92, 68, 10, 80, 26],
    ocupacaoPorTurno: [35, 44, 80],
    demanda: [
      {
        disciplina: "Algoritmos",
        curso: "Ciência da Computação",
        horas: 8,
        turmas: 3,
      },
      {
        disciplina: "Estrutura de Dados",
        curso: "Sistemas de Informação",
        horas: 8,
        turmas: 2,
      },
      {
        disciplina: "Engenharia de Software",
        curso: "Sistemas de Informação",
        horas: 4,
        turmas: 1,
      },
      {
        disciplina: "Redes de Computadores",
        curso: "Sistemas de Informação",
        horas: 4,
        turmas: 2,
      },
      {
        disciplina: "Python para Dados",
        curso: "Sistemas de Informação",
        horas: 2,
        turmas: 1,
      },
    ],
    professores: [
      { nome: "Marina Duarte", solicitacoes: 5, aprovadas: 3, negadas: 1 },
      { nome: "Paulo Nogueira", solicitacoes: 3, aprovadas: 3, negadas: 0 },
      { nome: "Helena Costa", solicitacoes: 3, aprovadas: 2, negadas: 0 },
      { nome: "André Pires", solicitacoes: 2, aprovadas: 2, negadas: 0 },
    ],
  },
};

export const PERIODOS_DE_RELATORIO: PeriodoDeRelatorio[] = [
  "semestre",
  "outubro",
  "novembro",
];
