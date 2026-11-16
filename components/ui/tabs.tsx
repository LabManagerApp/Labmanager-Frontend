"use client";

import * as React from "react";
import { cn } from "cn";
import { Tabs as TabsPrimitive } from "radix-ui";

/*
 * Abas sublinhadas (guia Tabs.md, classes lm-tabs). Filtram o conteúdo de
 * um card: "Todos os labs / Meu curso / Só minhas". No máximo quatro opções.
 * Para trocar o modo de uma visão inteira use SegmentedControl.
 */
function Tabs({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Root>) {
  return (
    <TabsPrimitive.Root
      data-slot="tabs"
      className={cn("flex flex-col gap-4", className)}
      {...props}
    />
  );
}

function TabsList({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.List>) {
  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      className={cn("flex flex-wrap gap-x-5 gap-y-1", className)}
      {...props}
    />
  );
}

function TabsTrigger({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Trigger>) {
  return (
    <TabsPrimitive.Trigger
      data-slot="tabs-trigger"
      className={cn(
        "inline-flex items-center gap-1.5 border-b-[1.5px] border-transparent py-3 text-sm whitespace-nowrap text-ink-muted transition-colors outline-none hover:text-ink",
        "focus-visible:rounded-sm focus-visible:ring-3 focus-visible:ring-brand-soft",
        "data-[state=active]:border-ink data-[state=active]:font-medium data-[state=active]:text-ink",
        "disabled:cursor-not-allowed disabled:text-ink-subtle [&_svg]:size-4 [&_svg]:shrink-0",
        className,
      )}
      {...props}
    />
  );
}

function TabsContent({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Content>) {
  return (
    <TabsPrimitive.Content
      data-slot="tabs-content"
      className={cn(
        "outline-none focus-visible:ring-3 focus-visible:ring-brand-soft",
        className,
      )}
      {...props}
    />
  );
}

export { Tabs, TabsList, TabsTrigger, TabsContent };
