"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "cn";

/*
 * Abas da área de Gestão do administrador: cada aba é uma página. Ficam no
 * topo das três telas para trocar entre laboratórios, calendário e usuários.
 */
const ABAS = [
  { href: "/admin/gestao/laboratorios", rotulo: "Laboratórios" },
  { href: "/admin/gestao/calendario", rotulo: "Calendário do semestre" },
  { href: "/admin/gestao/usuarios", rotulo: "Usuários" },
];

export function AbasDaGestao() {
  const caminho = usePathname();
  return (
    <nav aria-label="Gestão">
      <ul className="inline-flex max-w-full flex-wrap gap-0.5 rounded-md bg-surface-muted p-1">
        {ABAS.map((aba) => {
          const ativa = caminho === aba.href;
          return (
            <li key={aba.href}>
              <Link
                href={aba.href}
                aria-current={ativa ? "page" : undefined}
                className={cn(
                  "inline-flex h-9 items-center rounded-sm px-3 text-sm font-medium outline-none focus-visible:ring-3 focus-visible:ring-brand-soft",
                  ativa
                    ? "bg-surface text-ink shadow-card"
                    : "text-ink-muted hover:text-ink",
                )}
              >
                {aba.rotulo}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
