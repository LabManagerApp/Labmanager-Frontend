import {
  decidirAcesso,
  destinoDepoisDoLogin,
  ehPerfil,
  podeAcessar,
} from "./acesso";

describe("acesso por perfil", () => {
  it("cada perfil abre só as suas rotas", () => {
    expect(podeAcessar("aluno", "/aluno")).toBe(true);
    expect(podeAcessar("aluno", "/laboratorios")).toBe(false);
    expect(podeAcessar("professor", "/laboratorios/lab-03")).toBe(true);
    expect(podeAcessar("professor", "/reservas/nova")).toBe(true);
    expect(podeAcessar("professor", "/admin")).toBe(false);
    expect(podeAcessar("admin", "/admin/solicitacoes")).toBe(true);
    expect(podeAcessar("admin", "/prancheta")).toBe(true);
    expect(podeAcessar("admin", "/minhas-reservas")).toBe(false);
    expect(podeAcessar("admin", "/reservas/nova")).toBe(false);
  });

  it("coordenador decide solicitações, mas não gerencia laboratórios", () => {
    expect(ehPerfil("coordenador")).toBe(true);
    expect(podeAcessar("coordenador", "/admin")).toBe(true);
    expect(podeAcessar("coordenador", "/admin/solicitacoes")).toBe(true);
    expect(podeAcessar("coordenador", "/admin/relatorios")).toBe(true);
    expect(podeAcessar("coordenador", "/laboratorios/lab-03")).toBe(true);
    expect(podeAcessar("coordenador", "/admin/gestao/laboratorios")).toBe(
      false,
    );
    expect(podeAcessar("coordenador", "/reservas/nova")).toBe(false);
    expect(podeAcessar("admin", "/admin/gestao/laboratorios")).toBe(true);
    for (const aba of ["calendario", "usuarios"]) {
      expect(podeAcessar("coordenador", `/admin/gestao/${aba}`)).toBe(false);
      expect(podeAcessar("admin", `/admin/gestao/${aba}`)).toBe(true);
    }
    expect(decidirAcesso("/admin/gestao/laboratorios", "coordenador")).toEqual({
      tipo: "redirecionar",
      para: "/admin",
    });
    expect(
      destinoDepoisDoLogin("coordenador", "/admin/gestao/laboratorios"),
    ).toBe("/admin");
  });

  it("não confunde prefixos parecidos", () => {
    expect(podeAcessar("aluno", "/alunos")).toBe(false);
    expect(podeAcessar("admin", "/administracao")).toBe(false);
  });

  it("valida o valor do cookie", () => {
    expect(ehPerfil("professor")).toBe(true);
    expect(ehPerfil("root")).toBe(false);
    expect(ehPerfil(undefined)).toBe(false);
  });
});

describe("decisão do proxy", () => {
  it("raiz leva ao início do perfil ou ao login", () => {
    expect(decidirAcesso("/", null)).toEqual({
      tipo: "redirecionar",
      para: "/login",
    });
    expect(decidirAcesso("/", "admin")).toEqual({
      tipo: "redirecionar",
      para: "/admin",
    });
  });

  it("rota protegida sem login vai para o login com o destino", () => {
    expect(decidirAcesso("/minhas-reservas", null)).toEqual({
      tipo: "redirecionar",
      para: "/login?destino=%2Fminhas-reservas",
    });
  });

  it("rota de outro perfil volta para o início", () => {
    expect(decidirAcesso("/admin", "aluno")).toEqual({
      tipo: "redirecionar",
      para: "/aluno",
    });
    expect(decidirAcesso("/minhas-reservas", "admin")).toEqual({
      tipo: "redirecionar",
      para: "/admin",
    });
  });

  it("deixa passar o que é do perfil e o que é público", () => {
    expect(decidirAcesso("/prancheta", "professor")).toEqual({
      tipo: "seguir",
    });
    expect(decidirAcesso("/login", null)).toEqual({ tipo: "seguir" });
    expect(decidirAcesso("/design-system", null)).toEqual({ tipo: "seguir" });
  });
});

describe("destino depois do login", () => {
  it("usa o destino guardado se for do perfil", () => {
    expect(destinoDepoisDoLogin("professor", "/minhas-reservas")).toBe(
      "/minhas-reservas",
    );
  });

  it("ignora destino de outro perfil ou externo", () => {
    expect(destinoDepoisDoLogin("aluno", "/admin")).toBe("/aluno");
    expect(destinoDepoisDoLogin("admin", "//exemplo.com")).toBe("/admin");
    expect(destinoDepoisDoLogin("admin", "https://exemplo.com")).toBe("/admin");
    expect(destinoDepoisDoLogin("professor", null)).toBe("/laboratorios");
  });
});
