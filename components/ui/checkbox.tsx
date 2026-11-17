"use client";

import * as React from "react";
import { cn } from "cn";
import { Checkbox as CheckboxPrimitive } from "radix-ui";
import { CheckIcon } from "lucide-react";

/*
 * Caixa de seleção (Field.md, classe lm-check): 18px, raio 5px, contorno
 * border-strong; marcada, fica em ink com o visto em on-ink.
 */
function Checkbox({
  className,
  ...props
}: React.ComponentProps<typeof CheckboxPrimitive.Root>) {
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn(
        "relative flex size-[18px] shrink-0 items-center justify-center rounded-[5px] border-[1.5px] border-border-strong bg-surface text-on-ink transition-colors outline-none",
        "after:absolute after:-inset-2 after:content-['']",
        "focus-visible:border-brand focus-visible:ring-3 focus-visible:ring-brand-soft",
        "data-[state=checked]:border-ink data-[state=checked]:bg-ink",
        "disabled:cursor-not-allowed disabled:border-border disabled:bg-surface-muted",
        "aria-invalid:border-danger",
        className,
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator className="grid place-content-center text-current">
        <CheckIcon aria-hidden="true" className="size-3 stroke-[3]" />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );
}

export { Checkbox };
