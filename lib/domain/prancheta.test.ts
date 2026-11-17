import { AGORA, dadosIniciais } from "@/lib/mocks";

import {
  avaliarLaboratorio,
  laboratoriosLivres,
  livresPorHorario,
} from "./prancheta";

const dados = dadosIniciais();
const pedido = { alunos: 38, projetor: true };
const nomes = (r: ReturnType<typeof laboratoriosLivres>) =>
  r.map((x) => x.lab.nome);

describe("prancheta", () => {
  it("lista os 5 livres às 19h00 de quinta, os que atendem primeiro", () => {
    const r = laboratoriosLivres(dados, AGORA.data, 4, pedido);
    expect(nomes(r)).toEqual([
      "Lab 03",
      "Lab 07",
      "Lab 02",
      "Lab 05",
      "Lab 08",
    ]);
    expect(r.filter((x) => x.atende)).toHaveLength(2);
  });

  it("descreve o que atende e o que não atende", () => {
    const r = laboratoriosLivres(dados, AGORA.data, 4, pedido);
    expect(r[0].nota).toBe("Comporta 38 alunos e tem projetor");
    expect(r[2].nota).toBe("Faltam 2 lugares e não tem projetor");
    expect(r[4].nota).toBe("Faltam 10 lugares e não tem projetor");
  });

  it("sem exigir projetor, só conta a capacidade", () => {
    const r = laboratoriosLivres(dados, AGORA.data, 4, {
      alunos: 30,
      projetor: false,
    });
    expect(r.filter((x) => x.atende).map((x) => x.lab.nome)).toEqual([
      "Lab 05",
      "Lab 02",
      "Lab 03",
      "Lab 07",
    ]);
    expect(r[0].nota).toBe("Comporta 30 alunos");
  });

  it("ordena por capacidade, do maior para o menor", () => {
    const r = laboratoriosLivres(dados, AGORA.data, 4, pedido, "capacidade");
    expect(nomes(r)).toEqual([
      "Lab 07",
      "Lab 03",
      "Lab 02",
      "Lab 05",
      "Lab 08",
    ]);
  });

  it("manutenção e feriado: manutenção fora da lista, feriado libera todos", () => {
    expect(
      nomes(
        laboratoriosLivres(dados, "2026-11-12", 0, {
          alunos: 1,
          projetor: false,
        }),
      ),
    ).not.toContain("Lab 06");
    expect(laboratoriosLivres(dados, "2026-11-20", 0, pedido)).toHaveLength(8);
  });

  it("avalia um laboratório sozinho", () => {
    const lab = dados.laboratorios.find((l) => l.id === "lab-08")!;
    expect(
      avaliarLaboratorio(lab, { alunos: 28, projetor: false }),
    ).toMatchObject({ atende: true, pontuacao: 0 });
  });

  it("conta os livres de cada horário do dia", () => {
    expect(livresPorHorario(dados, AGORA.data)).toEqual([7, 5, 7, 7, 5, 5]);
  });
});
