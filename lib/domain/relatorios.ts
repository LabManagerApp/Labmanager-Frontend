/*
 * Relatórios de uso: ocupação por laboratório e por turno, demanda por
 * disciplina, solicitações por professor e a exportação em CSV.
 */
import type { Laboratorio } from "./tipos";

export type PeriodoDeRelatorio = "semestre" | "outubro" | "novembro";

export type TurnoDoRelatorio = "todos" | "noturno";

export type Relatorio = {
  id: PeriodoDeRelatorio;
  rotulo: string;
  descricao: string;
  /** Nome do arquivo exportado, sem extensão. */
  arquivo: string;
  indicadores: {
    ocupacaoMedia: number;
    reservas: number;
    aprovadas: number;
    diasAteResposta: number;
    detalhes: [string, string, string, string];
  };
  /** Ocupação (%) de cada laboratório, na ordem de `laboratorios`. */
  ocupacaoPorLab: number[];
  ocupacaoNoturna: number[];
  /** Manhã, tarde e noite, em %. */
  ocupacaoPorTurno: [number, number, number];
  demanda: {
    disciplina: string;
    curso: string;
    horas: number;
    turmas: number;
  }[];
  professores: {
    nome: string;
    solicitacoes: number;
    aprovadas: number;
    negadas: number;
  }[];
};

export const NOMES_DOS_TURNOS = ["Manhã", "Tarde", "Noite"] as const;

export type FaixaDaOcupacao = "alta" | "media" | "baixa";

/** 85% ou mais é alta, de 60% a 84% é média, abaixo disso é baixa. */
export function faixaDaOcupacao(percentual: number): FaixaDaOcupacao {
  return percentual >= 85 ? "alta" : percentual >= 60 ? "media" : "baixa";
}

export type OcupacaoDoLaboratorio = {
  labId: string;
  nome: string;
  percentual: number;
  faixa: FaixaDaOcupacao;
};

/** Do laboratório mais ocupado para o menos, no turno escolhido. */
export function ocupacaoPorLaboratorio(
  relatorio: Relatorio,
  turno: TurnoDoRelatorio,
  laboratorios: Pick<Laboratorio, "id" | "nome">[],
): OcupacaoDoLaboratorio[] {
  const valores =
    turno === "noturno" ? relatorio.ocupacaoNoturna : relatorio.ocupacaoPorLab;
  return laboratorios
    .map((lab, i) => ({
      labId: lab.id,
      nome: lab.nome,
      percentual: valores[i],
      faixa: faixaDaOcupacao(valores[i]),
    }))
    .sort((a, b) => b.percentual - a.percentual);
}

export type IndicadorFormatado = {
  valor: string;
  unidade: string;
  rotulo: string;
  detalhe: string;
};

export function indicadoresDoRelatorio(r: Relatorio): IndicadorFormatado[] {
  const i = r.indicadores;
  return [
    {
      valor: String(i.ocupacaoMedia),
      unidade: "%",
      rotulo: "Ocupação média",
      detalhe: i.detalhes[0],
    },
    {
      valor: String(i.reservas),
      unidade: "",
      rotulo: "Reservas no período",
      detalhe: i.detalhes[1],
    },
    {
      valor: String(i.aprovadas),
      unidade: "%",
      rotulo: "Solicitações aprovadas",
      detalhe: i.detalhes[2],
    },
    {
      valor: String(i.diasAteResposta).replace(".", ","),
      unidade: "d",
      rotulo: "Dias até a resposta",
      detalhe: i.detalhes[3],
    },
  ];
}

/** Campo de CSV: entre aspas quando tem separador, aspas ou quebra de linha. */
function campo(valor: string | number): string {
  const texto = String(valor);
  return /[;"\n\r]/.test(texto) ? `"${texto.replaceAll('"', '""')}"` : texto;
}

function linha(...valores: (string | number)[]): string {
  return valores.map(campo).join(";");
}

/**
 * O relatório inteiro em CSV, em seções separadas por uma linha em branco.
 * Separador ponto e vírgula e quebra de linha CRLF, como o Excel em português
 * espera.
 */
export function montarCsv(
  r: Relatorio,
  laboratorios: Pick<Laboratorio, "id" | "nome">[],
): string {
  const linhas: string[] = [
    linha("LabManager", "Relatório de uso dos laboratórios"),
    linha("Período", r.rotulo),
    linha("Descrição", r.descricao),
    "",
    linha("Indicadores"),
    linha("Indicador", "Valor", "Detalhe"),
    ...indicadoresDoRelatorio(r).map((i) =>
      linha(i.rotulo, `${i.valor}${i.unidade}`, i.detalhe),
    ),
    "",
    linha("Ocupação por laboratório"),
    linha("Laboratório", "Todos os turnos (%)", "Noturno (%)"),
    ...laboratorios.map((lab, i) =>
      linha(lab.nome, r.ocupacaoPorLab[i], r.ocupacaoNoturna[i]),
    ),
    "",
    linha("Disciplinas com maior demanda"),
    linha("Disciplina", "Curso", "Horas reservadas", "Turmas"),
    ...r.demanda.map((d) => linha(d.disciplina, d.curso, d.horas, d.turmas)),
    "",
    linha("Solicitações por professor"),
    linha("Professor", "Solicitações", "Aprovadas", "Negadas"),
    ...r.professores.map((p) =>
      linha(p.nome, p.solicitacoes, p.aprovadas, p.negadas),
    ),
    "",
    linha("Ocupação por turno"),
    linha("Turno", "Ocupação (%)"),
    ...NOMES_DOS_TURNOS.map((nome, i) => linha(nome, r.ocupacaoPorTurno[i])),
  ];
  return linhas.join("\r\n") + "\r\n";
}
