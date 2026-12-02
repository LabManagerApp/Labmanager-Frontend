"use client";

import * as React from "react";
import Image from "next/image";
import { Lock, Mail, type LucideIcon } from "lucide-react";
import { cn } from "cn";

import fundo from "@/public/marca/fundo-login-3.webp";

import { Marcas } from "@/components/marcas";
import { SegmentedControl } from "@/components/segmented-control";
import { StatusBadge } from "@/components/status-badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { formatShortDate } from "@/lib/date";
import { NOME_DO_PERFIL } from "@/lib/domain/acesso";
import { formatarHora } from "@/lib/domain/horarios";
import type { Perfil } from "@/lib/domain/tipos";
import {
  useAgora,
  useLaboratorios,
  useStatusDosLaboratorios,
  useUsuarioDemo,
} from "@/lib/services";
import { entrar } from "@/lib/services/sessao";

/** Laboratórios mostrados no card "Agora", como no protótipo. */
const PREVIA = ["lab-03", "lab-01", "lab-05"];

/** Etiquetas de vidro sobre o card: mesma cor de status, com brilho na borda. */
const VIDRO =
  "rounded-full border border-white/15 bg-linear-to-b from-white/10 to-transparent px-3 py-1 shadow-[inset_0_1px_0_rgb(255_255_255/0.25)] backdrop-blur-md";

const PERFIS: { value: Perfil; label: string }[] = [
  { value: "aluno", label: "Aluno" },
  { value: "professor", label: "Professor" },
  { value: "coordenador", label: "Coordenador" },
  { value: "admin", label: "Admin" },
];

/* ------------------------------------------------------------------ */
/* Painel da marca                                                     */
/* ------------------------------------------------------------------ */

function Numero({ valor, rotulo }: { valor: number; rotulo: string }) {
  return (
    <div className="flex flex-col-reverse gap-1">
      <dt className="text-sm text-on-ink/80">{rotulo}</dt>
      <dd className="text-[48px] leading-[48px] font-light tracking-[-0.02em] sm:text-[64px] sm:leading-[64px]">
        {valor}
      </dd>
    </div>
  );
}

