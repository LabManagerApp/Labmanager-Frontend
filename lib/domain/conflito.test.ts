import { dadosIniciais } from "@/lib/mocks";

import {
  alternativas,
  datasDaGrade,
  datasEmConflito,
  escolhaInicial,
  melhorLaboratorio,
  opcoesParaAprovacao,
  softwaresFaltando,
  verificarLaboratorio,
} from "./conflito";

const dados = dadosIniciais();
const solicitacao = (id: string) =>
  dados.solicitacoes.find((s) => s.id === id)!;

describe("datas da grade", () => {
  it("quartas de 16 nov a 09 dez", () => {
    expect(datasDaGrade(dados, 2, "2026-11-16", "2026-12-09")).toEqual([
      "2026-11-18",
      "2026-11-25",
      "2026-12-02",
      "2026-12-09",
    ]);
  });

  it("pula feriados", () => {
    expect(datasDaGrade(dados, 4, "2026-11-16", "2026-11-27")).toEqual([
      "2026-11-27",
    ]);
  });
});

describe("conflito", () => {
  it("grade de quarta às 20h35 no Lab 03 conflita em 18 e 25 nov", () => {
    const datas = datasDaGrade(dados, 2, "2026-11-16", "2026-12-09");
    expect(datasEmConflito(dados, "lab-03", datas, [5])).toEqual([
      "2026-11-18",
      "2026-11-25",
    ]);
  });

  it("avulsa sem conflito", () => {
    expect(datasEmConflito(dados, "lab-03", ["2026-11-19"], [5])).toEqual([]);
  });

  it("verifica capacidade e conflitos juntos", () => {
    const v = verificarLaboratorio(dados, "lab-08", {
      datas: ["2026-11-23"],
      horarios: [4],
      alunos: 30,
    });
    expect(v).toMatchObject({ comporta: false, conflitos: [], ok: false });
  });
});

describe("melhor laboratório", () => {
  it("r1 (Banco de Dados, 42 alunos, segundas 18h45) vai para o Lab 07", () => {
    expect(melhorLaboratorio(dados, solicitacao("r1"))).toBe("lab-07");
  });

  it("prefere quem tem projetor quando pedido, depois o menor", () => {
    // r2: 30 alunos, quinta 19 nov 18h45, com projetor.
    expect(melhorLaboratorio(dados, solicitacao("r2"))).toBe("lab-06");
  });

  it("na aprovação, o preferido em conflito aparece no topo", () => {
    const opcoes = opcoesParaAprovacao(dados, solicitacao("r2"));
    expect(opcoes[0]).toMatchObject({
      lab: { id: "lab-01" },
      ok: false,
      conflitos: ["2026-11-19"],
    });
    expect(opcoes.slice(1).every((o) => o.ok)).toBe(true);
    expect(opcoes).toHaveLength(4);
  });

  it("escolha inicial: o preferido se estiver livre, senão o melhor", () => {
    expect(escolhaInicial(dados, solicitacao("r3"))).toBe("lab-03");
    expect(escolhaInicial(dados, solicitacao("r2"))).toBe("lab-06");
  });

  it("sem laboratório que atenda, não sugere nenhum", () => {
    expect(
      melhorLaboratorio(dados, {
        datas: ["2026-11-16"],
        horarios: [4],
        alunos: 60,
      }),
    ).toBeNull();
  });
});

describe("alternativas no formulário", () => {
  it("sugere laboratórios livres nas datas em conflito do Lab 03", () => {
    const datas = datasDaGrade(dados, 2, "2026-11-16", "2026-12-09");
    const alts = alternativas(dados, {
      labAtual: "lab-03",
      datas,
      horarios: [5],
      alunos: 34,
      projetor: true,
      softwares: ["VS Code"],
    });
    expect(alts.map((l) => l.nome)).toEqual(["Lab 04", "Lab 07", "Lab 01"]);
  });

  it("aponta softwares que faltam", () => {
    const lab = dados.laboratorios.find((l) => l.id === "lab-05")!;
    expect(softwaresFaltando(lab, ["VS Code", "Wireshark"])).toEqual([
      "VS Code",
    ]);
  });
});
