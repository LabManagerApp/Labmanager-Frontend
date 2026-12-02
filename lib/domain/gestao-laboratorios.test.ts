import { LABORATORIOS } from "@/lib/mocks/laboratorios";

import {
  formularioDoLaboratorio,
  formularioVazio,
  laboratorioDoFormulario,
  laboratoriosEmOrdem,
  listaDeSoftwares,
  proximoIdDeLaboratorio,
  semErros,
  validarLaboratorio,
} from "./gestao-laboratorios";

const novo = {
  ...formularioVazio(),
  nome: "  Lab   09 ",
  andar: "2",
  sala: " 201 ",
  capacidade: "32",
  softwares: "VS Code, git, , VS code, Docker",
};

describe("gestão de laboratórios", () => {
  it("um cadastro completo não tem erros", () => {
    expect(semErros(validarLaboratorio(novo, LABORATORIOS))).toBe(true);
  });

  it("exige nome, andar, sala e capacidade válida", () => {
    expect(validarLaboratorio(formularioVazio(), LABORATORIOS)).toEqual({
      nome: "Informe o nome do laboratório.",
      andar: "Escolha o andar.",
      sala: "Informe só o número da sala, como 201.",
      capacidade: "Use um número inteiro de 1 a 200.",
    });
    for (const capacidade of ["0", "12.5", "201", "abc"]) {
      expect(
        validarLaboratorio({ ...novo, capacidade }, LABORATORIOS).capacidade,
      ).toBeDefined();
    }
  });

  it("não deixa repetir o nome de outro laboratório", () => {
    expect(
      validarLaboratorio({ ...novo, nome: "lab 03" }, LABORATORIOS).nome,
    ).toBe("Já existe um laboratório chamado lab 03.");
    // Editar o próprio Lab 03 sem trocar o nome é permitido.
    const lab03 = formularioDoLaboratorio(LABORATORIOS[2]);
    expect(semErros(validarLaboratorio(lab03, LABORATORIOS))).toBe(true);
  });

  it("só aceita um dos três andares e uma sala livre", () => {
    for (const andar of ["0", "4", "térreo"]) {
      expect(
        validarLaboratorio({ ...novo, andar }, LABORATORIOS).andar,
      ).toBeDefined();
    }
    expect(
      validarLaboratorio({ ...novo, sala: "sala 201" }, LABORATORIOS).sala,
    ).toBeDefined();
    expect(
      validarLaboratorio({ ...novo, sala: "204" }, LABORATORIOS).sala,
    ).toBe("A sala 204 já é do Lab 03.");
  });

  it("manutenção precisa de início e fim em ordem", () => {
    const base = { ...novo, emManutencao: true };
    expect(validarLaboratorio(base, LABORATORIOS)).toEqual({
      manutencaoInicio: "Informe quando começa.",
      manutencaoFim: "Informe quando termina.",
    });
    expect(
      validarLaboratorio(
        {
          ...base,
          manutencaoInicio: "2026-11-20",
          manutencaoFim: "2026-11-18",
        },
        LABORATORIOS,
      ).manutencaoFim,
    ).toBe("O fim não pode ser antes do início.");
  });

  it("limpa os softwares: sem vazios nem repetidos", () => {
    expect(listaDeSoftwares(novo.softwares)).toEqual([
      "VS Code",
      "git",
      "Docker",
    ]);
  });

  it("um laboratório novo ganha o próximo id e os textos limpos", () => {
    expect(proximoIdDeLaboratorio(LABORATORIOS)).toBe("lab-09");
    expect(laboratorioDoFormulario(novo, LABORATORIOS)).toEqual({
      id: "lab-09",
      nome: "Lab 09",
      andar: 2,
      sala: "201",
      capacidade: 32,
      projetor: false,
      softwares: ["VS Code", "git", "Docker"],
    });
  });

  it("editar e salvar sem mudar nada devolve o mesmo laboratório", () => {
    for (const lab of LABORATORIOS) {
      expect(
        laboratorioDoFormulario(formularioDoLaboratorio(lab), LABORATORIOS),
      ).toEqual(lab);
    }
  });

  it("ordena pelo nome com números naturais", () => {
    const nomes = laboratoriosEmOrdem([
      { ...LABORATORIOS[0], nome: "Lab 10" },
      { ...LABORATORIOS[1], nome: "Lab 2" },
    ]).map((l) => l.nome);
    expect(nomes).toEqual(["Lab 2", "Lab 10"]);
  });
});
