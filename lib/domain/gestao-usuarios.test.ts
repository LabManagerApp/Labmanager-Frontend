import { USUARIO_DEMO } from "@/lib/mocks";
import { USUARIOS } from "@/lib/mocks/usuarios";

import {
  filtrarUsuarios,
  formularioDoUsuario,
  idDoUsuario,
  semErros,
  usuarioDoFormulario,
  usuarioVazio,
  validarUsuario,
} from "./gestao-usuarios";

const protegidos = Object.values(USUARIO_DEMO);
const novo = {
  ...usuarioVazio(),
  nome: "  Ana   Lúcia Prado ",
  titulo: "Profa." as const,
  email: " Ana.Prado@UniSantos.br ",
  cargo: "Professora",
};

describe("gestão de usuários", () => {
  it("um cadastro completo não tem erros", () => {
    expect(semErros(validarUsuario(novo, USUARIOS, protegidos))).toBe(true);
  });

  it("exige nome e e-mail institucional único", () => {
    expect(validarUsuario(usuarioVazio(), USUARIOS, protegidos)).toEqual({
      nome: "Informe o nome completo.",
      email: "Informe o e-mail institucional.",
    });
    expect(
      validarUsuario({ ...novo, email: "ana@gmail.com" }, USUARIOS, protegidos)
        .email,
    ).toBe("Use um e-mail institucional (@unisantos.br).");
    expect(
      validarUsuario(
        { ...novo, email: "MARINA.DUARTE@unisantos.br" },
        USUARIOS,
        protegidos,
      ).email,
    ).toBe("Já existe um usuário com esse e-mail.");
  });

  it("usuário do login de demonstração não muda de perfil nem é desativado", () => {
    const marina = formularioDoUsuario(
      USUARIOS.find((u) => u.id === "marina-duarte")!,
    );
    expect(
      validarUsuario(
        { ...marina, perfil: "admin", ativo: false },
        USUARIOS,
        protegidos,
      ),
    ).toEqual({
      perfil: "É o usuário de demonstração do login: o perfil não pode mudar.",
      ativo: "É o usuário de demonstração do login: não pode ser desativado.",
    });
    // Mudar só o cargo continua permitido.
    expect(
      semErros(
        validarUsuario({ ...marina, cargo: "Docente" }, USUARIOS, protegidos),
      ),
    ).toBe(true);
  });

  it("os outros usuários podem trocar de perfil e ser desativados", () => {
    const paulo = formularioDoUsuario(
      USUARIOS.find((u) => u.id === "paulo-nogueira")!,
    );
    expect(
      semErros(
        validarUsuario(
          { ...paulo, perfil: "coordenador", ativo: false },
          USUARIOS,
          protegidos,
        ),
      ),
    ).toBe(true);
  });

  it("um usuário novo ganha id pelo nome e textos limpos", () => {
    expect(idDoUsuario("Lúcia Andrade", USUARIOS)).toBe("lucia-andrade-2");
    expect(usuarioDoFormulario(novo, USUARIOS)).toEqual({
      id: "ana-lucia-prado",
      nome: "Ana Lúcia Prado",
      titulo: "Profa.",
      email: "ana.prado@unisantos.br",
      perfil: "professor",
      cargo: "Professora",
    });
  });

  it("abrir e salvar sem mudar nada devolve o mesmo usuário", () => {
    for (const u of USUARIOS.filter((x) => x.email)) {
      expect(usuarioDoFormulario(formularioDoUsuario(u), USUARIOS)).toEqual(u);
    }
  });

  it("filtra por perfil e por texto, em ordem de nome", () => {
    const coordenacao = filtrarUsuarios(USUARIOS, {
      busca: "",
      perfil: "coordenador",
    }).map((u) => u.id);
    expect(coordenacao).toEqual(["coordenacao-si", "lucia-andrade"]);
    expect(
      filtrarUsuarios(USUARIOS, { busca: "helena", perfil: "todos" }),
    ).toHaveLength(1);
  });
});
