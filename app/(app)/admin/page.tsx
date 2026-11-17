import type { Metadata } from "next";

import { TelaPainel } from "@/components/painel/tela-painel";

export const metadata: Metadata = { title: "Painel" };

export default function PaginaDoPainel() {
  return <TelaPainel />;
}
