import * as React from "react";
import { cn } from "cn";

/* Campo de várias linhas (Field.md, lm-input--area), usado na justificativa de negação. */
function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "min-h-[88px] w-full resize-y rounded-md border border-border-strong bg-surface px-3 py-2.5 text-body text-ink transition-colors outline-none placeholder:text-ink-subtle focus-visible:border-brand focus-visible:ring-3 focus-visible:ring-brand-soft disabled:cursor-not-allowed disabled:bg-surface-muted disabled:text-ink-subtle aria-invalid:border-danger",
        className,
      )}
      {...props}
    />
  );
}

export { Textarea };
