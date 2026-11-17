import { iniciais, itemAtivo, NAVEGACAO } from "./navegacao";

describe("item ativo da navegação", () => {
  const [painel, solicitacoes] = NAVEGACAO.admin;

  it("Painel só acende em /admin", () => {
    expect(itemAtivo(painel, "/admin")).toBe(true);
    expect(itemAtivo(painel, "/admin/solicitacoes")).toBe(false);
    expect(itemAtivo(solicitacoes, "/admin/solicitacoes")).toBe(true);
  });

  it("Laboratórios acende no detalhe do laboratório", () => {
    expect(itemAtivo(NAVEGACAO.professor[0], "/laboratorios/lab-03")).toBe(
      true,
    );
  });

  it("âncoras da página do aluno não ficam ativas", () => {
    expect(itemAtivo(NAVEGACAO.aluno[0], "/aluno")).toBe(true);
    expect(itemAtivo(NAVEGACAO.aluno[1], "/aluno")).toBe(false);
  });
});

it("iniciais do avatar", () => {
  expect(iniciais("Marina Duarte")).toBe("MD");
  expect(iniciais("Coordenação de SI")).toBe("CS");
});
