/*
 * Gestão de usuários (só o administrador): cadastro, edição, perfil de
 * acesso e desativação. Os usuários de demonstração do login não podem
 * mudar de perfil nem ser desativados, senão a tela de login quebraria.
 */
import type { Perfil, Usuario } from "./tipos";

export const DOMINIO_INSTITUCIONAL = "@unisantos.br";

export type FormularioDeUsuario = {
  /** Vazio ao cadastrar um usuário novo. */
  id: string;
  nome: string;
  titulo: "" | "Prof." | "Profa.";
  email: string;
  perfil: Perfil;
  cargo: string;
  ativo: boolean;
};

export type ErrosDoUsuario = Partial<Record<keyof FormularioDeUsuario, string>>;

export function usuarioVazio(): FormularioDeUsuario {
  return {
    id: "",
    nome: "",
    titulo: "",
    email: "",
    perfil: "professor",
    cargo: "",
    ativo: true,
  };
}

export function formularioDoUsuario(u: Usuario): FormularioDeUsuario {
  return {
    id: u.id,
    nome: u.nome,
    titulo: u.titulo === "Prof." || u.titulo === "Profa." ? u.titulo : "",
    email: u.email ?? "",
    perfil: u.perfil,
    cargo: u.cargo ?? "",
    ativo: u.ativo !== false,
  };
}

const normalizar = (texto: string) => texto.trim().replace(/\s+/g, " ");

export function validarUsuario(
  form: FormularioDeUsuario,
  existentes: Usuario[],
  /** Ids dos usuários que o login de demonstração usa. */
  protegidos: string[],
): ErrosDoUsuario {
  const erros: ErrosDoUsuario = {};
  if (!normalizar(form.nome)) erros.nome = "Informe o nome completo.";

  const email = form.email.trim().toLowerCase();
  if (!email) erros.email = "Informe o e-mail institucional.";
  else if (!/^[^\s@]+@unisantos\.br$/.test(email))
    erros.email = `Use um e-mail institucional (${DOMINIO_INSTITUCIONAL}).`;
  else if (
    existentes.some(
      (u) => u.id !== form.id && (u.email ?? "").toLowerCase() === email,
    )
  )
    erros.email = "Já existe um usuário com esse e-mail.";

  const original = existentes.find((u) => u.id === form.id);
  if (original && protegidos.includes(original.id)) {
    if (form.perfil !== original.perfil)
      erros.perfil =
        "É o usuário de demonstração do login: o perfil não pode mudar.";
    if (!form.ativo)
      erros.ativo =
        "É o usuário de demonstração do login: não pode ser desativado.";
  }
  return erros;
}

export function semErros(erros: ErrosDoUsuario): boolean {
  return Object.keys(erros).length === 0;
}

/** "Lúcia Andrade" → "lucia-andrade", com sufixo se já existir. */
export function idDoUsuario(nome: string, existentes: Usuario[]): string {
  const base =
    normalizar(nome)
      .toLowerCase()
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "usuario";
  let id = base;
  for (let n = 2; existentes.some((u) => u.id === id); n++) id = `${base}-${n}`;
  return id;
}

export function usuarioDoFormulario(
  form: FormularioDeUsuario,
  existentes: Usuario[],
): Usuario {
  const nome = normalizar(form.nome);
  const usuario: Usuario = {
    id: form.id || idDoUsuario(nome, existentes),
    nome,
    email: form.email.trim().toLowerCase(),
    perfil: form.perfil,
  };
  if (form.titulo) usuario.titulo = form.titulo;
  const cargo = normalizar(form.cargo);
  if (cargo) usuario.cargo = cargo;
  if (!form.ativo) usuario.ativo = false;
  return usuario;
}

export type FiltroDeUsuarios = { busca: string; perfil: "todos" | Perfil };

/** Usuários em ordem de nome, filtrados por texto e perfil. */
export function filtrarUsuarios(
  usuarios: Usuario[],
  filtro: FiltroDeUsuarios,
): Usuario[] {
  const busca = filtro.busca.trim().toLowerCase();
  return usuarios
    .filter(
      (u) =>
        (filtro.perfil === "todos" || u.perfil === filtro.perfil) &&
        (!busca || `${u.nome} ${u.email ?? ""}`.toLowerCase().includes(busca)),
    )
    .sort((a, b) => a.nome.localeCompare(b.nome, "pt"));
}