function PainelDaMarca() {
  const agora = useAgora();
  const total = useLaboratorios().length;
  const status = useStatusDosLaboratorios(agora.data, agora.horario ?? 0);
  const livres = status.filter((s) => s.status.estado === "livre").length;
  const previa = PREVIA.map((id) => status.find((s) => s.lab.id === id)).filter(
    (s) => s !== undefined,
  );

  return (
    <section
      aria-label="Laboratórios agora"
      className="relative isolate flex min-w-0 flex-col justify-center gap-10 overflow-hidden rounded-[28px] bg-brand p-6 text-on-ink sm:p-12 lg:min-h-[calc(100dvh-4rem)]"
    >
      <Image
        src={fundo}
        alt=""
        fill
        priority
        placeholder="blur"
        sizes="(min-width: 1024px) 55vw, 100vw"
        className="-z-10 object-cover"
      />

      <p className="relative max-w-[460px] text-[28px] leading-9 tracking-[-0.01em] sm:text-page-title">
        Consulte a disponibilidade e reserve laboratórios em um só lugar.
      </p>

      <div className="relative w-full max-w-[460px] rounded-2xl border border-white/25 bg-linear-to-br from-white/20 via-white/5 to-white/10 p-6 text-on-ink shadow-[inset_0_1px_1px_rgb(255_255_255/0.5),inset_0_-1px_1px_rgb(255_255_255/0.15),0_24px_48px_rgb(0_0_0/0.3)] backdrop-blur-xl">
        <div className="mb-1 flex items-center justify-between gap-3">
          <h2 className="text-card-title">Agora</h2>
          <span className="text-body-sm text-on-ink/80">
            {formatShortDate(agora.data)} · {formatarHora(agora.hora)}
          </span>
        </div>
        <ul>
          {previa.map(({ lab, status: s }) => (
            <li
              key={lab.id}
              className="flex items-center gap-3 border-t border-white/20 py-3"
            >
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium">{lab.nome}</p>
                <p className="truncate text-xs text-on-ink/80">{s.detalhe}</p>
              </div>
              <StatusBadge
                status={s.estado}
                className={cn(
                  VIDRO,
                  s.estado === "livre" && "bg-emerald-400/15 text-emerald-200",
                  s.estado === "ocupado" && "bg-slate-300/10 text-slate-200",
                )}
              />
            </li>
          ))}
        </ul>
      </div>

      <dl className="relative flex flex-wrap gap-x-12 gap-y-6">
        <Numero valor={livres} rotulo="labs livres agora" />
        <Numero valor={total} rotulo="laboratórios de informática" />
      </dl>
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

function Campo({ id, rotulo, icone: Icone, erro, ...props }: CampoProps) {
  const idDoErro = `${id}-erro`;
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-label text-ink-muted">
        {rotulo}
      </label>
      <div className="relative">
        <Icone
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-3 size-[18px] -translate-y-1/2 text-ink-muted"
        />
        <input
          id={id}
          aria-invalid={erro ? true : undefined}
          aria-describedby={erro ? idDoErro : undefined}
          className="h-11 w-full rounded-md border border-border-strong bg-surface pr-3 pl-10 text-body text-ink outline-none placeholder:text-ink-subtle focus-visible:border-brand focus-visible:ring-3 focus-visible:ring-brand-soft aria-invalid:border-danger"
          {...props}
        />
      </div>
      {erro ? (
        <p id={idDoErro} className="text-xs text-danger">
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
    // Abaixo de sm a moldura sai: o controle de 4 opções precisa da largura toda.
    <div className="flex flex-col gap-2.5 sm:rounded-lg sm:border sm:border-dashed sm:border-border-strong sm:bg-surface sm:p-4">
      <span className="text-label text-ink-muted">Perfil (demonstração)</span>
      <SegmentedControl
        aria-label="Perfil (demonstração)"
        options={PERFIS}
        value={perfil}
        onValueChange={onPerfilChange}
      />
      <p className="text-body-sm text-ink-muted">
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
    <div className="mx-auto grid min-h-full w-full max-w-[1376px] flex-1 gap-8 px-4 py-8 sm:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <div className="flex min-w-0 flex-col gap-12 py-4">
        <Marcas className="flex-wrap justify-center" />

        <main className="mx-auto my-auto flex w-full max-w-[400px] flex-col gap-8">
          <div>
            <h1 className="text-[40px] leading-[46px] font-normal tracking-[-0.01em]">
              Entrar
            </h1>
            <p className="mt-2 text-ink-muted">
              Use seu e-mail institucional da UniSantos.
            </p>
          </div>

          <form noValidate onSubmit={enviar} className="flex flex-col gap-5">
            <CaixaDeDemonstracao
              perfil={perfil}
              onPerfilChange={(v) => {
                setPerfil(v);
                setErro(null);
              }}
            />

            <Campo
              id="email"
              rotulo="E-mail institucional"
              icone={Mail}
              type="email"
              autoComplete="username"
              value={email}
              onChange={(e) =>
                setEmails((atual) => ({ ...atual, [perfil]: e.target.value }))
              }
            />

            <div className="flex flex-col gap-1">
              <Campo
                id="senha"
                rotulo="Senha"
                icone={Lock}
                type="password"
                autoComplete="current-password"
                placeholder="Sua senha"
                value={senha}
                erro={erro}
                onChange={(e) => {
                  setSenha(e.target.value);
                  setErro(null);
                }}
              />
              <Button
                type="button"
                variant="link"
                aria-expanded={esqueci}
                onClick={() => setEsqueci(!esqueci)}
                className="self-end py-2"
              >
                Esqueci minha senha
              </Button>
            </div>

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
              className="h-[52px] w-full text-base"
            >
              {textoDoBotao}
            </Button>
          </form>
        </main>

        <p className="text-center text-body-sm text-ink-subtle">
          LabManager · Universidade Católica de Santos
        </p>
      </div>

      <PainelDaMarca />
    </div>
  );
}
