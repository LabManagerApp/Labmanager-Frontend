import {
  addDays,
  addMonths,
  formatDateList,
  weeksBetween,
  buildMonthGrid,
  formatWeekRange,
  startOfWeek,
  weekdays,
  formatMonthYear,
  formatShortDate,
  isWeekend,
  parseDateKey,
  toDateKey,
  weekdayIndex,
} from "@/lib/date";

describe("datas em pt-BR", () => {
  it("converte entre DateKey e Date sem mudar o dia", () => {
    expect(toDateKey(parseDateKey("2026-11-12"))).toBe("2026-11-12");
  });

  it("recusa formato inválido", () => {
    expect(() => parseDateKey("12/11/2026")).toThrow("Data inválida");
  });

  it("soma dias atravessando o mês", () => {
    expect(addDays("2026-11-30", 1)).toBe("2026-12-01");
    expect(addDays("2026-11-01", -1)).toBe("2026-10-31");
  });

  it("conta a semana a partir da segunda", () => {
    expect(weekdayIndex("2026-11-09")).toBe(0); // segunda
    expect(weekdayIndex("2026-11-12")).toBe(3); // quinta
    expect(weekdayIndex("2026-11-15")).toBe(6); // domingo
    expect(isWeekend("2026-11-14")).toBe(true);
    expect(isWeekend("2026-11-13")).toBe(false);
  });

  it("formata como no protótipo", () => {
    expect(formatShortDate("2026-11-12")).toBe("Qui, 12 nov");
    expect(formatShortDate("2026-12-02")).toBe("Qua, 02 dez");
    expect(formatMonthYear(2026, 11)).toBe("Novembro de 2026");
  });
});

describe("buildMonthGrid", () => {
  const grid = buildMonthGrid(2026, 11);

  it("tem 6 semanas completas", () => {
    expect(grid).toHaveLength(42);
  });

  it("começa na segunda da semana do dia 1", () => {
    // 1º de novembro de 2026 é um domingo.
    expect(grid[0]).toBe("2026-10-26");
    expect(grid[6]).toBe("2026-11-01");
    expect(grid[41]).toBe("2026-12-06");
  });

  it("toda linha começa numa segunda", () => {
    for (let row = 0; row < 6; row++) {
      expect(weekdayIndex(grid[row * 7])).toBe(0);
    }
  });
});

describe("semana", () => {
  it("acha a segunda-feira de qualquer dia da semana", () => {
    expect(startOfWeek("2026-11-12")).toBe("2026-11-09");
    expect(startOfWeek("2026-11-15")).toBe("2026-11-09");
    expect(startOfWeek("2026-11-09")).toBe("2026-11-09");
  });

  it("lista de segunda a sexta", () => {
    expect(weekdays("2026-11-09")).toEqual([
      "2026-11-09",
      "2026-11-10",
      "2026-11-11",
      "2026-11-12",
      "2026-11-13",
    ]);
  });

  it("descreve o intervalo como no protótipo", () => {
    expect(formatWeekRange("2026-11-09")).toBe("9 a 13 de novembro");
    expect(formatWeekRange("2026-11-30")).toBe(
      "30 de novembro a 4 de dezembro",
    );
  });
});

describe("meses e semanas", () => {
  it("soma meses atravessando o ano", () => {
    expect(addMonths(2026, 11, 1)).toEqual({ year: 2026, month: 12 });
    expect(addMonths(2026, 12, 1)).toEqual({ year: 2027, month: 1 });
    expect(addMonths(2026, 11, -1)).toEqual({ year: 2026, month: 10 });
    expect(addMonths(2026, 1, -1)).toEqual({ year: 2025, month: 12 });
  });

  it("conta semanas entre duas datas", () => {
    expect(weeksBetween("2026-11-12", "2026-11-13")).toBe(0);
    expect(weeksBetween("2026-11-12", "2026-11-18")).toBe(1);
    expect(weeksBetween("2026-11-12", "2026-11-02")).toBe(-1);
    expect(weeksBetween("2026-11-12", "2026-11-29")).toBe(2);
  });
});

describe("lista de datas", () => {
  it("junta as datas do mesmo mês", () => {
    expect(formatDateList(["2026-11-18"])).toBe("18 nov");
    expect(formatDateList(["2026-11-18", "2026-11-25"])).toBe("18 e 25 nov");
    expect(formatDateList(["2026-11-16", "2026-11-23", "2026-11-30"])).toBe(
      "16, 23 e 30 nov",
    );
  });

  it("repete o mês quando passa de um mês", () => {
    expect(formatDateList(["2026-11-30", "2026-12-07", "2026-12-14"])).toBe(
      "30 nov, 7 dez e 14 dez",
    );
    expect(formatDateList([])).toBe("");
  });
});
