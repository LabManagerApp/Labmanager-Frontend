import type { Metadata } from "next";

import { EmConstrucao } from "@/components/app/em-construcao";

export const metadata: Metadata = { title: "Nova reserva" };

export default function Pagina() {
  return (
    <EmConstrucao
      titulo="Nova reserva"
      descricao="Solicite um laboratório para uma data ou para toda a semana."
      fase={7}
    />
  );
}
