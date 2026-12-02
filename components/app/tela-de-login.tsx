"use client";

import * as React from "react";
import Image from "next/image";
import { KeyRound, Mail, type LucideIcon } from "lucide-react";
import { cn } from "cn";

import fundo from "@/public/marca/fundo-login-3.webp";
import mockup from "@/public/marca/mockup-celular.png";

import { Logo } from "@/components/logo";
import { Unisantos } from "@/components/marcas";
import { SegmentedControl } from "@/components/segmented-control";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { NOME_DO_PERFIL } from "@/lib/domain/acesso";
import type { Perfil } from "@/lib/domain/tipos";
import { useUsuarioDemo } from "@/lib/services";
import { entrar } from "@/lib/services/sessao";

const PERFIS: { value: Perfil; label: string }[] = [
  { value: "aluno", label: "Aluno" },
  { value: "professor", label: "Professor" },
  { value: "coordenador", label: "Coordenador" },
  { value: "admin", label: "Admin" },
];

/*
 * Linhas do título e do subtítulo com o recuo de cada uma, em px, medido
 * na referência: a partir de 1280px o texto desce em escada acompanhando
 * a borda do celular inclinado. Abaixo disso o texto corre normal. O
 * espaço no fim de cada linha separa as palavras para leitores de tela.
 */
const TITULO = [
  { texto: "Consulte a", recuo: 0 },
  { texto: "disponibilidade", recuo: 26 },
  { texto: "e reserve", recuo: 52 },
  { texto: "laboratórios em", recuo: 86 },
];
const DESTAQUE = { texto: "um só lugar.", recuo: 108 };
const SUBTITULO = [
  { texto: "Ambiente oficial da", recuo: 135 },
  { texto: "UniSantos para consulta,", recuo: 143 },
  { texto: "reserva e gestão dos", recuo: 155 },
  { texto: "laboratórios de informática.", recuo: 167 },
];

