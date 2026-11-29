"use client";

import * as React from "react";
import { Lock, Mail } from "lucide-react";
import { cn } from "cn";

import { Logo } from "@/components/logo";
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

const ROTULO_CAMPO = "text-label text-ink-muted";
const CAMPO =
  "h-11 w-full rounded-md border border-border-strong bg-surface pr-3 pl-10 text-body text-ink outline-none placeholder:text-ink-subtle focus-visible:border-brand focus-visible:ring-3 focus-visible:ring-brand-soft aria-invalid:border-danger";

/** Laboratórios mostrados no card "Agora", como no protótipo. */
const PREVIA = ["lab-03", "lab-01", "lab-05"];

function PainelDaMarca() {
  const agora = useAgora();
  const total = useLaboratorios().length;
  const status = useStatusDosLaboratorios(agora.data, agora.horario ?? 0);
  const livres = status.filter((s) => s.status.estado === "livre").length;
  const previa = PREVIA.map((id) => status.find((s) => s.lab.id === id)!);

  return (
    <section
      aria-label="Laboratórios agora"
      className="flex min-w-0 flex-[1_1_520px] flex-col justify-between gap-10 rounded-[28px] bg-brand p-6 text-on-ink sm:min-h-[560px] sm:p-12"
    >
      <dl className="flex flex-wrap gap-x-12 gap-y-6">
        <div className="flex flex-col-reverse gap-1.5">
          <dt className="text-sm">labs livres agora</dt>
          <dd className="text-[56px] leading-[56px] font-light tracking-[-0.02em] sm:text-[72px] sm:leading-[72px]">
            {livres}
          </dd>
        </div>
        <div className="flex flex-col-reverse gap-1.5">
          <dt className="text-sm">laboratórios de informática</dt>
          <dd className="text-[56px] leading-[56px] font-light tracking-[-0.02em] sm:text-[72px] sm:leading-[72px]">
            {total}
          </dd>
        </div>
      </dl>

      <div className="w-full max-w-[420px] self-end rounded-lg bg-surface p-6 text-ink shadow-pop">
        <div className="mb-1 flex items-center justify-between gap-3">
          <h2 className="text-card-title">Agora</h2>
          <span className="text-body-sm text-ink-muted">
            {formatShortDate(agora.data)} · {formatarHora(agora.hora)}
          </span>
        </div>
        <ul>
          {previa.map(({ lab, status: s }) => (
            <li
              key={lab.id}
              className="flex items-center gap-3 border-t border-border py-3"
            >
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium">{lab.nome}</p>
                <p className="truncate text-xs text-ink-muted">{s.detalhe}</p>
              </div>
              <StatusBadge status={s.estado} />
            </li>
          ))}
        </ul>
      </div>

      <p className="max-w-[420px] text-[28px] leading-9 font-normal tracking-[-0.01em] sm:text-page-title">
        Consulte a disponibilidade e reserve laboratórios em um só lugar.
      </p>
    </section>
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

  return (
    <div className="mx-auto flex min-h-full w-full max-w-[1376px] flex-1 flex-wrap gap-8 px-4 py-8 sm:px-8 sm:pb-12">
      <div className="flex min-w-0 flex-[1_1_420px] flex-col justify-between gap-12 py-4">
        <Logo />

        <main className="mx-auto flex w-full max-w-[400px] flex-col gap-5">
          <div>
            <h1 className="text-[40px] leading-[46px] font-normal tracking-[-0.01em]">
              Entrar
            </h1>
            <p className="mt-2 text-ink-muted">
              Use seu e-mail institucional da UniSantos.
            </p>
          </div>

          <form noValidate onSubmit={enviar} className="flex flex-col gap-5">
            <div className="flex flex-col gap-1.5">
              <span id="rotulo-perfil" className={ROTULO_CAMPO}>
                Perfil (demonstração)
              </span>
              <SegmentedControl
                aria-label="Perfil (demonstração)"
                options={[
                  { value: "aluno", label: "Aluno" },
                  { value: "professor", label: "Professor" },
                  { value: "coordenador", label: "Coordenador" },
                  { value: "admin", label: "Admin" },
                ]}
                value={perfil}
                onValueChange={(v) => {
                  setPerfil(v);
                  setErro(null);
                }}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="email" className={ROTULO_CAMPO}>
                E-mail institucional
              </label>
              <div className="relative">
                <Mail
                  aria-hidden="true"
                  className="pointer-events-none absolute top-[13px] left-3 size-[18px] text-ink-muted"
                />
                <input
                  id="email"
                  type="email"
                  autoComplete="username"
                  value={email}
                  onChange={(e) =>
                    setEmails((atual) => ({
                      ...atual,
                      [perfil]: e.target.value,
                    }))
                  }
                  className={CAMPO}
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="senha" className={ROTULO_CAMPO}>
                Senha
              </label>
              <div className="relative">
                <Lock
                  aria-hidden="true"
                  className="pointer-events-none absolute top-[13px] left-3 size-[18px] text-ink-muted"
                />
                <input
                  id="senha"
                  type="password"
                  autoComplete="current-password"
                  placeholder="Sua senha"
                  value={senha}
                  aria-invalid={erro ? true : undefined}
                  aria-describedby={erro ? "erro-senha" : undefined}
                  onChange={(e) => {
                    setSenha(e.target.value);
                    setErro(null);
                  }}
                  className={CAMPO}
                />
              </div>
              {erro ? (
                <p id="erro-senha" className="text-xs text-danger">
                  {erro}
                </p>
              ) : null}
            </div>

            <div className="-mt-2 flex justify-end">
              <Button
                type="button"
                variant="link"
                aria-expanded={esqueci}
                onClick={() => setEsqueci(!esqueci)}
                className="py-2"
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
              className={cn("h-[52px] w-full text-base")}
            >
              {enviando
                ? "Entrando…"
                : senha.trim()
                  ? `Entrar como ${NOME_DO_PERFIL[perfil].toLowerCase()}`
                  : "Entrar"}
            </Button>
          </form>

          <p className="text-body-sm text-ink-muted">
            Dica: digite qualquer senha para entrar na demonstração.
          </p>
        </main>

        <p className="text-body-sm text-ink-muted">
          Projeto de extensão do curso de Sistemas de Informação · Universidade
          Católica de Santos
        </p>
      </div>

      <PainelDaMarca />
    </div>
  );
}
