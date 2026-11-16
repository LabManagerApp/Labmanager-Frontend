import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";
import {
  CircleCheck,
  Info,
  TriangleAlert,
  type LucideIcon,
} from "lucide-react";

/*
 * Alerta em destaque dentro da página (guia Alert.md, classes lm-alert).
 * Título curto dizendo o que aconteceu e uma frase com o que fazer.
 * - info: informação neutra.
 * - danger: conflito de horário, erro.
 * - warning: bloqueio por regra, como o prazo de 24 horas.
 * - success: confirmação.
 */
const alertVariants = cva(
  "group/alert flex w-full items-start gap-3 rounded-md px-4 py-3 text-left text-sm text-ink [&>svg]:mt-px [&>svg]:size-5 [&>svg]:shrink-0",
  {
    variants: {
      variant: {
        info: "bg-brand-softer [&>svg]:text-brand",
        danger: "bg-danger-soft [&>svg]:text-danger",
        warning: "bg-warning-soft [&>svg]:text-warning",
        success: "bg-success-soft [&>svg]:text-success",
      },
    },
    defaultVariants: {
      variant: "info",
    },
  },
);

type AlertVariant = NonNullable<VariantProps<typeof alertVariants>["variant"]>;

const ICONS: Record<AlertVariant, LucideIcon> = {
  info: Info,
  danger: TriangleAlert,
  warning: TriangleAlert,
  success: CircleCheck,
};

function Alert({
  className,
  variant = "info",
  icon,
  role,
  children,
  ...props
}: React.ComponentProps<"div"> &
  VariantProps<typeof alertVariants> & {
    /** Troca o ícone padrão da variação. Use `null` para esconder. */
    icon?: LucideIcon | null;
  }) {
  const v = variant ?? "info";
  const Icon = icon === undefined ? ICONS[v] : icon;
  // Conflito e bloqueio interrompem a tarefa; informação e sucesso, não.
  const defaultRole = v === "danger" || v === "warning" ? "alert" : "status";

  return (
    <div
      data-slot="alert"
      data-variant={v}
      role={role ?? defaultRole}
      className={cn(alertVariants({ variant: v }), className)}
      {...props}
    >
      {Icon ? <Icon aria-hidden="true" /> : null}
      <div className="flex min-w-0 flex-col">{children}</div>
    </div>
  );
}

function AlertTitle({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="alert-title"
      className={cn(
        "font-medium",
        "group-data-[variant=info]/alert:text-brand",
        "group-data-[variant=danger]/alert:text-danger",
        "group-data-[variant=warning]/alert:text-warning",
        "group-data-[variant=success]/alert:text-success",
        className,
      )}
      {...props}
    />
  );
}

function AlertDescription({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-description"
      className={cn(
        "text-ink [&_a]:text-brand [&_a]:underline [&_a]:underline-offset-3",
        className,
      )}
      {...props}
    />
  );
}

export { Alert, AlertTitle, AlertDescription, alertVariants };
