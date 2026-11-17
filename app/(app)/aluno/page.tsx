import type { Metadata } from "next";

import { EmConstrucao } from "@/components/app/em-construcao";

export const metadata: Metadata = { title: "Disponibilidade dos laboratórios" };

export default function Pagina() {
  return (
    <EmConstrucao
      titulo="Disponibilidade dos laboratórios"
      descricao="Veja quais laboratórios estão livres agora e ao longo da semana."
      fase={4}
    />
  );
}
