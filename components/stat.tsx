import { cn } from "cn";

/*
 * Indicadores numéricos (guia Stat.md). No máximo quatro KPIs por tela.
 * Kpi é o número grande do topo do painel; StatTile é a versão compacta,
 * em grupos de dois ou quatro dentro de um card.
 */
export function Kpi({
  value,
  unit,
  label,
  detail,
  className,
}: {
  value: React.ReactNode;
  /** Unidade em tamanho menor, como "%" ou " de 8". */
  unit?: string;
  label: string;
  /** Linha de comparação, como "5 pontos acima da anterior". */
  detail?: string;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <span className="text-kpi">
        {value}
        {unit ? (
          <small className="text-xl font-normal text-ink-muted">{unit}</small>
        ) : null}
      </span>
      <span className="text-body-sm text-ink-muted">{label}</span>
      {detail ? <span className="text-label text-ink">{detail}</span> : null}
    </div>
  );
}

export function StatTile({
  label,
  value,
  complement,
  className,
}: {
  label: string;
  value: React.ReactNode;
  /** Linha pequena depois do valor, como "até 20h35" ou "lugares". */
  complement?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-3 rounded-md bg-surface-muted px-4 py-3",
        className,
      )}
    >
      <span className="text-body-sm text-ink-muted">{label}</span>
      <span className="text-[28px] leading-8">{value}</span>
      {complement ? (
        <span className="-mt-2 text-body-sm text-ink-muted">{complement}</span>
      ) : null}
    </div>
  );
}
