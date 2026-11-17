import { Suspense } from "react";
import type { Metadata } from "next";

import { AlunoCelular } from "@/components/aluno/aluno-celular";
import { AlunoWeb } from "@/components/aluno/aluno-web";

export const metadata: Metadata = { title: "Disponibilidade dos laboratórios" };

/** Duas versões da mesma tela: a web (768px ou mais) e a do celular. */
export default function PaginaDoAluno() {
  return (
    <>
      <div className="hidden md:block">
        <AlunoWeb />
      </div>
      <div className="md:hidden">
        <Suspense>
          <AlunoCelular />
        </Suspense>
      </div>
    </>
  );
}
