import { cn } from "cn";

import { Badge } from "@/components/ui/badge";

/*
 * Badge de status (README do design system, tabela "Status de reserva").
 * Sempre texto mais um ponto, para o status não depender só da cor.
 */
const STATUS = {
  pendente: { variant: "pending", label: "Pendente" },
  aprovada: { variant: "approved", label: "Aprovada" },
  negada: { variant: "denied", label: "Negada" },
  cancelada: { variant: "neutral", label: "Cancelada" },
  livre: { variant: "approved", label: "Livre" },
  ocupado: { variant: "neutral", label: "Ocupado" },
  conflito: { variant: "denied", label: "Conflito" },
  manutencao: { variant: "pending", label: "Manutenção" },
  grade: { variant: "grade", label: "Grade" },
  avulsa: { variant: "outline", label: "Avulsa" },
} as const;

export type Status = keyof typeof STATUS;

export const STATUSES = Object.keys(STATUS) as Status[];

export function StatusBadge({
  status,
  children,
  className,
}: {
  status: Status;
  /** Troca o texto padrão, por exemplo "Livre até 20h35". */
  children?: React.ReactNode;
  className?: string;
}) {
  const { variant, label } = STATUS[status];
  return (
    <Badge variant={variant} className={className}>
      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
      {children ?? label}
    </Badge>
  );
}

/** Etiqueta neutra para softwares e recursos do laboratório. */
export function Chip({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <Badge variant="chip" className={cn(className)}>
      {children}
    </Badge>
  );
}
