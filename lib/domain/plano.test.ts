import {
  aulasPlanejadas,
  datasSemInternet,
  limparPlano,
  planoDasDatas,
  planoVazio,
} from "./plano";
import {
  primeiroHorario,
  rotuloDosHorarios,
  textoDosHorarios,
} from "./horarios";

describe("vários horários", () => {
  it("horários seguidos viram um intervalo só", () => {
    expect(rotuloDosHorarios([5, 4])).toBe("18h45–22h15");
    expect(textoDosHorarios([4, 5])).toBe("das 18h45 às 22h15");
  });

  it("horários com intervalo aparecem separados", () => {
    expect(rotuloDosHorarios([0, 2, 3])).toBe("07h40–09h20 e 13h30–17h00");
    expect(textoDosHorarios([0, 2])).toBe("em 07h40–09h20 e 13h30–15h10");
  });

  it("o prazo conta pelo primeiro horário", () => {
    expect(primeiroHorario([5, 4])).toBe(4);
  });
});

describe("plano das aulas", () => {
  it("ignora campos vazios e espaços", () => {
    expect(limparPlano({ titulo: "  Prova 1 ", objetivo: " " })).toEqual({
      titulo: "Prova 1",
    });
    expect(planoVazio({ titulo: "  ", semInternet: false })).toBe(true);
    expect(planoVazio({ semInternet: true })).toBe(false);
  });

  it("guarda só as datas pedidas e preenchidas", () => {
    expect(
      planoDasDatas(
        {
          "2026-11-18": { titulo: "Modelos de processo" },
          "2026-11-25": { titulo: "" },
          "2026-12-02": { semInternet: true, titulo: "Avaliação" },
        },
        ["2026-11-18", "2026-11-25"],
      ),
    ).toEqual({ "2026-11-18": { titulo: "Modelos de processo" } });
    expect(planoDasDatas({}, ["2026-11-18"])).toBeUndefined();
  });

  it("lista as aulas planejadas e as datas sem internet", () => {
    const s = {
      datas: ["2026-11-18", "2026-11-25", "2026-12-02"],
      planoDasAulas: {
        "2026-12-02": { titulo: "Avaliação", semInternet: true },
        "2026-11-18": { titulo: "Ciclo de vida" },
      },
    };
    expect(aulasPlanejadas(s)).toEqual([
      { data: "2026-11-18", titulo: "Ciclo de vida" },
      { data: "2026-12-02", titulo: "Avaliação", semInternet: true },
    ]);
    expect(datasSemInternet(s)).toEqual(["2026-12-02"]);
  });
});
