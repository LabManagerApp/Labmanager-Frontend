import { AGORA, dadosIniciais, SEMESTRE } from "@/lib/mocks";

import {
  analisarReserva,
  datasDoFormulario,
  datasParaAvulsa,
  escolhasDaUrl,
  formularioInicial,
  inicioDaGrade,
  linkDeNovaReserva,
  montarSolicitacao,
  primeiraDataAvulsa,
  textoDeSoftwareFaltando,
  textoDoConflito,
  textoSemConflito,
  tituloDasAlternativas,
  tituloDoConflito,
} from "./reserva";

const dados = dadosIniciais();
const ctx = { agora: AGORA, fimDoSemestre: SEMESTRE.fim };
const form = formularioInicial(ctx);
const analisar = (mudancas = {}) =>
  analisarReserva(dados, { ...form, ...mudancas }, ctx);

describe("datas do pedido", () => {
  it("a grade começa na segunda seguinte e vai até o fim do semestre", () => {
    expect(inicioDaGrade(AGORA)).toBe("2026-11-16");
    expect(datasDoFormulario(dados, form, ctx)).toEqual([
      "2026-11-18",
      "2026-11-25",
      "2026-12-02",
      "2026-12-09",
    ]);
  });

  it("a grade pula feriado", () => {
    // sexta 20 nov é feriado; sobram 27 nov, 4 e 11... até 09 dez
    expect(datasDoFormulario(dados, { ...form, diaDaSemana: 4 }, ctx)).toEqual([
      "2026-11-27",
      "2026-12-04",
    ]);
  });

  it("a avulsa vale uma data, escolhida a partir de amanhã", () => {
    expect(primeiraDataAvulsa(AGORA)).toBe("2026-11-13");
    const dias = datasParaAvulsa(dados, ctx);
    expect(dias[0]).toBe("2026-11-13");
    expect(dias).not.toContain("2026-11-14");
    expect(dias).not.toContain("2026-11-20");
    expect(dias.at(-1)).toBe("2026-12-09");
    expect(
      datasDoFormulario(
        dados,
        { ...form, tipo: "avulsa", data: "2026-11-19" },
        ctx,
      ),
    ).toEqual(["2026-11-19"]);
  });
});

describe("verificação de conflito", () => {
  it("o pedido inicial conflita em 18 e 25 nov no Lab 03", () => {
    const a = analisar();
    expect(a.conflitos).toEqual([
      { data: "2026-11-18", disciplina: "Semana de Tecnologia" },
      { data: "2026-11-25", disciplina: "Semana de Tecnologia" },
    ]);
    expect(a.valido).toBe(false);
    expect(a.motivoDoBloqueio).toBe("Resolva o conflito de horário");
    expect(tituloDoConflito(form, a)).toBe("Conflito em 2 de 4 datas");
    expect(textoDoConflito(form, a)).toBe(
      "O Lab 03 já está reservado em 18 e 25 nov, das 20h50 às 22h30 (Semana de Tecnologia). Troque de laboratório ou ajuste o horário.",
    );
  });

  it("sugere alternativas livres em todas as datas, as menores primeiro", () => {
    const a = analisar();
    expect(a.alternativas.map((l) => l.nome)).toEqual([
      "Lab 04",
      "Lab 07",
      "Lab 01",
    ]);
    expect(tituloDasAlternativas(form)).toBe(
      "Livres em todas as datas e compatíveis",
    );
  });

  it("trocar para uma alternativa resolve", () => {
    const a = analisar({ labId: "lab-04" });
    expect(a.conflitos).toEqual([]);
    expect(a.valido).toBe(true);
    expect(textoSemConflito(form, a)).toBe(
      "O Lab 04 está livre nas 4 datas, das 20h50 às 22h30.",
    );
  });

  it("avulsa: título e texto de data única", () => {
    const f = { ...form, tipo: "avulsa" as const, data: "2026-11-18" };
    const a = analisarReserva(dados, f, ctx);
    expect(a.conflitos).toHaveLength(1);
    expect(tituloDoConflito(f, a)).toBe("Conflito de horário");
    expect(tituloDasAlternativas(f)).toBe("Livres nessa data e compatíveis");
    const livre = analisarReserva(dados, { ...f, data: "2026-11-19" }, ctx);
    expect(textoSemConflito({ ...f, data: "2026-11-19" }, livre)).toBe(
      "O Lab 03 está livre em Qui, 19 nov, das 20h50 às 22h30.",
    );
  });

  it("capacidade excedida bloqueia e sugere laboratórios maiores", () => {
    const a = analisar({ labId: "lab-04", alunos: "42" });
    expect(a.capacidadeExcedida).toBe(true);
    expect(a.motivoDoBloqueio).toBe(
      "Ajuste o número de alunos ou o laboratório",
    );
    expect(a.alternativas.map((l) => l.nome)).toEqual(["Lab 07", "Lab 01"]);
  });

  it("software faltando só avisa, não bloqueia", () => {
    const a = analisar({ labId: "lab-04", softwares: ["VS Code", "Docker"] });
    expect(a.softwaresFaltando).toEqual(["Docker"]);
    expect(a.valido).toBe(true);
    expect(textoDeSoftwareFaltando(a)).toBe(
      "O Lab 04 não tem Docker. Escolha outro laboratório ou fale com o suporte.",
    );
  });

  it("administrador escolhe: sem verificação de laboratório", () => {
    const a = analisar({ administradorEscolhe: true, alunos: "200" });
    expect(a.lab).toBeNull();
    expect(a.conflitos).toEqual([]);
    expect(a.alternativas).toEqual([]);
    expect(a.valido).toBe(true);
  });

  it("exige disciplina e alunos", () => {
    expect(
      analisar({ labId: "lab-04", disciplina: "  " }).motivoDoBloqueio,
    ).toBe("Informe a disciplina");
    expect(analisar({ labId: "lab-04", alunos: "" }).motivoDoBloqueio).toBe(
      "Informe o número de alunos",
    );
    expect(analisar({ labId: "lab-04", alunos: "0" }).valido).toBe(false);
  });
});

