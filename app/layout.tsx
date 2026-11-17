import type { Metadata } from "next";
import { Outfit } from "next/font/google";

import { DemoStoreProvider } from "@/lib/services";
import { cn } from "@/lib/utils";

import "./globals.css";

// Outfit é a única família do design system (pesos 300, 400 e 500).
// A variável --font-sans alimenta o utilitário `font-sans` do Tailwind.
const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "LabManager",
    template: "%s · LabManager",
  },
  description:
    "Agendamento de laboratórios de informática da Universidade Católica de Santos.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={cn("h-full antialiased", outfit.variable)}>
      <body className="flex min-h-full flex-col">
        <DemoStoreProvider>{children}</DemoStoreProvider>
      </body>
    </html>
  );
}
