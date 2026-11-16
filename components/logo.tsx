import { cn } from "cn";

/*
 * Marcador de posição até o logo final ficar pronto (README do design
 * system): o nome em Outfit 500 ao lado de um quadrado ink com radius-sm.
 */
export function Logo({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2.5 text-xl leading-6 font-medium text-ink",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="inline-flex size-8 items-center justify-center rounded-sm bg-ink"
      >
        <span className="size-3.5 rounded-[3px] bg-surface" />
      </span>
      LabManager
    </span>
  );
}
