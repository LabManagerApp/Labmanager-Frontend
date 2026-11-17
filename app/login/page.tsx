import type { Metadata } from "next";

import { TelaDeLogin } from "@/components/app/tela-de-login";

export const metadata: Metadata = { title: "Entrar" };

export default function PaginaDeLogin() {
  return <TelaDeLogin />;
}
