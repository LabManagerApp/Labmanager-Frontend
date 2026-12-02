import { AGORA, dadosIniciais } from "@/lib/mocks";

import { statusDoLaboratorio } from "./agenda";
import type { LaboratorioComStatus } from "./disponibilidade";
import {
  filtrarLaboratorios,
  resumoAgora,
  SEM_FILTROS,
  temFiltros,
  todosOsSoftwares,
} from "./laboratorios";

const dados = dadosIniciais();
const itens: LaboratorioComStatus[] = dados.laboratorios.map((lab) => ({
  lab,
  status: statusDoLaboratorio(dados, lab.id, AGORA.data, 2),
}));
const nomes = (f: Partial<typeof SEM_FILTROS>) =>
  filtrarLaboratorios(itens, { ...SEM_FILTROS, ...f }).map((i) => i.lab.nome);

describe("filtros da lista de laboratórios", () => {
  it("sem filtros mostra os 8", () => {
    expect(nomes({})).toHaveLength(8);
    expect(temFiltros(SEM_FILTROS)).toBe(false);
  });

  it("capacidade mínima", () => {
    expect(nomes({ capacidadeMinima: 45 })).toEqual(["Lab 01"]);
    expect(nomes({ capacidadeMinima: 40 })).toEqual([
      "Lab 01",
      "Lab 03",
      "Lab 04",
      "Lab 07",
    ]);
  });

  it("projetor", () => {
    expect(nomes({ projetor: "sem" })).toEqual(["Lab 02", "Lab 05", "Lab 08"]);
    expect(nomes({ projetor: "com" })).toHaveLength(5);
  });

  it("disponibilidade agora (manutenção não é livre)", () => {
    expect(nomes({ disponibilidade: "livres" })).toEqual([
      "Lab 02",
      "Lab 03",
      "Lab 05",
      "Lab 07",
      "Lab 08",
    ]);
    expect(nomes({ disponibilidade: "ocupados" })).toEqual([
      "Lab 01",
      "Lab 04",
      "Lab 06",
    ]);
  });

  it("softwares: o laboratório precisa ter todos os escolhidos", () => {
    expect(nomes({ softwares: ["Python"] })).toEqual(["Lab 03", "Lab 04"]);
    expect(nomes({ softwares: ["Python", "Docker"] })).toEqual(["Lab 03"]);
    expect(nomes({ softwares: ["Figma", "Docker"] })).toEqual([]);
  });

  it("busca em nome, local e softwares, mas não nas aulas", () => {
    expect(nomes({ busca: "sala 104" })).toEqual(["Lab 08"]);
    expect(nomes({ busca: "  autocad " })).toEqual(["Lab 08"]);
    expect(nomes({ busca: "algoritmos" })).toEqual([]);
  });

  it("combina filtros", () => {
    expect(
      nomes({
        capacidadeMinima: 36,
        projetor: "com",
        disponibilidade: "livres",
        softwares: ["VS Code"],
      }),
    ).toEqual(["Lab 03", "Lab 07"]);
    expect(temFiltros({ ...SEM_FILTROS, softwares: ["Git"] })).toBe(true);
  });
});

it("lista os softwares sem repetir, na ordem dos laboratórios", () => {
  const todos = todosOsSoftwares(dados.laboratorios);
  expect(todos.slice(0, 5)).toEqual([
    "PostgreSQL",
    "MySQL",
    "VS Code",
    "Git",
    "Node.js",
  ]);
  expect(new Set(todos).size).toBe(todos.length);
});

describe("resumo Agora", () => {
  it("livre", () => {
    expect(
      resumoAgora({ estado: "livre", detalhe: "Livre até 20h35" }),
    ).toEqual({ valor: "Livre", complemento: "até 20h35" });
    expect(
      resumoAgora({ estado: "livre", detalhe: "Livre o resto do dia" })
        .complemento,
    ).toBe("o resto do dia");
  });

  it("ocupado e manutenção", () => {
    expect(
      resumoAgora({
        estado: "ocupado",
        detalhe: "Algoritmos · Profa. Helena Costa · até 20h25",
      }).valor,
    ).toBe("Ocupado");
    expect(
      resumoAgora({
        estado: "manutencao",
        detalhe: "Em manutenção até sexta, 13 nov",
      }).valor,
    ).toBe("Manutenção");
  });
});
