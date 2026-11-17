import { cn } from "cn";
import { Check } from "lucide-react";

/*
 * Etapas de um formulário (classe lm-steps): círculos numerados ligados por
 * um traço. A etapa atual e as concluídas ficam em ink; as concluídas
 * mostram um visto no lugar do número.
 */
export function Passos({
  etapas,
  atual,
  className,
}: {
  etapas: string[];
  /** Índice da etapa atual, começando em 0. */
  atual: number;
  className?: string;
}) {
  return (
    <ol
      aria-label="Etapas"
      className={cn(
        "flex flex-wrap items-center gap-x-3 gap-y-2 text-[13px] leading-[18px] font-medium",
        className,
      )}
    >
      {etapas.map((nome, i) => {
        const concluida = i < atual;
        const ativa = i === atual;
        return (
          <li
            key={nome}
            aria-current={ativa ? "step" : undefined}
            className={cn(
              "flex items-center gap-2",
              ativa || concluida ? "text-ink" : "text-ink-muted",
            )}
          >
            <span
              aria-hidden="true"
              className={cn(
                "inline-flex size-6 items-center justify-center rounded-full text-xs",
                ativa || concluida
                  ? "bg-ink text-on-ink"
                  : "bg-surface-muted text-ink-muted",
              )}
            >
              {concluida ? <Check className="size-3.5 stroke-[3]" /> : i + 1}
            </span>
            {nome}
            {concluida ? <span className="sr-only"> (concluída)</span> : null}
            {i < etapas.length - 1 ? (
              <span
                aria-hidden="true"
                className="ml-1 h-px w-8 bg-border-strong"
              />
            ) : null}
          </li>
        );
      })}
    </ol>
  );
}
