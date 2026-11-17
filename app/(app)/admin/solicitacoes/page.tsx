import type { Metadata } from "next";

import { EmConstrucao } from "@/components/app/em-construcao";

export const metadata: Metadata = { title: "Solicitações" };

export default function Pagina() {
  return (
    <EmConstrucao
      titulo="Solicitações"
      descricao="Fila de pedidos para aprovar ou negar."
      fase={10}
    />
  );
}
