import { Suspense } from "react";
import type { Metadata } from "next";

import { Detalhe } from "./detalhe";

export const metadata: Metadata = { title: "Laboratório" };

export default function Pagina() {
  return (
    <Suspense>
      <Detalhe />
    </Suspense>
  );
}
