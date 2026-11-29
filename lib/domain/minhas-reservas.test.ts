import { AGORA, dadosIniciais } from "@/lib/mocks";

import {
  ABAS_DE_STATUS,
  contarPorStatus,
  historicoDaSolicitacao,
  laboratorioDaSolicitacao,
  opcoesDeCancelamento,
  periodoDaSolicitacao,
  quandoDaSolicitacao,
  recursosDaSolicitacao,
} from "./minhas-reservas";

const dados = dadosIniciais();
const s = (id: string) => dados.solicitacoes.find((x) => x.id === id)!;

describe("lista", () => {
  it("conta por status as 7 solicitações da Profa. Marina", () => {
    const minhas = dados.solicitacoes.filter(
      (x) => x.professorId === "marina-duarte",
    );
    expect(minhas).toHaveLength(7);
    const contagens = Object.fromEntries(
      ABAS_DE_STATUS.map((a) => [a.valor, contarPorStatus(minhas, a.valor)]),
    );
    expect(contagens).toEqual({
      todas: 7,
      aprovada: 3,
      pendente: 2,
      negada: 1,
      cancelada: 1,
    });
  });

  it("laboratório: atribuído, pedido (negada) ou a definir (pendente)", () => {
    expect(laboratorioDaSolicitacao(dados, s("r9"))?.nome).toBe("Lab 03");
    expect(laboratorioDaSolicitacao(dados, s("r8"))?.nome).toBe("Lab 05");
    expect(laboratorioDaSolicitacao(dados, s("r3"))).toBeNull();
    expect(laboratorioDaSolicitacao(dados, s("r11"))?.nome).toBe("Lab 08");
  });

  it("quando e período como no protótipo", () => {
    expect(quandoDaSolicitacao(s("r9"))).toBe("Quartas, 18h45–20h25");
    expect(periodoDaSolicitacao(s("r9"))).toBe("05 ago a 09 dez");
    expect(quandoDaSolicitacao(s("r5"))).toBe("Seg, 23 nov · 15h20–17h00");
    expect(periodoDaSolicitacao(s("r5"))).toBe("Data única");
  });

  it("recursos", () => {
    expect(recursosDaSolicitacao(s("r9"))).toBe("Projetor · VS Code");
    expect(recursosDaSolicitacao(s("r5"))).toBe("Git");
    expect(recursosDaSolicitacao(s("r6"))).toBe("Projetor");
    expect(
      recursosDaSolicitacao({ ...s("r5"), softwares: [], projetor: false }),
    ).toBe("—");
  });

  it("histórico mostra 'você' para o próprio professor", () => {
    expect(historicoDaSolicitacao(dados, s("r9"), "marina-duarte")).toEqual([
      { texto: "Aprovada, Lab 03 atribuído", quando: "30 jul · Carlos Lima" },
      { texto: "Solicitação enviada", quando: "28 jul · você" },
    ]);
  });
});

describe("opções de cancelamento (24 horas)", () => {
  it("grade com tudo dentro do prazo: 4 aulas, a próxima é 18 nov", () => {
    const o = opcoesDeCancelamento(dados, s("r9"), AGORA);
    expect(o.restantes).toEqual([
      "2026-11-18",
      "2026-11-25",
      "2026-12-02",
      "2026-12-09",
    ]);
    expect(o.proxima).toBe("2026-11-18");
    expect(o.umaAula).toBe("2026-11-18");
    expect(o.foraDoPrazo).toEqual([]);
  });

  it("a aula de hoje à noite está fora do prazo, as outras não", () => {
    const o = opcoesDeCancelamento(dados, s("r7"), AGORA);
    expect(o.proxima).toBe("2026-11-12");
    expect(o.foraDoPrazo).toEqual(["2026-11-12"]);
    expect(o.umaAula).toBe("2026-11-19");
    expect(o.cancelaveis).toHaveLength(3);
  });

  it("a Oficina de Git de sexta, 18h45 (menos de 24 horas) está bloqueada", () => {
    const o = opcoesDeCancelamento(dados, s("r10"), AGORA);
    expect(o.umaAula).toBeNull();
    expect(o.foraDoPrazo).toEqual(["2026-11-13"]);
  });

  it("pendente, negada e cancelada não têm aulas para cancelar", () => {
    for (const id of ["r3", "r8", "r11"]) {
      expect(opcoesDeCancelamento(dados, s(id), AGORA).restantes).toEqual([]);
    }
  });
});
