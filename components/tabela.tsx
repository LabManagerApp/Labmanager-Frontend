import * as React from "react";
import { cn } from "cn";

/*
 * Tabela (guia Table.md): cabeçalho em `label`, linhas com divisor `border`,
 * dentro de um Card. A primeira coluna leva o dado principal e a última, uma
 * única ação pequena. Abaixo de 768px cada linha vira um card empilhado e o
 * rótulo da coluna passa a aparecer dentro de cada célula.
 */
export function Tabela({ className, ...props }: React.ComponentProps<"table">) {
  return (
    <table
      className={cn(
        "w-full text-sm max-md:block md:border-collapse",
        className,
      )}
      {...props}
    />
  );
}

export function TabelaCabecalho({
  className,
  ...props
}: React.ComponentProps<"thead">) {
  return <thead className={cn("max-md:sr-only", className)} {...props} />;
}

export function TabelaCorpo({
  className,
  ...props
}: React.ComponentProps<"tbody">) {
  return (
    <tbody
      className={cn("max-md:flex max-md:flex-col max-md:gap-3", className)}
      {...props}
    />
  );
}

export function TabelaLinha({
  className,
  ...props
}: React.ComponentProps<"tr">) {
  return (
    <tr
      className={cn(
        "md:border-b md:border-border md:last:border-b-0",
        "max-md:flex max-md:flex-col max-md:gap-1 max-md:rounded-md max-md:border max-md:border-border max-md:p-4",
        className,
      )}
      {...props}
    />
  );
}

export function TabelaTitulo({
  className,
  ...props
}: React.ComponentProps<"th">) {
  return (
    <th
      scope="col"
      className={cn(
        "border-b border-border px-3 pb-3 text-left text-label whitespace-nowrap text-ink-muted",
        className,
      )}
      {...props}
    />
  );
}

export function TabelaCelula({
  rotulo,
  className,
  children,
  ...props
}: React.ComponentProps<"td"> & {
  /** Nome da coluna, mostrado dentro da célula só no celular. */
  rotulo?: string;
}) {
  return (
    <td
      className={cn(
        "md:px-3 md:py-3.5 md:align-middle",
        "max-md:flex max-md:items-baseline max-md:justify-between max-md:gap-4",
        className,
      )}
      {...props}
    >
      {rotulo ? (
        <span className="text-xs text-ink-muted md:hidden">{rotulo}</span>
      ) : null}
      <span className={cn(rotulo && "max-md:text-right")}>{children}</span>
    </td>
  );
}

/** Dado principal de uma célula, com uma segunda linha em `small`. */
export function Principal({
  titulo,
  detalhe,
  className,
}: {
  titulo: React.ReactNode;
  detalhe?: React.ReactNode;
  className?: string;
}) {
  return (
    <span className={cn("flex flex-col items-start", className)}>
      <span className="font-medium">{titulo}</span>
      {detalhe ? (
        <span className="text-xs text-ink-muted">{detalhe}</span>
      ) : null}
    </span>
  );
}
