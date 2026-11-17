"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { cn } from "cn";

import type { Perfil } from "@/lib/domain/tipos";

import {
  ABAS_DO_ALUNO,
  itemAtivo,
  NAVEGACAO,
  type ItemDeNavegacao,
} from "./navegacao";

/*
 * Barra fixa no rodapé do celular (Mobile.dc.html): pílula escura com
 * ícones; o item ativo abre em branco com o nome. Aparece abaixo de 768px.
 * O aluno navega pelas abas Agora, Labs, Hoje e Avisos.
 */
export function BarraInferior({ perfil }: { perfil: Perfil }) {
  const caminho = usePathname();
  const parametros = useSearchParams();

  const itens: (ItemDeNavegacao & { ativo: boolean })[] =
    perfil === "aluno"
      ? ABAS_DO_ALUNO.map((aba) => ({
          ...aba,
          ativo:
            caminho === "/aluno" &&
            (parametros.get("aba") ?? ABAS_DO_ALUNO[0].aba) === aba.aba,
        }))
      : NAVEGACAO[perfil].map((item) => ({
          ...item,
          ativo: itemAtivo(item, caminho),
        }));

  return (
    <nav
      aria-label="Principal"
      className="fixed inset-x-4 bottom-4 z-40 md:hidden"
    >
      <ul className="mx-auto flex h-16 max-w-md items-center justify-between rounded-full bg-ink px-2 shadow-pop">
        {itens.map((item) => {
          const Icone = item.icone;
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={item.ativo ? "page" : undefined}
                className={cn(
                  "inline-flex h-12 items-center justify-center gap-2 rounded-full text-sm font-medium outline-none focus-visible:ring-3 focus-visible:ring-brand-soft [&_svg]:size-5",
                  item.ativo
                    ? "bg-surface px-[18px] text-ink max-[359px]:w-12 max-[359px]:px-0"
                    : "w-12 text-on-ink hover:bg-on-ink/10",
                )}
              >
                <Icone aria-hidden="true" />
                <span
                  className={item.ativo ? "max-[359px]:sr-only" : "sr-only"}
                >
                  {item.rotulo}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
