import {
  BellRing,
  CalendarCheck,
  CalendarDays,
  ChartColumn,
  ClipboardList,
  Inbox,
  LayoutGrid,
  Monitor,
  Settings2,
  type LucideIcon,
} from "lucide-react";

import type { Perfil } from "@/lib/domain/tipos";

export type ItemDeNavegacao = {
  href: string;
  rotulo: string;
  icone: LucideIcon;
  /** Só fica ativo na rota exata (ex.: /admin não acende em /admin/solicitacoes). */
  exato?: boolean;
};

/** Itens da barra superior de cada perfil (TopNav.md e telas do protótipo). */
export const NAVEGACAO: Record<Perfil, ItemDeNavegacao[]> = {
  aluno: [
    {
      href: "/aluno",
      rotulo: "Disponibilidade",
      icone: LayoutGrid,
      exato: true,
    },
    { href: "/aluno#grade", rotulo: "Grade da semana", icone: CalendarDays },
    { href: "/aluno#labs", rotulo: "Laboratórios", icone: Monitor },
  ],
  professor: [
    { href: "/laboratorios", rotulo: "Laboratórios", icone: LayoutGrid },
    { href: "/prancheta", rotulo: "Prancheta", icone: ClipboardList },
    {
      href: "/minhas-reservas",
      rotulo: "Minhas reservas",
      icone: CalendarCheck,
    },
  ],
  coordenador: [
    { href: "/admin", rotulo: "Painel", icone: LayoutGrid, exato: true },
    { href: "/admin/solicitacoes", rotulo: "Solicitações", icone: Inbox },
    { href: "/laboratorios", rotulo: "Laboratórios", icone: Monitor },
    { href: "/prancheta", rotulo: "Prancheta", icone: ClipboardList },
    { href: "/admin/relatorios", rotulo: "Relatórios", icone: ChartColumn },
  ],
  admin: [
    { href: "/admin", rotulo: "Painel", icone: LayoutGrid, exato: true },
    { href: "/admin/solicitacoes", rotulo: "Solicitações", icone: Inbox },
    // Gestão reúne laboratórios, calendário do semestre e usuários (só o administrador).
    { href: "/admin/gestao", rotulo: "Gestão", icone: Settings2 },
    { href: "/prancheta", rotulo: "Prancheta", icone: ClipboardList },
    { href: "/admin/relatorios", rotulo: "Relatórios", icone: ChartColumn },
  ],
};

/** Abas da barra inferior do aluno no celular (Mobile.dc.html). */
export const ABAS_DO_ALUNO: (ItemDeNavegacao & { aba: string })[] = [
  {
    aba: "agora",
    href: "/aluno?aba=agora",
    rotulo: "Agora",
    icone: LayoutGrid,
  },
  { aba: "labs", href: "/aluno?aba=labs", rotulo: "Labs", icone: Monitor },
  { aba: "hoje", href: "/aluno?aba=hoje", rotulo: "Hoje", icone: CalendarDays },
  {
    aba: "avisos",
    href: "/aluno?aba=avisos",
    rotulo: "Avisos",
    icone: BellRing,
  },
];

export function itemAtivo(item: ItemDeNavegacao, caminho: string): boolean {
  const base = item.href.split(/[?#]/)[0];
  if (item.href.includes("#")) return false;
  return item.exato
    ? caminho === base
    : caminho === base || caminho.startsWith(`${base}/`);
}

/** Iniciais do avatar: "Marina Duarte" → "MD". */
export function iniciais(nome: string): string {
  const partes = nome.split(/\s+/).filter(Boolean);
  return ((partes[0]?.[0] ?? "") + (partes.at(-1)?.[0] ?? "")).toUpperCase();
}
