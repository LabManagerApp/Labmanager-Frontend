import type { Metadata } from "next";
import Link from "next/link";

import { Rodape } from "@/components/app/rodape";
import { Marcas } from "@/components/marcas";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Página não encontrada" };

/** Página 404: o endereço não existe. A raiz leva cada perfil de volta ao seu início. */
export default function NaoEncontrada() {
  return (
    <div className="mx-auto flex w-full max-w-[1376px] flex-1 flex-col gap-12 px-4 py-8 sm:px-8">
      <Marcas />
      <main className="mx-auto flex max-w-md flex-1 flex-col items-center justify-center gap-3 pb-16 text-center">
        <p className="text-kpi">404</p>
        <h1 className="text-card-title">Página não encontrada</h1>
        <p className="text-ink-muted">
          O endereço não existe ou mudou de lugar. Volte para o início e siga
          pelo menu.
        </p>
        <Button asChild size="lg" className="mt-2">
          <Link href="/">Voltar ao início</Link>
        </Button>
      </main>
      <Rodape />
    </div>
  );
}
