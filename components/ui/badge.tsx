import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";
import { Slot } from "radix-ui";

/*
 * Etiqueta base (guia Badge.md, classes lm-badge e lm-chip).
 * Para status de reserva e de laboratório use StatusBadge, que acrescenta
 * o ponto e o texto padronizado. `chip` é a etiqueta neutra de softwares.
 */
const badgeVariants = cva(
  "inline-flex h-6 w-fit shrink-0 items-center gap-1.5 rounded-sm px-2.5 text-label whitespace-nowrap [&>svg]:pointer-events-none [&>svg]:size-3.5",
  {
    variants: {
      variant: {
        neutral: "bg-surface-muted text-ink-muted",
        pending: "bg-warning-soft text-warning",
        approved: "bg-success-soft text-success",
        denied: "bg-danger-soft text-danger",
        grade: "bg-brand-soft text-brand-strong",
        outline: "bg-surface text-ink ring-1 ring-border-strong ring-inset",
        info: "bg-brand-softer text-brand-strong",
        chip: "bg-surface-muted px-2 font-normal text-ink-muted",
      },
    },
    defaultVariants: {
      variant: "neutral",
    },
  },
);

function Badge({
  className,
  variant = "neutral",
  asChild = false,
  ...props
}: React.ComponentProps<"span"> &
  VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "span";

  return (
    <Comp
      data-slot="badge"
      data-variant={variant}
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  );
}

export { Badge, badgeVariants };
