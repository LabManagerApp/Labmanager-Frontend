import Link from "next/link";
import { cn } from "cn";
import { MapPin, Projector, Users } from "lucide-react";

import { Chip, StatusBadge } from "@/components/status-badge";

/*
 * Card de laboratório (guia LabCard.md, classes lm-lab). Usado na listagem
 * e na Prancheta. Com `href`, o card inteiro abre o detalhe do laboratório;
 * os botões em `actions` continuam clicáveis por cima.
 */
export type LabAvailability = {
  state: "livre" | "ocupado" | "manutencao";
  /** "Livre até 20h35", "Estrutura de Dados · Prof. Paulo Nogueira · até 20h25"… */
  detail: string;
};

/** O link ou botão do título cobre o card inteiro, para o card todo ser clicável. */
const OVERLAY =
  "outline-none after:absolute after:inset-0 after:rounded-lg after:content-[''] focus-visible:after:ring-3 focus-visible:after:ring-brand-soft";

const DETAIL_COLOR: Record<LabAvailability["state"], string> = {
  livre: "text-success",
  ocupado: "text-ink-muted",
  manutencao: "text-warning",
};

export function LabCard({
  name,
  capacity,
  location,
  hasProjector,
  software,
  availability,
  href,
  onSelect,
  selected = false,
  actions,
  headingLevel: Heading = "h3",
  className,
}: {
  name: string;
  capacity: number;
  location: string;
  hasProjector: boolean;
  software: string[];
  availability: LabAvailability;
  href?: string;
  /** Em vez de abrir uma página, o card inteiro escolhe o laboratório. */
  onSelect?: () => void;
  /** Contorno brand: o laboratório escolhido no formulário de solicitação. */
  selected?: boolean;
  actions?: React.ReactNode;
  headingLevel?: "h2" | "h3" | "h4";
  className?: string;
}) {
  return (
    <article
      data-selected={selected || undefined}
      className={cn(
        "relative flex min-w-0 flex-col gap-3 rounded-lg border-[1.5px] border-transparent bg-surface p-4 text-ink shadow-card",
        selected && "border-brand",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <Heading className="text-subtitle">
          {href ? (
            <Link href={href} className={OVERLAY}>
              {name}
            </Link>
          ) : onSelect ? (
            <button
              type="button"
              aria-pressed={selected}
              onClick={onSelect}
              className={cn(OVERLAY, "text-left")}
            >
              {name}
            </button>
          ) : (
            name
          )}
        </Heading>
        <StatusBadge status={availability.state} />
      </div>

      <ul className="flex flex-wrap gap-x-3 gap-y-1 text-body-sm text-ink-muted [&_svg]:size-3.5">
        <li className="inline-flex items-center gap-1">
          <Users aria-hidden="true" />
          {capacity} lugares
        </li>
        <li className="inline-flex items-center gap-1">
          <MapPin aria-hidden="true" />
          {location}
        </li>
        {hasProjector ? (
          <li className="inline-flex items-center gap-1">
            <Projector aria-hidden="true" />
            Projetor
          </li>
        ) : null}
      </ul>

      {software.length > 0 ? (
        <ul aria-label="Softwares" className="flex flex-wrap gap-1.5">
          {software.map((item) => (
            <li key={item}>
              <Chip>{item}</Chip>
            </li>
          ))}
        </ul>
      ) : null}

      <p className={cn("text-body-sm", DETAIL_COLOR[availability.state])}>
        {availability.detail}
      </p>

      {actions ? (
        <div className="relative z-10 mt-auto flex gap-2 *:flex-1">
          {actions}
        </div>
      ) : null}
    </article>
  );
}
