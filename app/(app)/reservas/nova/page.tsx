import { Suspense } from "react";
import type { Metadata } from "next";

import { TelaNovaReserva } from "@/components/reservas/tela-nova-reserva";

export const metadata: Metadata = { title: "Nova reserva" };

export default function PaginaDeNovaReserva() {
  return (
    <Suspense>
      <TelaNovaReserva />
    </Suspense>
  );
}
