import type { Metadata } from "next";

import { TelaPainel } from "@/components/painel/tela-painel";
import { ComPerfil } from "@/components/app/com-perfil";

export const metadata: Metadata = { title: "Painel" };

export default function PaginaDoPainel() {
  return (
    <ComPerfil>
      {(perfil) => (
        <TelaPainel
          gestor={perfil === "coordenador" ? "coordenador" : "admin"}
        />
      )}
    </ComPerfil>
  );
}
