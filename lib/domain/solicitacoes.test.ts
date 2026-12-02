import { dadosIniciais } from "@/lib/mocks";

import {
  contarNaFila,
  escolhaPadrao,
  filtrarFila,
  opcoesDeAtribuicao,
  preferenciasDaSolicitacao,
  proximaPendente,
  statusNaFila,
} from "./solicitacoes";

const dados = dadosIniciais();
const s = (id: string) => dados.solicitacoes.find((x) => x.id === id)!;
const ids = (lista: { id: string }[]) => lista.map((x) => x.id);

describe("fila", () => {
  it("conta e lista por aba, as mais antigas primeiro", () => {
    expect(contarNaFila(dados.solicitacoes, "pendente")).toBe(6);
    expect(contarNaFila(dados.solicitacoes, "aprovada")).toBe(3);
    expect(contarNaFila(dados.solicitacoes, "negada")).toBe(1);
    expect(
      ids(filtrarFila(dados, { aba: "pendente", busca: "", tipo: "todos" })),
    ).toEqual(["r1", "r2", "r3", "r4", "r5", "r6"]);
  });

  it("filtra por tipo", () => {
    expect(
      ids(filtrarFila(dados, { aba: "pendente", busca: "", tipo: "grade" })),
    ).toEqual(["r1", "r4"]);
  });

  it("busca por disciplina e professor", () => {
    const busca = (texto: string) =>
      ids(filtrarFila(dados, { aba: "pendente", busca: texto, tipo: "todos" }));
    expect(busca("python")).toEqual(["r3"]);
    expect(busca("  HELENA ")).toEqual(["r2", "r6"]);
    expect(busca("marina")).toEqual(["r3", "r5"]);
  });

  it("pendente com laboratório preferido em conflito aparece como Conflito", () => {
    expect(statusNaFila(dados, s("r2"))).toBe("conflito");
    expect(statusNaFila(dados, s("r4"))).toBe("conflito");
    expect(statusNaFila(dados, s("r3"))).toBe("pendente");
    expect(statusNaFila(dados, s("r1"))).toBe("pendente"); // sem preferência
    expect(statusNaFila(dados, s("r8"))).toBe("negada");
  });
});

describe("atribuição", () => {
  it("o preferido em conflito vem no topo e não atende", () => {
    const opcoes = opcoesDeAtribuicao(dados, s("r2"));
    expect(opcoes).toHaveLength(4);
    expect(opcoes[0]).toMatchObject({
      labId: "lab-01",
      atende: false,
      detalhe: "Preferência do professor · Ocupado por Estrutura de Dados",
      selo: { texto: "Conflito", estado: "conflito" },
    });
    expect(
      opcoes.slice(1).every((o) => o.atende && o.selo.estado === "livre"),
    ).toBe(true);
    expect(opcoes[1].selo.texto).toBe("Livre");
  });

  it("grade: conflito em N de M datas e 'Livre nas N datas'", () => {
    const opcoes = opcoesDeAtribuicao(dados, s("r4")); // Segurança de Redes, terças 20h35, 30 alunos
    expect(opcoes[0].detalhe).toBe(
      "Preferência do professor · Ocupado por Redes de Computadores em 4 de 4 datas",
    );
    expect(opcoes[1].selo.texto).toBe("Livre nas 4 datas");
  });

  it("laboratório pequeno demais", () => {
    const pedido = { ...s("r3"), alunos: 30, labPreferido: "lab-08" };
    expect(opcoesDeAtribuicao(dados, pedido)[0]).toMatchObject({
      labId: "lab-08",
      atende: false,
      detalhe: "Preferência do professor · Não comporta 30 alunos",
      selo: { texto: "Pequeno", estado: "conflito" },
    });
  });

  it("avisa o software pedido que falta, sem impedir a aprovação", () => {
    const [opcao] = opcoesDeAtribuicao(dados, s("r1")); // pede PostgreSQL
    expect(opcao).toMatchObject({
      labId: "lab-07",
      atende: true,
      aviso: "Não tem PostgreSQL",
    });
  });

  it("sem aviso quando o laboratório tem o software, mostrado primeiro", () => {
    const pedido = { ...s("r3"), softwares: ["Node.js"] };
    const opcao = opcoesDeAtribuicao(dados, pedido).find(
      (o) => o.labId === "lab-03",
    )!;
    expect(opcao.aviso).toBeUndefined();
    expect(opcao.detalhe).toContain("Node.js");
  });

  it("escolha padrão: o preferido se atende, senão o melhor", () => {
    expect(escolhaPadrao(dados, s("r3"))).toBe("lab-03");
    expect(escolhaPadrao(dados, s("r2"))).toBe("lab-06");
    expect(escolhaPadrao(dados, s("r1"))).toBe("lab-07");
  });

  it("preferências do pedido", () => {
    expect(preferenciasDaSolicitacao(dados, s("r1"))).toBe(
      "Projetor · PostgreSQL",
    );
    expect(preferenciasDaSolicitacao(dados, s("r3"))).toBe("Python · Lab 03");
    expect(preferenciasDaSolicitacao(dados, s("r6"))).toBe("Projetor");
    expect(
      preferenciasDaSolicitacao(dados, { ...s("r6"), projetor: false }),
    ).toBe("—");
  });
});

it("a próxima pendente depois de uma decisão", () => {
  expect(proximaPendente(dados.solicitacoes, "r1")?.id).toBe("r2");
  expect(
    proximaPendente(
      dados.solicitacoes.filter((x) => x.id === "r1"),
      "r1",
    ),
  ).toBeNull();
});
