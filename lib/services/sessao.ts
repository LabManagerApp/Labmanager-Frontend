"use server";

/*
 * Login simulado. Qualquer senha não vazia entra; o perfil escolhido fica
 * num cookie que o proxy.ts usa para liberar as rotas (RBAC simulado).
 */
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import {
  COOKIE_PERFIL,
  destinoDepoisDoLogin,
  ehPerfil,
} from "@/lib/domain/acesso";
import type { Perfil } from "@/lib/domain/tipos";

export async function entrar(
  perfil: Perfil,
  senha: string,
  destino?: string | null,
): Promise<{ erro: string }> {
  if (!ehPerfil(perfil)) return { erro: "Escolha um perfil para entrar." };
  if (!senha.trim()) return { erro: "Digite sua senha para entrar." };

  (await cookies()).set(COOKIE_PERFIL, perfil, {
    path: "/",
    httpOnly: true,
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 7,
  });
  redirect(destinoDepoisDoLogin(perfil, destino));
}

export async function sair(): Promise<void> {
  (await cookies()).delete(COOKIE_PERFIL);
  redirect("/login");
}

/** Perfil da sessão atual, lido do cookie. */
export async function perfilDaSessao(): Promise<Perfil | null> {
  const valor = (await cookies()).get(COOKIE_PERFIL)?.value;
  return ehPerfil(valor) ? valor : null;
}
