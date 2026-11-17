import type { Metadata } from "next";

import { ComPerfil } from "@/components/app/com-perfil";
import { TelaPrancheta } from "@/components/prancheta/tela-prancheta";

export const metadata: Metadata = { title: "Prancheta" };

export default function PaginaDaPrancheta() {
  return (
    <ComPerfil>
      {(perfil) => <TelaPrancheta podeSolicitar={perfil === "professor"} />}
    </ComPerfil>
  );
}
