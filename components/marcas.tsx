import Image from "next/image";
import { cn } from "cn";

import { Logo } from "@/components/logo";
import brasao from "@/public/marca/unisantos-brasao.png";
import unisantos from "@/public/marca/unisantos-horizontal.png";

const NOME = "Universidade Católica de Santos";

/*
 * Os PNGs têm pelo menos 3 vezes o tamanho exibido e vão sem otimização
 * (`unoptimized`): a versão reduzida e com perda do next/image apagava as
 * linhas finas do brasão.
 */
export function Unisantos({ className }: { className?: string }) {
  return (
    <Image
      src={unisantos}
      alt={NOME}
      unoptimized
      loading="eager"
      className={cn("h-auto w-40", className)}
    />
  );
}

/**
 * LabManager e UniSantos lado a lado, separados por um fio. Com `compacta`,
 * a UniSantos vira só o brasão abaixo de 1280px, onde o menu aperta o topo,
 * e some abaixo de 375px.
 */
export function Marcas({
  compacta = false,
  children,
  className,
}: {
  compacta?: boolean;
  /** Substitui o logo do LabManager, por exemplo para envolvê-lo em um link. */
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex items-center gap-3", className)}>
      {children ?? <Logo />}
      <div
        className={cn(
          "border-l border-border-strong/40 pl-3",
          compacta && "hidden min-[375px]:block",
        )}
      >
        {compacta ? (
          <Image
            src={brasao}
            alt={NOME}
            unoptimized
            loading="eager"
            className="h-auto w-11 xl:hidden"
          />
        ) : null}
        <Unisantos className={cn(compacta && "hidden xl:block")} />
      </div>
    </div>
  );
}
