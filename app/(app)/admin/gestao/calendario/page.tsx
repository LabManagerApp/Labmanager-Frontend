import type { Metadata } from "next";

import { TelaCalendario } from "@/components/gestao/tela-calendario";

export const metadata: Metadata = { title: "Calendário do semestre" };

export default function PaginaDoCalendario() {
  return <TelaCalendario />;
}
