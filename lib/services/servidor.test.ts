import {
  agendaDoLaboratorio,
  buscarLaboratorioNaApi,
  dadosDoServidor,
  lerData,
  listarLaboratorios,
  listarReservas,
  listarSolicitacoes,
} from "./servidor";

const dados = dadosDoServidor();

describe("laboratórios", () => {
  it("lista os 8 com o status de agora", () => {
    const lista = listarLaboratorios(dados);
    expect(lista).toHaveLength(8);
    expect(lista.find((l) => l.id === "lab-03")?.statusAgora).toEqual({
      estado: "livre",
      detalhe: "Livre o resto do dia",
    });
    expect(lista.find((l) => l.id === "lab-01")?.statusAgora.estado).toBe(
      "ocupado",
    );
    expect(lista.find((l) => l.id === "lab-06")?.statusAgora.estado).toBe(
      "manutencao",
    );
  });

  it("filtra por bloco, projetor, capacidade e situação", () => {
    const ids = (f: Parameters<typeof listarLaboratorios>[1]) =>
      listarLaboratorios(dados, f).map((l) => l.id);
    expect(ids({ bloco: "bloco e" })).toEqual(["lab-01", "lab-02"]);
    expect(ids({ projetor: false })).toEqual(["lab-02", "lab-05", "lab-08"]);
    expect(ids({ capacidadeMinima: 44 })).toEqual(["lab-01", "lab-07"]);
    expect(ids({ situacao: "livre" })).toEqual([
      "lab-02",
      "lab-03",
      "lab-05",
      "lab-07",
      "lab-08",
    ]);
    expect(ids({ situacao: "ocupado" })).toEqual([
      "lab-01",
      "lab-04",
      "lab-06",
    ]);
  });

  it("busca um laboratório pelo id", () => {
    expect(buscarLaboratorioNaApi(dados, "lab-03")?.sala).toBe("sala 204");
    expect(buscarLaboratorioNaApi(dados, "lab-99")).toBeNull();
  });
});

describe("agenda do laboratório", () => {
  it("a semana de 9 a 13 nov do Lab 03 tem 5 aulas de grade", () => {
    const eventos = agendaDoLaboratorio(
      dados,
      "lab-03",
      "2026-11-09",
      "2026-11-13",
    );
    expect(eventos).toHaveLength(5);
    expect(eventos[0]).toEqual({
      data: "2026-11-09",
      horario: 0,
      inicio: "07h30",
      fim: "09h10",
      tipo: "grade",
      titulo: "Algoritmos",
      responsavel: "Profa. Helena Costa",
    });
  });

  it("inclui avulsas e deixa de fora as solicitações pendentes", () => {
    const eventos = agendaDoLaboratorio(
      dados,
      "lab-03",
      "2026-11-16",
      "2026-11-27",
    );
    expect(
      eventos.some(
        (e) => e.titulo === "Semana de Tecnologia" && e.tipo === "avulsa",
      ),
    ).toBe(true);
    expect(eventos.some((e) => e.titulo === "Minicurso de Python")).toBe(false);
  });

  it("manutenção aparece sem responsável, e feriado fica de fora", () => {
    const manutencao = agendaDoLaboratorio(
      dados,
      "lab-06",
      "2026-11-09",
      "2026-11-09",
    );
    expect(manutencao).toHaveLength(6);
    expect(manutencao[0]).toMatchObject({
      tipo: "manutencao",
      responsavel: null,
    });
    expect(
      agendaDoLaboratorio(dados, "lab-03", "2026-11-20", "2026-11-20"),
    ).toEqual([]);
  });
});

describe("solicitações e reservas", () => {
  it("filtra solicitações", () => {
    expect(listarSolicitacoes(dados)).toHaveLength(11);
    expect(listarSolicitacoes(dados, { status: "pendente" })).toHaveLength(6);
    expect(
      listarSolicitacoes(dados, { status: "pendente", tipo: "grade" }).map(
        (s) => s.id,
      ),
    ).toEqual(["r1", "r4"]);
    expect(
      listarSolicitacoes(dados, { professorId: "marina-duarte" }),
    ).toHaveLength(7);
  });

  it("filtra reservas por laboratório, data e status", () => {
    expect(
      listarReservas(dados, { status: "cancelada" }).map((r) => r.id),
    ).toEqual(["avulsa-05"]);
    expect(
      listarReservas(dados, { labId: "lab-03", data: "2026-11-18" })
        .map((r) => r.disciplina)
        .sort(),
    ).toEqual(["Algoritmos", "Engenharia de Software", "Semana de Tecnologia"]);
  });
});

it("lê datas só quando são datas de verdade", () => {
  expect(lerData("2026-11-12")).toBe("2026-11-12");
  expect(lerData("2026-02-30")).toBeNull();
  expect(lerData("12/11/2026")).toBeNull();
  expect(lerData(null)).toBeNull();
});
