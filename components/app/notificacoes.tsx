"use client";

import { Bell } from "lucide-react";
import { cn } from "cn";

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import type { Perfil } from "@/lib/domain/tipos";
import { useAcoes, useNotificacoes } from "@/lib/services";

export function Notificacoes({ perfil }: { perfil: Perfil }) {
  const { itens, naoLidas } = useNotificacoes(perfil);
  const acoes = useAcoes();

  return (
    <Popover>
      <PopoverTrigger
        className="relative inline-flex size-11 items-center justify-center rounded-md border border-border bg-surface text-ink transition-colors outline-none hover:bg-surface-muted focus-visible:ring-3 focus-visible:ring-brand-soft data-[state=open]:bg-surface-muted [&_svg]:size-5"
        aria-label={
          naoLidas ? "Notificações, há avisos não lidos" : "Notificações"
        }
      >
        <Bell aria-hidden="true" />
        {naoLidas ? (
          <span
            aria-hidden="true"
            className="absolute top-2.5 right-[11px] size-2 rounded-full bg-danger ring-2 ring-surface"
          />
        ) : null}
      </PopoverTrigger>
      <PopoverContent
        align="end"
        sideOffset={8}
        className="w-[min(340px,calc(100vw-32px))] rounded-[16px] border-0 bg-surface p-4 text-ink shadow-pop ring-0"
      >
        <div className="mb-1 flex items-center justify-between">
          <h2 className="text-subtitle">Notificações</h2>
          <button
            type="button"
            disabled={!naoLidas}
            onClick={() => acoes.marcarNotificacoesLidas(perfil)}
            className="py-2 text-[13px] leading-[18px] font-medium text-brand outline-none hover:text-brand-strong focus-visible:underline disabled:text-ink-muted"
          >
            {naoLidas ? "Marcar como lidas" : "Tudo lido"}
          </button>
        </div>
        <ul>
          {itens.map((item) => (
            <li
              key={item.id}
              className="flex gap-3 border-t border-border px-1 py-3"
            >
              <span
                aria-hidden="true"
                className={cn(
                  "mt-1.5 size-2 flex-none rounded-full",
                  naoLidas ? "bg-brand" : "bg-border-strong",
                )}
              />
              <div>
                <p className="text-sm">{item.texto}</p>
                <p className="text-xs text-ink-muted">{item.quando}</p>
              </div>
            </li>
          ))}
        </ul>
      </PopoverContent>
    </Popover>
  );
}
