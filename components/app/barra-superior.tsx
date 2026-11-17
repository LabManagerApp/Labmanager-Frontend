"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "cn";

import { Logo } from "@/components/logo";
import { INICIO_DO_PERFIL } from "@/lib/domain/acesso";
import type { Perfil } from "@/lib/domain/tipos";

import { MenuDoUsuario } from "./menu-do-usuario";
import { itemAtivo, NAVEGACAO } from "./navegacao";
import { Notificacoes } from "./notificacoes";

/*
 * Navegação superior (TopNav.md): logo à esquerda, itens em pílula no
 * centro e, à direita, notificações e menu do usuário. Abaixo de 768px os
 * itens saem daqui e vão para a barra inferior.
 */
export function BarraSuperior({ perfil }: { perfil: Perfil }) {
  const caminho = usePathname();

  return (
    <header className="flex items-center gap-x-3 gap-y-4 py-4 md:flex-wrap md:gap-x-6">
      <Link
        href={INICIO_DO_PERFIL[perfil]}
        className="rounded-sm outline-none focus-visible:ring-3 focus-visible:ring-brand-soft"
      >
        <Logo />
      </Link>

      <nav aria-label="Principal" className="hidden flex-1 md:block">
        <ul className="flex flex-wrap gap-1">
          {NAVEGACAO[perfil].map((item) => {
            const ativo = itemAtivo(item, caminho);
            const Icone = item.icone;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={ativo ? "page" : undefined}
                  className={cn(
                    "inline-flex h-11 items-center gap-2 rounded-full px-4 text-sm whitespace-nowrap transition-colors outline-none focus-visible:ring-3 focus-visible:ring-brand-soft",
                    ativo
                      ? "bg-ink font-medium text-on-ink"
                      : "text-ink-muted hover:bg-surface hover:text-ink",
                  )}
                >
                  {ativo ? (
                    <Icone aria-hidden="true" className="size-4" />
                  ) : null}
                  {item.rotulo}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="ml-auto flex items-center gap-2">
        <Notificacoes perfil={perfil} />
        <MenuDoUsuario perfil={perfil} />
      </div>
    </header>
  );
}
