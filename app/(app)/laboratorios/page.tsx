import type { Metadata } from "next";

import { ComPerfil } from "@/components/app/com-perfil";
import { TelaLaboratorios } from "@/components/laboratorios/tela-laboratorios";

export const metadata: Metadata = { title: "Laboratórios" };

export default function PaginaDeLaboratorios() {
  return (
    <ComPerfil>
      {(perfil) => <TelaLaboratorios podeSolicitar={perfil === "professor"} />}
    </ComPerfil>
  );
}
