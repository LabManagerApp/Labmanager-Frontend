"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";
import { cn } from "cn";

import { Kpi } from "@/components/stat";
import { Chip, StatusBadge } from "@/components/status-badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { localDoLaboratorio } from "@/lib/domain/local";
import { formatShortDate, type DateKey } from "@/lib/date";
import { contarLivres } from "@/lib/domain/disponibilidade";
import { inicioDoHorario, rotuloDoHorario } from "@/lib/domain/horarios";
import type { Laboratorio } from "@/lib/domain/tipos";
import {
  useAgora,
  useAulasDoDia,
  useAvisosDoAluno,
  useLaboratorios,
  useStatusDosLaboratorios,
} from "@/lib/services";

/** Cartão compacto de laboratório do celular. */
function CartaoDoLab({
  lab,
  selo,
  descricao,
  mostrarSoftwares,
}: {
  lab: Laboratorio;
  selo: React.ReactNode;
  descricao: string;
  mostrarSoftwares: boolean;
}) {
  return (
    <Card className="gap-2 p-4" role="article" aria-label={lab.nome}>
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-subtitle">{lab.nome}</h2>
        {selo}
      </div>
      <p className="text-body-sm text-ink-muted">{descricao}</p>
      {mostrarSoftwares ? (
        <ul aria-label="Softwares" className="flex flex-wrap gap-1.5">
          {lab.softwares.map((s) => (
            <li key={s}>
              <Chip>{s}</Chip>
            </li>
          ))}
        </ul>
      ) : null}
    </Card>
  );
}

function Titulo({ children }: { children: React.ReactNode }) {
  return (
    <h1 className="text-[28px] leading-[34px] font-normal tracking-[-0.01em]">
      {children}
    </h1>
  );
}

type Escolha = "agora" | "depois" | "amanha";

function AbaAgora() {
  const agora = useAgora();
  const total = useLaboratorios().length;
  const [escolha, setEscolha] = React.useState<Escolha>("agora");

  const momentos: Record<
    Escolha,
    { rotulo: string; data: DateKey; horario: number }
  > = {
    agora: { rotulo: "Agora", data: agora.data, horario: agora.horario ?? 2 },
    depois: { rotulo: inicioDoHorario(3), data: agora.data, horario: 3 },
    amanha: { rotulo: "Amanhã cedo", data: "2026-11-13", horario: 0 },
  };
  const momento = momentos[escolha];

  const itens = useStatusDosLaboratorios(momento.data, momento.horario);
  // Livres primeiro, mantendo a ordem dos laboratórios.
  const ordenados = [...itens].sort(
    (a, b) =>
      Number(b.status.estado === "livre") - Number(a.status.estado === "livre"),
  );

  return (
    <>
      <div className="flex items-end justify-between gap-3">
        <div>
          <Titulo>Labs livres</Titulo>
          <p className="mt-0.5 text-sm text-ink-muted" aria-live="polite">
            {formatShortDate(momento.data)} · {rotuloDoHorario(momento.horario)}
          </p>
        </div>
        <Kpi
          value={contarLivres(itens)}
          unit={` de ${total}`}
          label="livres"
          className="items-end [&>span:first-child]:text-[56px] [&>span:nth-child(2)]:sr-only"
        />
      </div>

      <div
        role="group"
        aria-label="Momento"
        className="flex gap-2 overflow-x-auto"
      >
        {(Object.keys(momentos) as Escolha[]).map((chave) => (
          <button
            key={chave}
            type="button"
            aria-pressed={escolha === chave}
            onClick={() => setEscolha(chave)}
            className={cn(
              "h-11 rounded-md border px-4 text-sm font-medium whitespace-nowrap outline-none focus-visible:ring-3 focus-visible:ring-brand-soft",
              escolha === chave
                ? "border-ink bg-ink text-on-ink"
                : "border-border-strong bg-surface text-ink",
            )}
          >
            {momentos[chave].rotulo}
          </button>
        ))}
      </div>

      <ul className="flex flex-col gap-4">
        {ordenados.map(({ lab, status }) => {
          const livre = status.estado === "livre";
          return (
            <li key={lab.id}>
              <CartaoDoLab
                lab={lab}
                selo={<StatusBadge status={status.estado} />}
                descricao={
                  livre
                    ? `${localDoLaboratorio(lab)} · ${lab.capacidade} lugares · ${status.detalhe.toLowerCase()}`
                    : status.detalhe
                }
                mostrarSoftwares={livre}
              />
            </li>
          );
        })}
      </ul>
    </>
  );
}

function AbaLabs() {
  const agora = useAgora();
  // O status não é exibido aqui; só a lista com os recursos de cada laboratório.
  const itens = useStatusDosLaboratorios(agora.data, agora.horario ?? 2);
  return (
    <>
      <Titulo>Laboratórios</Titulo>
      <ul className="flex flex-col gap-4">
        {itens.map(({ lab }) => (
          <li key={lab.id}>
            <CartaoDoLab
              lab={lab}
              selo={
                <Badge variant={lab.projetor ? "info" : "neutral"}>
                  <span
                    aria-hidden="true"
                    className="size-1.5 rounded-full bg-current"
                  />
                  {lab.projetor ? "Projetor" : "Sem projetor"}
                </Badge>
              }
              descricao={`${localDoLaboratorio(lab)} · ${lab.capacidade} lugares`}
              mostrarSoftwares
            />
          </li>
        ))}
      </ul>
    </>
  );
}

function AbaHoje() {
  const agora = useAgora();
  const nomes = useLaboratorios();
  const aulas = useAulasDoDia(agora.data);
  const nomeDoLab = (id: string) => nomes.find((l) => l.id === id)?.nome ?? id;

  return (
    <>
      <Titulo>Aulas de hoje</Titulo>
      <p className="text-sm text-ink-muted">
        {formatShortDate(agora.data)} · todos os laboratórios
      </p>
      {aulas.length > 0 ? (
        <Card className="gap-0 px-4 py-1">
          <ul>
            {aulas.map((a) => (
              <li
                key={`${a.horario}-${a.labId}`}
                className="flex gap-3 border-t border-border py-3 first:border-t-0"
              >
                <span className="w-[52px] flex-none text-sm font-medium">
                  {inicioDoHorario(a.horario)}
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-medium">{a.disciplina}</p>
                  <p className="text-xs text-ink-muted">
                    {nomeDoLab(a.labId)} · {a.responsavel}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </Card>
      ) : (
        <Alert variant="info">
          <AlertDescription>Nenhuma aula marcada para hoje.</AlertDescription>
        </Alert>
      )}
    </>
  );
}

function AbaAvisos() {
  const avisos = useAvisosDoAluno();
  return (
    <>
      <Titulo>Avisos</Titulo>
      <ul className="flex flex-col gap-3">
        {avisos.map((aviso) => (
          <li key={aviso.id}>
            <Alert variant={aviso.tipo} role="status">
              <AlertTitle>{aviso.titulo}</AlertTitle>
              <AlertDescription>{aviso.texto}</AlertDescription>
            </Alert>
          </li>
        ))}
      </ul>
    </>
  );
}

/** Versão celular (abaixo de 768px). A barra inferior troca de aba pela URL. */
export function AlunoCelular() {
  const aba = useSearchParams().get("aba");
  return (
    <div className="flex flex-col gap-4 pt-2">
      {aba === "labs" ? (
        <AbaLabs />
      ) : aba === "hoje" ? (
        <AbaHoje />
      ) : aba === "avisos" ? (
        <AbaAvisos />
      ) : (
        <AbaAgora />
      )}
    </div>
  );
}
