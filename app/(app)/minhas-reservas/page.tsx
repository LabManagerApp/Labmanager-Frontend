import type { Metadata } from "next";

import { TelaMinhasReservas } from "@/components/minhas-reservas/tela-minhas-reservas";

export const metadata: Metadata = { title: "Minhas reservas" };

export default function PaginaDeMinhasReservas() {
  return <TelaMinhasReservas />;
}