function Linha({
  texto,
  recuo,
  className,
}: {
  texto: string;
  recuo: number;
  className?: string;
}) {
  return (
    <span
      className={cn("xl:ml-(--recuo) xl:block", className)}
      style={{ "--recuo": `${recuo}px` } as React.CSSProperties}
    >
      {texto}{" "}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Vitrine: celular e título                                           */
/* ------------------------------------------------------------------ */

/*
 * Medidas da referência (1440px), a partir do topo do cartão: o celular
 * começa 72px abaixo, e o título 250px à direita da borda da imagem.
 */
function Vitrine() {
  return (
    <section
      aria-labelledby="titulo-da-vitrine"
      className="relative flex flex-col gap-4 xl:h-[682px] xl:w-[640px] xl:self-start"
    >
      {/* Sombra difusa atrás do celular, como na referência. */}
      <div
        aria-hidden="true"
        className="absolute top-[200px] -left-[70px] hidden h-[480px] w-[380px] -rotate-[24deg] rounded-full bg-ink/15 blur-[70px] xl:block"
      />
      <Image
        src={mockup}
        alt=""
        priority
        sizes="500px"
        className="absolute top-[72px] left-0 hidden w-[500px] max-w-none select-none xl:block"
      />

      <div className="relative flex flex-col gap-5 xl:absolute xl:top-[55px] xl:left-[250px] xl:gap-[14px]">
        <h2
          id="titulo-da-vitrine"
          className="text-[34px] leading-[1.1] font-normal tracking-[-0.02em] text-balance text-ink lg:text-[40px] xl:text-[42px] xl:leading-[44.5px] xl:whitespace-nowrap"
        >
          {TITULO.map((linha) => (
            <Linha key={linha.texto} {...linha} />
          ))}
          <Linha {...DESTAQUE} className="font-semibold" />
        </h2>
        <p className="text-base leading-6 font-light text-ink-subtle lg:text-lg xl:text-[19px] xl:leading-6 xl:whitespace-nowrap">
          {SUBTITULO.map((linha) => (
            <Linha key={linha.texto} {...linha} />
          ))}
        </p>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Formulário                                                          */
/* ------------------------------------------------------------------ */

type CampoProps = React.ComponentProps<"input"> & {
  id: string;
  rotulo: string;
  icone: LucideIcon;
  erro?: string | null;
};

/** Campo de vidro: borda clara e fundo translúcido sobre o cartão azul. */
function Campo({ id, rotulo, icone: Icone, erro, ...props }: CampoProps) {
  const idDoErro = `${id}-erro`;
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-[15px] font-semibold text-on-ink">
        {rotulo}
      </label>
      <div className="relative">
        <Icone
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-5 z-10 size-5 -translate-y-1/2 text-on-ink"
        />
        <input
          id={id}
          aria-invalid={erro ? true : undefined}
          aria-describedby={erro ? idDoErro : undefined}
          className="h-14 w-full rounded-xl border border-white/40 bg-white/5 pr-4 pl-14 text-body text-on-ink shadow-[inset_0_1px_0_rgb(255_255_255/0.1)] backdrop-blur-sm outline-none placeholder:text-on-ink/45 focus-visible:border-white focus-visible:ring-3 focus-visible:ring-white/25 aria-invalid:border-red-300"
          {...props}
        />
      </div>
      {erro ? (
        <p id={idDoErro} className="text-sm text-red-200">
          {erro}
        </p>
      ) : null}
    </div>
  );
}

/** Controles que só existem na demonstração e somem com a autenticação real. */
function CaixaDeDemonstracao({
  perfil,
  onPerfilChange,
}: {
  perfil: Perfil;
  onPerfilChange: (perfil: Perfil) => void;
}) {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-white/25 bg-white/5 p-5 shadow-[inset_0_1px_0_rgb(255_255_255/0.2)] backdrop-blur-md">
      <span className="text-[15px] text-on-ink">Perfil (demonstração)</span>
      <SegmentedControl
        aria-label="Perfil (demonstração)"
        variante="vidro"
        options={PERFIS}
        value={perfil}
        onValueChange={onPerfilChange}
        className="grid w-full grid-cols-2 sm:flex sm:justify-between"
      />
      <p className="text-sm text-on-ink/50 italic">
        Digite qualquer senha para entrar.
      </p>
    </div>
  );
}

export function TelaDeLogin() {
  const [perfil, setPerfil] = React.useState<Perfil>("professor");
  const usuario = useUsuarioDemo(perfil);
  const [emails, setEmails] = React.useState<Partial<Record<Perfil, string>>>(
    {},
  );
  const email = emails[perfil] ?? usuario.email ?? "";
  const [senha, setSenha] = React.useState("");
  const [erro, setErro] = React.useState<string | null>(null);
  const [esqueci, setEsqueci] = React.useState(false);
  const [enviando, iniciar] = React.useTransition();

  function enviar(evento: React.FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (!senha.trim()) {
      setErro("Digite sua senha para entrar.");
      return;
    }
    const destino = new URLSearchParams(window.location.search).get("destino");
    iniciar(async () => {
      const resposta = await entrar(perfil, senha, destino);
      if (resposta?.erro) setErro(resposta.erro);
    });
  }

  const textoDoBotao = enviando
    ? "Entrando…"
    : senha.trim()
      ? `Entrar como ${NOME_DO_PERFIL[perfil].toLowerCase()}`
      : "Entrar";

  return (
    <div className="mx-auto grid min-h-full w-full max-w-[1280px] flex-1 content-center items-center gap-10 px-4 py-8 sm:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,500px)] lg:gap-12 xl:grid-cols-[640px_500px] xl:justify-center xl:gap-7">
      <Vitrine />

      <div className="flex min-w-0 flex-col gap-6">
        <main className="relative isolate overflow-hidden rounded-[28px] bg-brand p-6 text-on-ink shadow-pop sm:px-10 sm:pt-10 sm:pb-12">
          <Image
            src={fundo}
            alt=""
            fill
            priority
            placeholder="blur"
            sizes="(min-width: 1024px) 500px, 100vw"
            className="-z-10 object-cover"
          />

          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
            <h1 className="text-[40px] leading-none font-semibold tracking-[-0.01em]">
              Entrar
            </h1>
            <p className="text-[15px] leading-5 text-on-ink/80 sm:text-right">
              Use seu e-mail{" "}
              <span className="sm:block">institucional da UniSantos.</span>
            </p>
          </div>

          <form
            noValidate
            onSubmit={enviar}
            className="mt-8 flex flex-col gap-5"
          >
            <CaixaDeDemonstracao
              perfil={perfil}
              onPerfilChange={(v) => {
                setPerfil(v);
                setErro(null);
              }}
            />

            <div className="mt-3 flex flex-col gap-5 sm:mt-[38px]">
              <Campo
                id="email"
                rotulo="E-mail institucional:"
                icone={Mail}
                type="email"
                autoComplete="username"
                placeholder="Digite seu e-mail aqui"
                value={email}
                onChange={(e) =>
                  setEmails((atual) => ({ ...atual, [perfil]: e.target.value }))
                }
              />

              <Campo
                id="senha"
                rotulo="Senha:"
                icone={KeyRound}
                type="password"
                autoComplete="current-password"
                placeholder="Digite sua senha aqui"
                value={senha}
                erro={erro}
                onChange={(e) => {
                  setSenha(e.target.value);
                  setErro(null);
                }}
              />
            </div>

            <Button
              type="button"
              variant="link"
              aria-expanded={esqueci}
              onClick={() => setEsqueci(!esqueci)}
              className="-mt-2 self-end py-1 font-semibold text-on-ink underline underline-offset-4 hover:text-on-ink/80"
            >
              Esqueci minha senha
            </Button>

            {esqueci ? (
              <Alert variant="info">
                <AlertTitle>Link enviado</AlertTitle>
                <AlertDescription>
                  Mandamos um link para redefinir a senha em {email}.
                </AlertDescription>
              </Alert>
            ) : null}

            <Button
              type="submit"
              size="lg"
              disabled={enviando}
              className="h-[60px] w-full rounded-xl border border-white/30 bg-linear-to-b from-[#16264a] to-ink text-base font-semibold text-on-ink shadow-[inset_0_1px_0_rgb(255_255_255/0.15),0_12px_28px_rgb(0_0_0/0.3)] hover:from-[#1c3060]"
            >
              {textoDoBotao}
            </Button>
          </form>
        </main>

        <footer className="flex flex-wrap items-center justify-between gap-4 px-2">
          <div className="flex items-center gap-3">
            <Logo className="text-sm" />
            <div className="border-l border-border-strong/40 pl-3">
              <Unisantos className="w-24" />
            </div>
          </div>
          <p className="max-w-[170px] text-xs text-ink-subtle sm:text-right">
            LabManager · Universidade Católica de Santos
          </p>
        </footer>
      </div>
    </div>
  );
}
