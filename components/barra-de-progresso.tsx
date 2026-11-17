import { cn } from "cn";

/** Barra de ocupação ou de andamento (classe lm-bar): trilho surface-muted e preenchimento brand. */
export function BarraDeProgresso({
  percentual,
  rotulo,
  className,
}: {
  /** 0 a 100. */
  percentual: number;
  /** Texto para leitor de tela. */
  rotulo: string;
  className?: string;
}) {
  return (
    <div
      role="progressbar"
      aria-label={rotulo}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percentual}
      className={cn(
        "h-2 overflow-hidden rounded-full bg-surface-muted",
        className,
      )}
    >
      <div
        className="h-full rounded-full bg-brand"
        style={{ width: `${Math.min(100, Math.max(0, percentual))}%` }}
      />
    </div>
  );
}
