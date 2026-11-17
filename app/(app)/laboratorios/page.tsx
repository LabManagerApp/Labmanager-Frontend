import type { Metadata } from "next";

import { EmConstrucao } from "@/components/app/em-construcao";

export const metadata: Metadata = { title: "Laboratórios" };

export default function Pagina() {
  return (
    <EmConstrucao
      titulo="Laboratórios"
      descricao="Os 8 laboratórios de informática, com filtros por capacidade, projetor e software."
      fase={5}
    />
  );
}
