import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";
import { Slot } from "radix-ui";

/*
 * Botão do LabManager (guia Button.md, classes lm-btn).
 * - default (ink): ação principal de um card ou modal.
 * - brand: a ação de destaque da tela, uma por tela.
 * - outline: ação secundária ao lado de um primário.
 * - danger: ação destrutiva que pede confirmação.
 * - subtle: botão de ícone no canto de um card (lm-iconbtn).
 */
const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center gap-2 rounded-md border border-transparent text-sm font-medium whitespace-nowrap transition-colors outline-none select-none focus-visible:ring-3 focus-visible:ring-brand-soft focus-visible:border-brand disabled:cursor-not-allowed disabled:border-transparent disabled:bg-surface-muted disabled:text-ink-subtle aria-invalid:border-danger [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-[18px]",
  {
    variants: {
      variant: {
        default: "bg-ink text-on-ink hover:bg-ink/85",
        brand: "bg-brand text-on-ink hover:bg-brand-strong",
        outline:
          "border-border-strong bg-surface text-ink hover:bg-surface-muted aria-expanded:bg-surface-muted",
        ghost:
          "bg-transparent text-ink hover:bg-surface-muted aria-expanded:bg-surface-muted",
        danger: "border-danger bg-surface text-danger hover:bg-danger-soft",
        subtle:
          "border-border bg-surface text-ink hover:bg-surface-muted [&_svg:not([class*='size-'])]:size-4",
        link: "h-auto! px-0! text-brand underline-offset-4 hover:text-brand-strong hover:underline",
      },
      size: {
        default: "h-10 px-4",
        sm: "h-8 rounded-sm px-3 text-[13px]",
        lg: "h-12 px-6 text-[15px]",
        icon: "size-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
  }) {
  const Comp = asChild ? Slot.Root : "button";

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
