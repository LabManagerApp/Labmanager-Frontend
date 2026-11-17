import type { Metadata } from "next";

import { EmConstrucao } from "@/components/app/em-construcao";

export const metadata: Metadata = { title: "Painel" };

export default function Pagina() {
  return (
    <EmConstrucao
      titulo="Painel"
      descricao="Visão geral dos laboratórios e das solicitações."
      fase={9}
    />
  );
}
