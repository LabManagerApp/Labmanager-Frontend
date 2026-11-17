import * as React from "react";
import { cn } from "cn";
import type { LucideIcon } from "lucide-react";

import { Input } from "@/components/ui/input";

/*
 * Campo de formulário (guia Field.md): rótulo `label` em cima, o controle e,
 * se preciso, a dica ou o erro embaixo. A validação aparece no próprio campo,
 * nunca num alerta separado.
 */
export function Campo({
  rotulo,
  htmlFor,
  dica,
  erro,
  children,
  className,
}: {
  rotulo: string;
  htmlFor?: string;
  dica?: React.ReactNode;
  erro?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex min-w-0 flex-col gap-1.5", className)}>
      <label htmlFor={htmlFor} className="text-label text-ink-muted">
        {rotulo}
      </label>
      {children}
      {erro ? (
        <p role="alert" className="text-xs text-danger">
          {erro}
        </p>
      ) : dica ? (
        <p className="text-xs text-ink-muted">{dica}</p>
      ) : null}
    </div>
  );
}

/** Rótulo de um grupo de botões (segmentado, caixas) que não é um único controle. */
export function RotuloDeGrupo({
  id,
  children,
}: {
  id?: string;
  children: React.ReactNode;
}) {
  return (
    <span id={id} className="text-label text-ink-muted">
      {children}
    </span>
  );
}

/** Campo de texto com ícone à esquerda (busca, e-mail, senha). */
export function InputComIcone({
  icone: Icone,
  className,
  ...props
}: React.ComponentProps<typeof Input> & { icone: LucideIcon }) {
  return (
    <div className="relative">
      <Icone
        aria-hidden="true"
        className="pointer-events-none absolute top-[13px] left-3 size-[18px] text-ink-muted"
      />
      <Input className={cn("pl-10", className)} {...props} />
    </div>
  );
}
