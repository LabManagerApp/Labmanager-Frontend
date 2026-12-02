import { Jost } from "next/font/google";
import { cn } from "cn";

// Fonte só do logotipo; o restante da interface usa Outfit.
const jost = Jost({
  subsets: ["latin"],
  weight: ["300", "600"],
  display: "swap",
});

/*
 * Logo do LabManager: o símbolo "M" em traço contínuo ao lado do nome.
 * Tudo usa a cor do texto (currentColor), então `text-on-ink` no className
 * gera a versão para fundo escuro. O mesmo desenho está nos ícones em app/.
 */
export function Logo({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-[0.6em] text-xl leading-6 text-ink",
        className,
      )}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 104.6 92"
        fill="none"
        stroke="currentColor"
        strokeWidth="14.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-[1.5em] w-auto shrink-0"
      >
        <path d="M52.2 84.6 7.4 58.6V7.4L52.2 33 97.2 7.4V58.6" />
      </svg>
      <span className={cn(jost.className, "font-light")}>
        Lab<span className="font-semibold">Manager</span>
      </span>
    </span>
  );
}
