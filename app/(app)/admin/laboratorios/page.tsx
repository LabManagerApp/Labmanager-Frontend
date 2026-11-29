import type { Metadata } from "next";

import { TelaGestaoLaboratorios } from "@/components/gestao/tela-gestao-laboratorios";

export const metadata: Metadata = { title: "Gestão de laboratórios" };

export default function PaginaDeGestaoDeLaboratorios() {
  return <TelaGestaoLaboratorios />;
}
