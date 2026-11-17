import type { Metadata } from "next";

import { TelaSolicitacoes } from "@/components/solicitacoes/tela-solicitacoes";

export const metadata: Metadata = { title: "Solicitações" };

export default function PaginaDeSolicitacoes() {
  return <TelaSolicitacoes />;
}
