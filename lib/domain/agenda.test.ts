import { AGORA, dadosIniciais } from "@/lib/mocks";

import {
  aulasDoDia,
  aulasNoMes,
  diasComAulaNoMes,
  eventosDoLaboratorio,
  ocupacao,
  statusDoLaboratorio,
} from "./agenda";
import { horarioAtual } from "./horarios";

const dados = dadosIniciais();
const agora = horarioAtual(AGORA)!; // 19h00

describe("horário atual", () => {
  it("quinta, 12 nov, 19h00 é o horário das 18h45–20h25", () => {
    expect(agora).toBe(4);
    expect(horarioAtual({ data: "2026-11-12", hora: "12:00" })).toBeNull();
  });
});

describe("ocupação", () => {
  it("encontra aula de grade pelo dia da semana", () => {
    const o = ocupacao(dados, "lab-01", "2026-11-12", 4);
    expect(o).toMatchObject({
      tipo: "grade",
      disciplina: "Estrutura de Dados",
      responsavel: "Prof. Paulo Nogueira",
    });
  });

  it("reserva avulsa vem antes da grade", () => {
    expect(ocupacao(dados, "lab-03", "2026-11-18", 5)).toMatchObject({
      tipo: "avulsa",
      disciplina: "Semana de Tecnologia",
      responsavel: "Coordenação de SI",
    });
  });

  it("feriado e fim de semana ficam livres", () => {
    expect(ocupacao(dados, "lab-03", "2026-11-20", 2)).toBeNull(); // sexta, feriado
    expect(ocupacao(dados, "lab-01", "2026-11-14", 4)).toBeNull(); // sábado
  });

  it("manutenção ocupa todos os horários dos dias úteis do período", () => {
    expect(ocupacao(dados, "lab-06", "2026-11-12", 0)).toMatchObject({
      tipo: "manutencao",
      responsavel: "Volta na segunda, 16 nov",
    });
    expect(ocupacao(dados, "lab-06", "2026-11-16", 0)).toBeNull();
  });

  it("grade não passa do fim do semestre", () => {
    expect(ocupacao(dados, "lab-03", "2026-12-09", 4)).not.toBeNull();
    expect(ocupacao(dados, "lab-03", "2026-12-16", 4)).toBeNull();
  });

  it("aula cancelada libera o laboratório", () => {
    expect(ocupacao(dados, "lab-08", "2026-11-05", 4)).toBeNull();
  });
});

describe("status do laboratório agora", () => {
  const status = (lab: string) =>
    statusDoLaboratorio(dados, lab, "2026-11-12", agora);

  it("5 de 8 laboratórios livres às 19h00", () => {
    const livres = dados.laboratorios.filter(
      (l) => status(l.id).estado === "livre",
    );
    expect(livres.map((l) => l.nome)).toEqual([
      "Lab 02",
      "Lab 03",
      "Lab 05",
      "Lab 07",
      "Lab 08",
    ]);
  });

  it("descreve livre, ocupado e manutenção como no protótipo", () => {
    expect(status("lab-03").detalhe).toBe("Livre o resto do dia");
    expect(status("lab-05").detalhe).toBe("Livre até 20h35");
    expect(status("lab-01")).toMatchObject({
      estado: "ocupado",
      detalhe: "Estrutura de Dados · Prof. Paulo Nogueira · até 20h25",
    });
    expect(status("lab-06")).toMatchObject({
      estado: "manutencao",
      detalhe: "Em manutenção até sexta, 13 nov",
    });
  });
});

describe("eventos da semana", () => {
  it("mostra a solicitação pendente do Lab 03 no horário livre", () => {
    const eventos = eventosDoLaboratorio(dados, "lab-03", ["2026-11-27"]);
    expect(eventos).toContainEqual({
      data: "2026-11-27",
      horario: 4,
      tipo: "pendente",
      titulo: "Minicurso de Python",
      subtitulo: "Aguardando aprovação",
      responsavel: "Profa. Marina Duarte",
      responsavelId: "marina-duarte",
    });
  });

  it("não mostra pendente onde o laboratório já está ocupado", () => {
    // r2 pede o Lab 01 na quinta, 19 nov, às 18h45: Estrutura de Dados.
    const eventos = eventosDoLaboratorio(dados, "lab-01", ["2026-11-19"]);
    expect(eventos.filter((e) => e.tipo === "pendente")).toHaveLength(0);
  });

  it("pode esconder as pendentes, como na tela do aluno", () => {
    const eventos = eventosDoLaboratorio(dados, "lab-03", ["2026-11-27"], {
      pendentes: false,
    });
    expect(eventos.some((e) => e.tipo === "pendente")).toBe(false);
  });

  it("a semana de 9 a 13 nov do Lab 03 tem 5 aulas de grade", () => {
    const dias = [
      "2026-11-09",
      "2026-11-10",
      "2026-11-11",
      "2026-11-12",
      "2026-11-13",
    ];
    const eventos = eventosDoLaboratorio(dados, "lab-03", dias);
    expect(eventos).toHaveLength(5);
    expect(eventos.every((e) => e.tipo === "grade")).toBe(true);
  });
});

describe("calendário do mês", () => {
  it("conta as aulas por dia útil do Lab 03 em novembro", () => {
    const mes = aulasNoMes(dados, "lab-03", 2026, 11);
    expect(mes["2026-11-18"]).toBe(3); // 2 de grade + Semana de Tecnologia
    expect(mes["2026-11-16"]).toBe(1);
    expect(mes["2026-11-12"]).toBeUndefined(); // quinta sem aula
    expect(mes["2026-11-02"]).toBeUndefined(); // feriado
    expect(mes["2026-11-20"]).toBeUndefined(); // feriado
  });

  it("lista as aulas do dia em todos os laboratórios, sem manutenção", () => {
    const hoje = aulasDoDia(dados, "2026-11-12");
    expect(hoje.some((a) => a.labId === "lab-06")).toBe(false);
    expect(
      hoje.find((a) => a.labId === "lab-01" && a.horario === 4)?.disciplina,
    ).toBe("Estrutura de Dados");
  });
});

describe("dias com aula no mês", () => {
  it("considera só os laboratórios indicados", () => {
    const todos = diasComAulaNoMes(
      dados,
      dados.laboratorios.map((l) => l.id),
      2026,
      11,
    );
    expect(todos).toContain("2026-11-12");
    expect(todos).not.toContain("2026-11-02"); // feriado
    expect(todos).not.toContain("2026-11-14"); // sábado
    const soBlocoA = diasComAulaNoMes(dados, ["lab-08"], 2026, 11);
    expect(soBlocoA).toContain("2026-11-10"); // terça: Desenho Técnico
    expect(soBlocoA).not.toContain("2026-11-11");
  });
});
