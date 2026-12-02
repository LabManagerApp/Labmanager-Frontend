import * as React from "react";
import { cn } from "cn";

/*
 * Linha de solicitação (guia RequestItem.md): avatar com as iniciais do
 * professor, disciplina e alunos na primeira linha, professor, tipo e data na
 * segunda. À direita, o par Aprovar / Negar ou um selo de status.
 */
export function ItemDeSolicitacao({
  iniciais,
  titulo,
  detalhe,
  aviso,
  children,
  className,
}: {
  iniciais: string;
  titulo: string;
  detalhe: string;
  /** Ressalva a conferir antes de decidir. */
  aviso?: string;
  /** Ações ou selo, à direita. */
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-border py-3 first:border-t-0",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="inline-flex size-9 flex-none items-center justify-center rounded-full bg-brand-soft text-[13px] leading-none font-medium text-brand-strong"
      >
        {iniciais}
      </span>
      <div className="min-w-0 flex-[1_1_200px]">
        <p className="truncate text-sm font-medium">{titulo}</p>
        <p className="truncate text-xs text-ink-muted">{detalhe}</p>
        {aviso ? (
          <p className="text-xs font-medium text-warning">{aviso}</p>
        ) : null}
      </div>
      {children ? (
        <div className="flex flex-none items-center gap-2">{children}</div>
      ) : null}
    </div>
  );
}
