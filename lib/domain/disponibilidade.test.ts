import { AGORA, dadosIniciais } from "@/lib/mocks";

import { statusDoLaboratorio } from "./agenda";
import { andaresDosLaboratorios } from "./local";
import {
  contarLivres,
  diasLetivos,
  filtrarDisponibilidade,
  SEM_FILTRO,
  temFiltro,
  type LaboratorioComStatus,
} from "./disponibilidade";

const dados = dadosIniciais();
const itens: LaboratorioComStatus[] = dados.laboratorios.map((lab) => ({
  lab,
  status: statusDoLaboratorio(dados, lab.id, AGORA.data, 2),
}));
const nomes = (lista: LaboratorioComStatus[]) => lista.map((i) => i.lab.nome);

describe("filtros de disponibilidade", () => {
  it("sem filtro devolve os 8 laboratórios", () => {
    expect(filtrarDisponibilidade(itens, SEM_FILTRO)).toHaveLength(8);
    expect(temFiltro(SEM_FILTRO)).toBe(false);
  });

  it("filtra por andar", () => {
    expect(
      nomes(filtrarDisponibilidade(itens, { ...SEM_FILTRO, andar: "3" })),
    ).toEqual(["Lab 05", "Lab 06"]);
  });

  it("filtra por livres e ocupados (manutenção conta como ocupado)", () => {
    expect(contarLivres(itens)).toBe(5);
    expect(
      nomes(
        filtrarDisponibilidade(itens, { ...SEM_FILTRO, situacao: "ocupados" }),
      ),
    ).toEqual(["Lab 01", "Lab 04", "Lab 06"]);
  });

  it("busca por nome, local, software, disciplina e professor", () => {
    const busca = (texto: string) =>
      nomes(filtrarDisponibilidade(itens, { ...SEM_FILTRO, busca: texto }));
    expect(busca("lab 05")).toEqual(["Lab 05"]);
    expect(busca("sala 204")).toEqual(["Lab 03"]);
    expect(busca("3º andar")).toEqual(["Lab 05", "Lab 06"]);
    expect(busca("docker")).toEqual(["Lab 03"]);
    expect(busca("estrutura de dados")).toEqual(["Lab 01"]);
    expect(busca("  ALGORITMOS ")).toEqual(["Lab 04"]);
    expect(busca("paulo")).toEqual(["Lab 01"]);
    expect(busca("helena")).toEqual(["Lab 04"]);
    expect(busca("nada disso")).toEqual([]);
  });

  it("combina os filtros", () => {
    expect(
      nomes(
        filtrarDisponibilidade(itens, {
          andar: "2",
          situacao: "livres",
          busca: "python",
        }),
      ),
    ).toEqual(["Lab 03"]);
  });
});

it("lista os andares com laboratório, em ordem", () => {
  expect(andaresDosLaboratorios(dados.laboratorios)).toEqual([1, 2, 3]);
});

describe("dias letivos", () => {
  const dias = diasLetivos(dados, "2026-11-09", "2026-12-09");

  it("vai de 9 nov a 9 dez, sem fim de semana nem feriado", () => {
    expect(dias[0]).toBe("2026-11-09");
    expect(dias.at(-1)).toBe("2026-12-09");
    expect(dias).not.toContain("2026-11-14");
    expect(dias).not.toContain("2026-11-20");
    expect(dias).toHaveLength(22);
  });
});
