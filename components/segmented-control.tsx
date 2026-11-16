"use client";

import * as React from "react";
import { cn } from "cn";
import { ToggleGroup } from "radix-ui";

/*
 * Controle segmentado (guia Tabs.md, classes lm-seg). Troca o modo de uma
 * visão inteira: Semana / Mês / Dia, ou Avulsa / Grade. No máximo quatro
 * opções; se passar disso, use um select. Sempre há uma opção marcada.
 */
export type SegmentedOption<T extends string> = { value: T; label: string };

export function SegmentedControl<T extends string>({
  options,
  value,
  defaultValue,
  onValueChange,
  "aria-label": ariaLabel,
  className,
}: {
  options: SegmentedOption<T>[];
  value?: T;
  defaultValue?: T;
  onValueChange?: (value: T) => void;
  "aria-label": string;
  className?: string;
}) {
  const [internal, setInternal] = React.useState<T | undefined>(
    defaultValue ?? options[0]?.value,
  );
  const current = value ?? internal;

  return (
    <ToggleGroup.Root
      type="single"
      value={current}
      onValueChange={(next) => {
        // O Radix desmarca ao clicar na opção ativa; aqui sempre fica uma.
        if (!next) return;
        if (value === undefined) setInternal(next as T);
        onValueChange?.(next as T);
      }}
      aria-label={ariaLabel}
      className={cn(
        "inline-flex w-fit max-w-full flex-none flex-wrap gap-0.5 rounded-md bg-surface-muted p-1",
        className,
      )}
    >
      {options.map((option) => (
        <ToggleGroup.Item
          key={option.value}
          value={option.value}
          className={cn(
            "rounded-sm px-3.5 py-1.5 text-[13px] leading-5 font-medium whitespace-nowrap text-ink-muted transition-colors outline-none hover:text-ink",
            "focus-visible:ring-3 focus-visible:ring-brand-soft",
            "data-[state=on]:bg-surface data-[state=on]:text-ink data-[state=on]:shadow-card",
          )}
        >
          {option.label}
        </ToggleGroup.Item>
      ))}
    </ToggleGroup.Root>
  );
}
