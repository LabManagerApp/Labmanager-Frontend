import { redirect } from "next/navigation";

/** O proxy.ts já manda a raiz para o início do perfil; isto é só garantia. */
export default function Inicio() {
  redirect("/login");
}
