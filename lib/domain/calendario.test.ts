import { AGORA, dadosIniciais, SEMESTRE } from "@/lib/mocks";

import {
  aulasAfetadas,
  diasSemAulaDosPeriodos,
  gradeAberta,
  periodoDoFormulario,
  periodosEmOrdem,
  validarPeriodo,
  validarSemestre,
} from "./calendario";
import type { PeriodoSemAula } from "./tipos";

const dados = dadosIniciais();

describe("dias sem aula", () => {
  it("os feriados do semestre saem dos períodos cadastrados", () => {
    expect(dados.feriados).toEqual([
      "2026-10-12",
      "2026-11-02",
      "2026-11-20",
      "2026-12-25",
    ]);
  });

  it("um recesso vira os dias úteis do período, sem fim de semana", () => {
    const recesso: PeriodoSemAula = {
      id: "r",
      inicio: "2026-11-27",
      fim: "2026-12-01",
      descricao: "Semana de provas",
      tipo: "recesso",
    };
    // 27 nov (sex), 28 e 29 (fim de semana) ficam de fora, 30 nov e 1 dez (seg e ter).
    expect(diasSemAulaDosPeriodos([recesso])).toEqual([
      "2026-11-27",
      "2026-11-30",
      "2026-12-01",
    ]);
  });

  it("um período de um dia só usa o início como fim", () => {
    expect(
      periodoDoFormulario(
        {
          inicio: "2026-11-24",
          fim: "",
          descricao: " Dia  da UniSantos ",
          tipo: "feriado",
        },
        dados.periodosSemAula,
      ),
    ).toMatchObject({
      inicio: "2026-11-24",
      fim: "2026-11-24",
      descricao: "Dia da UniSantos",
    });
  });

  it("valida nome e ordem das datas", () => {
    expect(
      validarPeriodo({ inicio: "", fim: "", descricao: "", tipo: "feriado" }),
    ).toEqual({
      descricao: "Dê um nome, como Carnaval.",
      inicio: "Informe o dia.",
    });
    expect(
      validarPeriodo({
        inicio: "2026-11-24",
        fim: "2026-11-23",
        descricao: "Recesso",
        tipo: "recesso",
      }).fim,
    ).toBe("O fim não pode ser antes do início.");
  });

  it("conta as aulas já reservadas que um período tiraria da agenda", () => {
    // Quarta, 18 nov: o Lab 03 tem Engenharia de Software e a Semana de Tecnologia.
    expect(aulasAfetadas(dados, "2026-11-18", "2026-11-18")).toBeGreaterThan(1);
    // Fim de semana e feriado não têm aulas.
    expect(aulasAfetadas(dados, "2026-11-20", "2026-11-22")).toBe(0);
  });

  it("ordena por data", () => {
    expect(
      periodosEmOrdem([...dados.periodosSemAula].reverse())[0].descricao,
    ).toBe("Nossa Senhora Aparecida");
  });
});

describe("semestre e prazo da grade", () => {
  it("o semestre de exemplo é válido e a grade está aberta no dia da demonstração", () => {
    expect(validarSemestre(SEMESTRE)).toEqual({});
    expect(gradeAberta(AGORA.data, SEMESTRE)).toBe(true);
    expect(gradeAberta("2026-11-28", SEMESTRE)).toBe(false);
  });

  it("valida o fim depois do início e o prazo dentro do semestre", () => {
    expect(
      validarSemestre({
        ...SEMESTRE,
        fim: "2026-08-01",
        prazoGrade: "2026-12-20",
      }),
    ).toEqual({
      fim: "O fim precisa ser depois do início.",
      prazoGrade: "O prazo precisa ficar dentro do semestre.",
    });
    expect(validarSemestre({ ...SEMESTRE, nome: " " }).nome).toBeDefined();
  });
});
