"use client";

import * as React from "react";
import { ChevronDown, LogOut, RefreshCcw, RotateCcw } from "lucide-react";
import { toast } from "sonner";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { Perfil } from "@/lib/domain/tipos";
import { useAcoes, useUsuarioDemo } from "@/lib/services";
import { sair } from "@/lib/services/sessao";

import { iniciais } from "./navegacao";

function Item({
  icone: Icone,
  titulo,
  descricao,
  onSelect,
}: {
  icone: typeof LogOut;
  titulo: string;
  descricao: string;
  onSelect: () => void;
}) {
  return (
    <DropdownMenuItem
      onSelect={onSelect}
      className="items-start gap-3 rounded-sm px-3 py-2.5 text-sm text-ink focus:bg-brand-softer focus:text-ink [&_svg]:mt-0.5 [&_svg]:text-ink-muted"
    >
      <Icone aria-hidden="true" />
      <span>
        {titulo}
        <span className="block text-xs text-ink-muted">{descricao}</span>
      </span>
    </DropdownMenuItem>
  );
}

export function MenuDoUsuario({ perfil }: { perfil: Perfil }) {
  const usuario = useUsuarioDemo(perfil);
  const acoes = useAcoes();
  const [, iniciar] = React.useTransition();
  const encerrar = () => iniciar(() => sair());

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="flex items-center gap-2.5 rounded-full p-1 text-left text-ink outline-none focus-visible:ring-3 focus-visible:ring-brand-soft">
        <span
          aria-hidden="true"
          className="inline-flex size-10 flex-none items-center justify-center rounded-full bg-brand-soft text-[13px] leading-none font-medium text-brand-strong"
        >
          {iniciais(usuario.nome)}
        </span>
        <span className="hidden text-[13px] leading-[18px] sm:block lg:hidden xl:block">
          <span className="block font-medium">{usuario.nome}</span>
          <span className="block text-ink-muted">{usuario.cargo}</span>
        </span>
        <span className="sr-only sm:hidden lg:inline xl:hidden">
          {usuario.nome}, {usuario.cargo}
        </span>
        <ChevronDown
          aria-hidden="true"
          className="hidden size-4 text-ink-muted sm:block"
        />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        sideOffset={8}
        className="w-64 rounded-[16px] border-0 bg-surface p-1.5 shadow-pop ring-0"
      >
        <Item
          icone={RotateCcw}
          titulo="Restaurar dados de demonstração"
          descricao="Desfaz aprovações, reservas e cancelamentos"
          onSelect={() => {
            acoes.restaurarDemonstracao();
            toast("Dados de demonstração restaurados");
          }}
        />
        <DropdownMenuSeparator className="mx-1.5 bg-border" />
        <Item
          icone={RefreshCcw}
          titulo="Trocar de perfil"
          descricao="Voltar ao login da demonstração"
          onSelect={encerrar}
        />
        <Item
          icone={LogOut}
          titulo="Sair"
          descricao="Encerrar a sessão"
          onSelect={encerrar}
        />
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
