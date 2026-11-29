import type { Metadata } from "next";

import { TelaSolicitacoes } from "@/components/solicitacoes/tela-solicitacoes";
import { ComPerfil } from "@/components/app/com-perfil";

export const metadata: Metadata = { title: "Solicitações" };

export default function PaginaDeSolicitacoes() {
  return (
    <ComPerfil>
      {(perfil) => (
        <TelaSolicitacoes
          gestor={perfil === "coordenador" ? "coordenador" : "admin"}
        />
      )}
    </ComPerfil>
  );
}
