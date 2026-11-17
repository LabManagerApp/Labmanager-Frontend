import { Suspense } from "react";
import type { Metadata } from "next";

import { ComPerfil } from "@/components/app/com-perfil";
import { DetalheDoLaboratorio } from "@/components/laboratorios/detalhe-do-laboratorio";

export const metadata: Metadata = { title: "Laboratório" };

export default function PaginaDoLaboratorio() {
  return (
    <ComPerfil>
      {(perfil) => (
        // useParams precisa de um Suspense próprio com Cache Components.
        <Suspense>
          <DetalheDoLaboratorio podeSolicitar={perfil === "professor"} />
        </Suspense>
      )}
    </ComPerfil>
  );
}
