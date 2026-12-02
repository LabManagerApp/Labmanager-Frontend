/*
 * Tokens exibidos na página do design system. Os valores de verdade estão
 * em app/globals.css; esta lista só descreve cada um para a apresentação.
 */

export type ColorToken = { name: string; hex: string; usage: string };

export const COLOR_GROUPS: { title: string; tokens: ColorToken[] }[] = [
  {
    title: "Fundo e superfície",
    tokens: [
      { name: "bg", hex: "#f5f7fa", usage: "Fundo da página." },
      {
        name: "surface",
        hex: "#ffffff",
        usage: "Cards, modais, tabelas e campos.",
      },
      {
        name: "surface-muted",
        hex: "#eef1f5",
        usage: "Tiles internos, dias sem aula, desabilitado.",
      },
      {
        name: "border",
        hex: "#e1e6ed",
        usage: "Divisores e contorno decorativo.",
      },
      {
        name: "border-strong",
        hex: "#8a94a6",
        usage: "Contorno de campos e botão outline.",
      },
    ],
  },
  {
    title: "Texto",
    tokens: [
      {
        name: "ink",
        hex: "#0b1220",
        usage: "Texto principal, item ativo, botão primário, hoje.",
      },
      {
        name: "ink-muted",
        hex: "#566074",
        usage: "Texto secundário, rótulos e legendas.",
      },
      {
        name: "ink-subtle",
        hex: "#7a8496",
        usage: "Placeholder e texto grande decorativo (20px+).",
      },
      {
        name: "on-ink",
        hex: "#ffffff",
        usage: "Texto sobre ink, brand e brand-strong.",
      },
    ],
  },
  {
    title: "Azul institucional",
    tokens: [
      {
        name: "brand",
        hex: "#0b3d91",
        usage: "Ação de destaque, links, foco, evento de grade.",
      },
      {
        name: "brand-strong",
        hex: "#082a66",
        usage: "Hover de brand; texto sobre brand-soft.",
      },
      {
        name: "brand-soft",
        hex: "#d9e6fb",
        usage: "Dias com reserva, seleção, evento de grade.",
      },
      {
        name: "brand-softer",
        hex: "#edf3fd",
        usage: "Linha selecionada, hover de item.",
      },
    ],
  },
  {
    title: "Status",
    tokens: [
      { name: "success", hex: "#17703c", usage: "Aprovada, lab livre." },
      {
        name: "success-soft",
        hex: "#dcf3e4",
        usage: "Fundo de Aprovada / Livre.",
      },
      { name: "warning", hex: "#8a5a00", usage: "Pendente." },
      {
        name: "warning-soft",
        hex: "#fdefc8",
        usage: "Fundo de Pendente e de evento aguardando.",
      },
      {
        name: "danger",
        hex: "#b42318",
        usage: "Negada, conflito, ação destrutiva, erro.",
      },
      {
        name: "danger-soft",
        hex: "#fde3df",
        usage: "Fundo de Negada e do alerta de conflito.",
      },
    ],
  },
];

export const SHADCN_MAPPING: { token: string; variable: string }[] = [
  { token: "bg", variable: "--background" },
  { token: "surface", variable: "--card, --popover" },
  { token: "ink", variable: "--foreground, --primary" },
  { token: "brand", variable: "--ring" },
  { token: "surface-muted", variable: "--muted, --secondary" },
  { token: "brand-softer", variable: "--accent" },
  { token: "border", variable: "--border" },
  { token: "border-strong", variable: "--input" },
  { token: "danger", variable: "--destructive" },
];

export const TYPE_STYLES: {
  name: string;
  className: string;
  spec: string;
  sample: string;
  usage: string;
}[] = [
  {
    name: "kpi",
    className: "text-kpi",
    spec: "56/56 · 300 · −0,02em",
    sample: "12 94 3",
    usage: "Números grandes do painel.",
  },
  {
    name: "page-title",
    className: "text-page-title",
    spec: "32/38 · 400 · −0,01em",
    sample: "Painel de reservas",
    usage: "Título da página, um por tela.",
  },
  {
    name: "card-title",
    className: "text-card-title",
    spec: "20/26 · 500",
    sample: "Solicitações pendentes",
    usage: "Título de card e de modal.",
  },
  {
    name: "subtitle",
    className: "text-subtitle",
    spec: "16/22 · 500",
    sample: "Lab 03 · Sala 204",
    usage: "Nome de laboratório, título de item.",
  },
  {
    name: "body",
    className: "text-body",
    spec: "15/22 · 400",
    sample: "Engenharia de Software · 5º semestre · 38 alunos",
    usage: "Texto padrão, células, campos.",
  },
  {
    name: "body-sm",
    className: "text-body-sm",
    spec: "13/18 · 400",
    sample: "Qui, 12 nov · 18h45–20h25",
    usage: "Metadados, legendas, apoio.",
  },
  {
    name: "label",
    className: "text-label",
    spec: "12/16 · 500 · 0,01em",
    sample: "Pendente",
    usage: "Badges, rótulos, cabeçalho de tabela.",
  },
];

export const SPACING = [
  { name: "space-1", px: 4, usage: "Entre ícone e texto" },
  { name: "space-2", px: 8, usage: "Entre itens pequenos" },
  { name: "space-3", px: 12, usage: "Padding de tile e célula" },
  { name: "space-4", px: 16, usage: "Vão entre cards" },
  { name: "space-6", px: 24, usage: "Padding de card" },
  { name: "space-8", px: 32, usage: "Margem da página" },
  { name: "space-12", px: 48, usage: "Acima do título" },
];

export const RADII = [
  {
    name: "radius-sm",
    className: "rounded-sm",
    value: "8px",
    usage: "Dias, badges, eventos",
  },
  {
    name: "radius-md",
    className: "rounded-md",
    value: "12px",
    usage: "Campos, botões, tiles",
  },
  {
    name: "radius-lg",
    className: "rounded-lg",
    value: "20px",
    usage: "Cards e modais",
  },
  {
    name: "radius-pill",
    className: "rounded-full",
    value: "999px",
    usage: "Navegação, segmentado, avatar",
  },
];

export const SHADOWS = [
  { name: "shadow-card", className: "shadow-card", usage: "Cards sobre bg." },
  {
    name: "shadow-pop",
    className: "shadow-pop",
    usage: "Modais, menus e toasts.",
  },
];
