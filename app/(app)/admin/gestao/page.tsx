import { redirect } from "next/navigation";

/** A área de Gestão abre na aba de laboratórios. */
export default function PaginaDaGestao() {
  redirect("/admin/gestao/laboratorios");
}
