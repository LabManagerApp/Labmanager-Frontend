import { AGORA, dadosIniciais, SEMESTRE } from "@/lib/mocks";

import {
  analisarPendente,
  mapaDeOcupacao,
  progressoDoSemestre,
  resumoDasPendentes,
  segundaDaSemana,
} from "./painel";

const dados = dadosIniciais();
const s = (id: string) => dados.solicitacoes.find((x) => x.id === id)!;

describe("resumo das pendentes", () => {
  it("6 pendentes: 2 de grade, 4 avulsas, 2 novas hoje", () => {
    const r = resumoDasPendentes(dados, AGORA.data);
    expect(r.pendentes.map((p) => p.id)).toEqual([
      "r1",
      "r2",
      "r3",
      "r4",
      "r5",
      "r6",
    ]);
    expect(r).toMatchObject({
      grade: 2,
      avulsas: 4,
      novasHoje: 2,
      aprovadasHoje: 0,
    });
  });
});

describe("o que o sistema sugere para cada pendente", () => {
  it("pode aprovar quando não há conflito com o laboratório preferido", () => {
    expect(analisarPendente(dados, s("r1"))).toEqual({
      escolha: "lab-07",
      conflitoComPreferido: false,
      podeAprovar: true,
      softwaresFaltando: ["PostgreSQL"],
    });
    expect(analisarPendente(dados, s("r3"))).toMatchObject({
      escolha: "lab-03",
      podeAprovar: true,
    });
  });

  it("conflito quando o preferido não atende (Lab 01 ocupado em 19 nov)", () => {
    const a = analisarPendente(dados, s("r2"));
    expect(a.conflitoComPreferido).toBe(true);
    expect(a.podeAprovar).toBe(false);
  });

  it("Segurança de Redes no Lab 05 tem conflito: ocupado nas terças às 20h35", () => {
    expect(analisarPendente(dados, s("r4")).conflitoComPreferido).toBe(true);
  });

  it("sem laboratório que atenda não há o que aprovar", () => {
    const grande = { ...s("r1"), alunos: 90 };
    expect(analisarPendente(dados, grande)).toEqual({
      escolha: null,
      conflitoComPreferido: false,
      podeAprovar: false,
      softwaresFaltando: [],
    });
  });
});

describe("mapa de ocupação", () => {
  const mapa = mapaDeOcupacao(dados, "2026-11-09");

  it("8 laboratórios por 5 dias por 6 horários", () => {
    expect(mapa).toHaveLength(8);
    expect(mapa[0].dias).toHaveLength(5);
    expect(mapa[0].dias[0].horarios).toHaveLength(6);
  });

  it("marca aula, livre e manutenção", () => {
    const lab01 = mapa[0];
    expect(lab01.dias[0].horarios[4]).toEqual({
      situacao: "aula",
      descricao: "18h45 · Programação Web",
    });
    expect(lab01.dias[0].horarios[0].situacao).toBe("livre");
    const lab06 = mapa[5];
    expect(
      lab06.dias[0].horarios.every((h) => h.situacao === "manutencao"),
    ).toBe(true);
    expect(lab06.dias[0].ocupados).toBe(6);
  });

  it("feriado é livre o dia todo", () => {
    const feriado = mapaDeOcupacao(dados, "2026-11-16")[2].dias[4]; // sexta 20 nov, Lab 03
    expect(feriado.ocupados).toBe(0);
  });
});

describe("semestre", () => {
  it("semana 15 de 19 em 12 nov", () => {
    expect(
      progressoDoSemestre(SEMESTRE.inicio, SEMESTRE.fim, AGORA.data),
    ).toEqual({
      semanaAtual: 15,
      totalDeSemanas: 19,
      percentual: 79,
      inicio: "03 ago",
      fim: "09 dez",
    });
  });

  it("não passa dos limites", () => {
    expect(
      progressoDoSemestre(SEMESTRE.inicio, SEMESTRE.fim, "2026-07-01")
        .semanaAtual,
    ).toBe(1);
    expect(
      progressoDoSemestre(SEMESTRE.inicio, SEMESTRE.fim, "2027-02-01")
        .semanaAtual,
    ).toBe(19);
  });

  it("segunda da semana de hoje e da próxima", () => {
    expect(segundaDaSemana(AGORA.data, false)).toBe("2026-11-09");
    expect(segundaDaSemana(AGORA.data, true)).toBe("2026-11-16");
  });
});
