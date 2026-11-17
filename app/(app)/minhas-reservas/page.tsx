import type { Metadata } from "next";

import { EmConstrucao } from "@/components/app/em-construcao";

export const metadata: Metadata = { title: "Minhas reservas" };

export default function Pagina() {
  return (
    <EmConstrucao
      titulo="Minhas reservas"
      descricao="Suas solicitações e reservas, com cancelamento."
      fase={8}
    />
  );
}
