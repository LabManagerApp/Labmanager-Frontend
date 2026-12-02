import { Suspense } from "react";
import { redirect } from "next/navigation";

import { BarraInferior } from "@/components/app/barra-inferior";
import { BarraSuperior } from "@/components/app/barra-superior";
import { Rodape } from "@/components/app/rodape";
import { perfilDaSessao } from "@/lib/services/sessao";

/** Lê o perfil do cookie e monta as barras de navegação dele. */
async function Navegacao() {
  const perfil = await perfilDaSessao();
  if (!perfil) redirect("/login");
  return (
    <>
      <BarraSuperior perfil={perfil} />
      <BarraInferior perfil={perfil} />
    </>
  );
}

export default function LayoutDoApp({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto flex w-full max-w-[1376px] flex-1 flex-col px-4 pb-28 sm:px-8 md:pb-12">
      <a
        href="#conteudo"
        className="sr-only rounded-md bg-ink px-4 py-2 text-on-ink focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50"
      >
        Pular para o conteúdo
      </a>
      <Suspense fallback={<div aria-hidden="true" className="h-[76px]" />}>
        <Navegacao />
      </Suspense>
      <main id="conteudo" className="flex flex-1 flex-col">
        {children}
      </main>
      <Rodape />
    </div>
  );
}
