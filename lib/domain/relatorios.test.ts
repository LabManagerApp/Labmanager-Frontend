import { dadosIniciais, RELATORIOS } from "@/lib/mocks";

import {
  faixaDaOcupacao,
  indicadoresDoRelatorio,
  montarCsv,
  ocupacaoPorLaboratorio,
} from "./relatorios";

const { laboratorios } = dadosIniciais();
const semestre = RELATORIOS.semestre;

describe("ocupação por laboratório", () => {
  it("ordena do mais para o menos ocupado", () => {
    const r = ocupacaoPorLaboratorio(semestre, "todos", laboratorios);
    expect(r.map((x) => `${x.nome} ${x.percentual}`)).toEqual([
      "Lab 04 86",
      "Lab 01 81",
      "Lab 03 74",
      "Lab 07 70",
      "Lab 02 62",
      "Lab 05 55",
      "Lab 06 41",
      "Lab 08 33",
    ]);
  });

  it("só o turno da noite", () => {
    const r = ocupacaoPorLaboratorio(semestre, "noturno", laboratorios);
    expect(r[0]).toMatchObject({
      nome: "Lab 04",
      percentual: 95,
      faixa: "alta",
    });
    expect(r.at(-1)).toMatchObject({
      nome: "Lab 08",
      percentual: 28,
      faixa: "baixa",
    });
  });

  it("faixas: 85 ou mais alta, 60 a 84 média, abaixo baixa", () => {
    expect(faixaDaOcupacao(85)).toBe("alta");
    expect(faixaDaOcupacao(84)).toBe("media");
    expect(faixaDaOcupacao(60)).toBe("media");
    expect(faixaDaOcupacao(59)).toBe("baixa");
  });
});

it("indicadores com vírgula decimal e unidades", () => {
  expect(indicadoresDoRelatorio(semestre)).toEqual([
    {
      valor: "68",
      unidade: "%",
      rotulo: "Ocupação média",
      detalhe: "noturno: 84%",
    },
    {
      valor: "214",
      unidade: "",
      rotulo: "Reservas no período",
      detalhe: "31 avulsas, 183 de grade",
    },
    {
      valor: "92",
      unidade: "%",
      rotulo: "Solicitações aprovadas",
      detalhe: "17 negadas",
    },
    {
      valor: "1,4",
      unidade: "d",
      rotulo: "Dias até a resposta",
      detalhe: "em média",
    },
  ]);
});

describe("CSV", () => {
  const csv = montarCsv(semestre, laboratorios);
  const linhas = csv.split("\r\n");

  it("usa ponto e vírgula e termina com quebra de linha", () => {
    expect(csv.endsWith("\r\n")).toBe(true);
    expect(linhas[0]).toBe("LabManager;Relatório de uso dos laboratórios");
    expect(linhas[1]).toBe("Período;Semestre 2026/2");
  });

  it("tem todas as seções com seus cabeçalhos", () => {
    for (const secao of [
      "Indicadores",
      "Ocupação por laboratório",
      "Disciplinas com maior demanda",
      "Solicitações por professor",
      "Ocupação por turno",
    ]) {
      expect(linhas).toContain(secao);
    }
    expect(linhas).toContain("Indicador;Valor;Detalhe");
    expect(linhas).toContain("Laboratório;Todos os turnos (%);Noturno (%)");
  });

  it("escreve os dados de cada seção", () => {
    expect(linhas).toContain("Ocupação média;68%;noturno: 84%");
    expect(linhas).toContain("Dias até a resposta;1,4d;em média");
    expect(linhas).toContain("Lab 01;81;92");
    expect(linhas).toContain("Algoritmos;Ciência da Computação;64;3");
    expect(linhas).toContain("Marina Duarte;9;7;2");
    expect(linhas).toContain("Noite;84");
  });

  it("coloca entre aspas o que tem ponto e vírgula, aspas ou quebra de linha", () => {
    const r = { ...semestre, descricao: 'Uso; "geral"\nde 03 ago' };
    expect(montarCsv(r, laboratorios).split("\r\n")[2]).toBe(
      'Descrição;"Uso; ""geral""\nde 03 ago"',
    );
  });

  it("cada período gera um arquivo com o seu nome", () => {
    expect(RELATORIOS.semestre.arquivo).toBe("labmanager-semestre-2026-2");
    expect(RELATORIOS.outubro.arquivo).toBe("labmanager-outubro-2026");
    expect(RELATORIOS.novembro.arquivo).toBe("labmanager-novembro-2026");
  });
});
