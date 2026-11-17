import { Suspense } from "react";

import type { Perfil } from "@/lib/domain/tipos";
import { perfilDaSessao } from "@/lib/services/sessao";

async function Interno({
  children,
}: {
  children: (perfil: Perfil | null) => React.ReactNode;
}) {
  return children(await perfilDaSessao());
}

/**
 * Entrega o perfil da sessão (lido do cookie) a uma tela. O cookie só existe
 * na hora da requisição, por isso a leitura fica dentro de um Suspense.
 */
export function ComPerfil({
  children,
}: {
  children: (perfil: Perfil | null) => React.ReactNode;
}) {
  return (
    <Suspense>
      <Interno>{children}</Interno>
    </Suspense>
  );
}
