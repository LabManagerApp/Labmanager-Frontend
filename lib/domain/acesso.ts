/*
 * Controle de acesso simulado (RBAC): que rotas cada perfil pode abrir e
 * para onde vai depois de entrar. Usado pelo proxy.ts e pela navegação.
 */
import type { Perfil } from "./tipos";

export const COOKIE_PERFIL = "labmanager-perfil";

export const PERFIS: Perfil[] = ["aluno", "professor", "coordenador", "admin"];

export const NOME_DO_PERFIL: Record<Perfil, string> = {
  aluno: "Aluno",
  professor: "Professor",
  coordenador: "Coordenador",
  admin: "Administrador",
};

/** Primeira tela de cada perfil depois do login. */
export const INICIO_DO_PERFIL: Record<Perfil, string> = {
  aluno: "/aluno",
  professor: "/laboratorios",
  coordenador: "/admin",
  admin: "/admin",
};

/** Prefixos de rota liberados para cada perfil. */
const ROTAS: Record<Perfil, string[]> = {
  aluno: ["/aluno"],
  professor: [
    "/laboratorios",
    "/prancheta",
    "/reservas/nova",
    "/minhas-reservas",
  ],
  coordenador: ["/admin", "/laboratorios", "/prancheta"],
  admin: ["/admin", "/laboratorios", "/prancheta"],
};

/**
 * Rotas de gestão que só o administrador abre, mesmo estando dentro de um
 * prefixo liberado a outro perfil (o coordenador abre /admin, mas não estas).
 */
const SO_DO_ADMIN = ["/admin/laboratorios"];

/** Rotas que qualquer pessoa abre, com ou sem login. */
const PUBLICAS = ["/login", "/design-system"];

export function ehPerfil(valor: unknown): valor is Perfil {
  return typeof valor === "string" && (PERFIS as string[]).includes(valor);
}

function casa(caminho: string, prefixo: string) {
  return caminho === prefixo || caminho.startsWith(`${prefixo}/`);
}

export function rotaPublica(caminho: string): boolean {
  return PUBLICAS.some((p) => casa(caminho, p));
}

/** Rota que pertence a algum perfil (precisa de login). */
export function rotaProtegida(caminho: string): boolean {
  return PERFIS.some((p) => ROTAS[p].some((r) => casa(caminho, r)));
}

export function podeAcessar(perfil: Perfil, caminho: string): boolean {
  if (perfil !== "admin" && SO_DO_ADMIN.some((r) => casa(caminho, r)))
    return false;
  return ROTAS[perfil].some((r) => casa(caminho, r));
}

export type Decisao =
  { tipo: "seguir" } | { tipo: "redirecionar"; para: string };

/**
 * O que fazer com uma requisição, dado o perfil do cookie:
 * - raiz: vai para o início do perfil, ou para o login;
 * - rota protegida sem login: vai para o login, guardando o destino;
 * - rota de outro perfil: volta para o início do próprio perfil.
 */
export function decidirAcesso(caminho: string, perfil: Perfil | null): Decisao {
  if (caminho === "/") {
    return {
      tipo: "redirecionar",
      para: perfil ? INICIO_DO_PERFIL[perfil] : "/login",
    };
  }
  if (rotaPublica(caminho) || !rotaProtegida(caminho))
    return { tipo: "seguir" };
  if (!perfil) {
    return {
      tipo: "redirecionar",
      para: `/login?destino=${encodeURIComponent(caminho)}`,
    };
  }
  if (!podeAcessar(perfil, caminho)) {
    return { tipo: "redirecionar", para: INICIO_DO_PERFIL[perfil] };
  }
  return { tipo: "seguir" };
}

/** Destino seguro depois do login: só aceita uma rota liberada ao perfil. */
export function destinoDepoisDoLogin(
  perfil: Perfil,
  destino: string | null | undefined,
): string {
  if (
    destino &&
    destino.startsWith("/") &&
    !destino.startsWith("//") &&
    podeAcessar(perfil, destino)
  ) {
    return destino;
  }
  return INICIO_DO_PERFIL[perfil];
}
