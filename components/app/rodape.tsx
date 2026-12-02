import { cn } from "cn";

import { Logo } from "@/components/logo";
import { Unisantos } from "@/components/marcas";

/** Fim das telas: LabManager em uma ponta e UniSantos na outra. */
export function Rodape({ className }: { className?: string }) {
  return (
    <footer
      className={cn(
        "mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-6",
        className,
      )}
    >
      <Logo />
      <Unisantos />
    </footer>
  );
}
