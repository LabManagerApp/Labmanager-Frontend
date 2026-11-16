import { cn } from "cn";

/*
 * Legenda do calendário e da grade semanal (lm-legend). O calendário e a
 * grade sempre vêm com legenda, para as cores terem nome.
 */
export type LegendSwatch =
  | "today"
  | "has"
  | "off"
  | "conflict"
  | "selected"
  | "grade"
  | "avulsa"
  | "pending"
  | "free"
  | "maintenance";

const SWATCHES: Record<LegendSwatch, string> = {
  today: "bg-ink",
  has: "bg-brand-soft",
  off: "bg-surface-muted ring-1 ring-border ring-inset",
  conflict: "bg-danger-soft ring-[1.5px] ring-danger ring-inset",
  selected: "bg-brand",
  grade: "bg-brand-soft",
  avulsa: "bg-surface-muted ring-[1.5px] ring-ink ring-inset",
  pending: "bg-warning-soft",
  free: "bg-success-soft",
  maintenance: "bg-warning-soft",
};

export type LegendItem = { swatch: LegendSwatch; label: string };

export function Legend({
  items,
  className,
}: {
  items: LegendItem[];
  className?: string;
}) {
  return (
    <ul
      className={cn(
        "flex flex-wrap gap-x-4 gap-y-2 text-xs text-ink-muted",
        className,
      )}
    >
      {items.map((item) => (
        <li key={item.label} className="inline-flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className={cn("size-2.5 rounded-[3px]", SWATCHES[item.swatch])}
          />
          {item.label}
        </li>
      ))}
    </ul>
  );
}
