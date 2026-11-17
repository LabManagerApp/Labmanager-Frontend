import type { Metadata } from "next";

import { EmConstrucao } from "@/components/app/em-construcao";

export const metadata: Metadata = { title: "Prancheta" };

export default function Pagina() {
  return (
    <EmConstrucao
      titulo="Prancheta"
      descricao="Laboratórios livres por data e horário."
      fase={6}
    />
  );
}
