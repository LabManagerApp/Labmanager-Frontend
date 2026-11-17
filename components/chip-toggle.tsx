import * as React from "react";
import { cn } from "cn";

/*
 * Etiqueta que liga e desliga (softwares, dias da semana). Ligada, fica em
 * ink; desligada, em surface-muted. O estado vai em aria-pressed, então não
 * depende só da cor.
 */
export function ChipToggle({
  ativo,
  className,
  ...props
}: Omit<React.ComponentProps<"button">, "aria-pressed"> & { ativo: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={ativo}
      className={cn(
        "inline-flex h-8 items-center rounded-sm px-3 text-xs whitespace-nowrap outline-none focus-visible:ring-3 focus-visible:ring-brand-soft",
        ativo
          ? "bg-ink font-medium text-on-ink"
          : "bg-surface-muted text-ink-muted hover:text-ink",
        className,
      )}
      {...props}
    />
  );
}
