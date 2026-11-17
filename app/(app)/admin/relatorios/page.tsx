import type { Metadata } from "next";

import { TelaRelatorios } from "@/components/relatorios/tela-relatorios";

export const metadata: Metadata = { title: "Relatórios" };

export default function PaginaDeRelatorios() {
  return <TelaRelatorios />;
}
