import type { Metadata } from "next";

import { EmConstrucao } from "@/components/app/em-construcao";

export const metadata: Metadata = { title: "Relatórios" };

export default function Pagina() {
  return (
    <EmConstrucao
      titulo="Relatórios"
      descricao="Uso dos laboratórios no semestre."
      fase={11}
    />
  );
}