describe("solicitação enviada", () => {
  it("monta os dados para o administrador", () => {
    const a = analisar({ labId: "lab-04" });
    expect(
      montarSolicitacao(
        { ...form, labId: "lab-04", disciplina: " IHC " },
        a,
        "marina-duarte",
      ),
    ).toEqual({
      disciplina: "IHC",
      professorId: "marina-duarte",
      curso: "Sistemas de Informação · 6º semestre · Noturno",
      alunos: 34,
      tipo: "grade",
      horario: 5,
      datas: ["2026-11-18", "2026-11-25", "2026-12-02", "2026-12-09"],
      labPreferido: "lab-04",
      projetor: true,
      softwares: ["VS Code"],
    });
  });

  it("sem laboratório preferido quando o administrador escolhe", () => {
    const f = { ...form, administradorEscolhe: true };
    expect(
      montarSolicitacao(f, analisarReserva(dados, f, ctx), "marina-duarte")
        .labPreferido,
    ).toBeUndefined();
  });
});

describe("links para a tela", () => {
  it("monta e lê o link de uma data e horário livres", () => {
    const link = linkDeNovaReserva({
      labId: "lab-05",
      data: "2026-11-19",
      horario: 4,
      alunos: 30,
      projetor: false,
    });
    expect(link).toBe(
      "/reservas/nova?lab=lab-05&tipo=avulsa&data=2026-11-19&horario=4&alunos=30&projetor=0",
    );
    const params = new URL(link, "http://x").searchParams;
    expect(escolhasDaUrl(params, dados, ctx)).toEqual({
      labId: "lab-05",
      tipo: "avulsa",
      data: "2026-11-19",
      horario: 4,
      alunos: "30",
      projetor: false,
    });
  });

  it("link sem escolhas e valores inválidos são ignorados", () => {
    expect(linkDeNovaReserva()).toBe("/reservas/nova");
    const params = new URLSearchParams(
      "lab=lab-99&horario=9&data=2026-11-14&alunos=abc&projetor=2",
    );
    expect(escolhasDaUrl(params, dados, ctx)).toEqual({});
  });

  it("avulsa com data inválida usa o primeiro dia disponível", () => {
    const params = new URLSearchParams("tipo=avulsa&data=2026-11-14");
    expect(escolhasDaUrl(params, dados, ctx)).toEqual({
      tipo: "avulsa",
      data: "2026-11-13",
    });
  });
});
