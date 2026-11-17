import { NextResponse, type NextRequest } from "next/server";

import { COOKIE_PERFIL, decidirAcesso, ehPerfil } from "@/lib/domain/acesso";

/*
 * RBAC simulado. No Next.js 16 o antigo middleware.ts se chama proxy.ts.
 * Lê o perfil do cookie e redireciona quem não está logado, ou quem abre a
 * rota de outro perfil, antes de a página ser renderizada.
 */
export function proxy(request: NextRequest) {
  const valor = request.cookies.get(COOKIE_PERFIL)?.value;
  const perfil = ehPerfil(valor) ? valor : null;
  const decisao = decidirAcesso(request.nextUrl.pathname, perfil);

  if (decisao.tipo === "redirecionar") {
    return NextResponse.redirect(new URL(decisao.para, request.url));
  }
  return NextResponse.next();
}

export const config = {
  // Deixa de fora a API, os arquivos do Next e os arquivos estáticos.
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|.*\\.[a-zA-Z0-9]+$).*)",
  ],
};
