"use client";

import * as React from "react";
import Link from "next/link";
import { Plus, Search } from "lucide-react";
import { cn } from "cn";

import { Campo, InputComIcone } from "@/components/campo";
import { LabCard } from "@/components/lab-card";
import { SegmentedControl } from "@/components/segmented-control";
import { StatusBadge, Chip } from "@/components/status-badge";
import {
  Principal,
  Tabela,
  TabelaCabecalho,
  TabelaCelula,
  TabelaCorpo,
  TabelaLinha,
  TabelaTitulo,
} from "@/components/tabela";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatShortDate } from "@/lib/date";
import { contarLivres } from "@/lib/domain/disponibilidade";
import { formatarHora } from "@/lib/domain/horarios";
import {
  CAPACIDADES_MINIMAS,
  filtrarLaboratorios,
  SEM_FILTROS,
  temFiltros,
  todosOsSoftwares,
  type FiltroDeLaboratorios,
} from "@/lib/domain/laboratorios";
import {
  useAgora,
  useLaboratorios,
  useStatusDosLaboratorios,
} from "@/lib/services";

function AcaoDeSolicitar({ pequeno = true }: { pequeno?: boolean }) {
  return (
    <Button asChild size={pequeno ? "sm" : "default"}>
      <Link href="/reservas/nova">Solicitar</Link>
    </Button>
  );
}

/**
 * Lista de laboratórios com filtros, em cards ou em tabela. Só o professor
 * pode pedir reserva; o administrador só consulta.
 */
export function TelaLaboratorios({
  podeSolicitar,
}: {
  podeSolicitar: boolean;
}) {
  const agora = useAgora();
  const laboratorios = useLaboratorios();
  const todos = useStatusDosLaboratorios(agora.data, agora.horario ?? 4);
  const [filtro, setFiltro] = React.useState<FiltroDeLaboratorios>(SEM_FILTROS);
  const [visao, setVisao] = React.useState<"cards" | "lista">("cards");

  const lista = filtrarLaboratorios(todos, filtro);
  const softwares = todosOsSoftwares(laboratorios);

  function alternarSoftware(nome: string) {
    setFiltro((f) => ({
      ...f,
      softwares: f.softwares.includes(nome)
        ? f.softwares.filter((s) => s !== nome)
        : [...f.softwares, nome],
    }));
  }

  return (
    <div className="flex flex-col gap-6 pt-4 md:pt-8">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
        <div>
          <h1 className="text-page-title">Laboratórios</h1>
          <p className="mt-1 text-ink-muted" aria-live="polite">
            {lista.length} de {laboratorios.length} laboratórios ·{" "}
            {contarLivres(lista)} livres agora ({formatShortDate(agora.data)} ·{" "}
            {formatarHora(agora.hora)})
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <SegmentedControl
            aria-label="Forma de exibição"
            options={[
              { value: "cards", label: "Cards" },
              { value: "lista", label: "Lista" },
            ]}
            value={visao}
            onValueChange={setVisao}
          />
          {podeSolicitar ? (
            <Button asChild variant="brand" size="lg" className="h-11">
              <Link href="/reservas/nova">
                <Plus aria-hidden="true" />
                Nova reserva
              </Link>
            </Button>
          ) : null}
        </div>
      </div>

      <Card aria-label="Filtros">
        <div className="flex flex-wrap items-end gap-4">
          <div className="flex min-w-0 flex-[2_1_280px] flex-col gap-1.5">
            <label htmlFor="busca-labs" className="text-label text-ink-muted">
              Buscar
            </label>
            <InputComIcone
              id="busca-labs"
              type="search"
              icone={Search}
              placeholder="Nome, bloco ou software"
              value={filtro.busca}
              onChange={(e) => setFiltro({ ...filtro, busca: e.target.value })}
            />
          </div>

          <Campo
            rotulo="Capacidade mínima"
            htmlFor="filtro-capacidade"
            className="flex-[1_1_180px]"
          >
            <Select
              value={String(filtro.capacidadeMinima)}
              onValueChange={(v) =>
                setFiltro({ ...filtro, capacidadeMinima: Number(v) })
              }
            >
              <SelectTrigger id="filtro-capacidade">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CAPACIDADES_MINIMAS.map((c) => (
                  <SelectItem key={c} value={String(c)}>
                    {c === 0 ? "Qualquer" : `${c} lugares ou mais`}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Campo>

          <Campo
            rotulo="Projetor"
            htmlFor="filtro-projetor"
            className="flex-[1_1_160px]"
          >
            <Select
              value={filtro.projetor}
              onValueChange={(projetor) =>
                setFiltro({
                  ...filtro,
                  projetor: projetor as FiltroDeLaboratorios["projetor"],
                })
              }
            >
              <SelectTrigger id="filtro-projetor">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">Tanto faz</SelectItem>
                <SelectItem value="com">Com projetor</SelectItem>
                <SelectItem value="sem">Sem projetor</SelectItem>
              </SelectContent>
            </Select>
          </Campo>

          <Campo
            rotulo="Disponibilidade agora"
            htmlFor="filtro-disponibilidade"
            className="flex-[1_1_180px]"
          >
            <Select
              value={filtro.disponibilidade}
              onValueChange={(disponibilidade) =>
                setFiltro({
                  ...filtro,
                  disponibilidade:
                    disponibilidade as FiltroDeLaboratorios["disponibilidade"],
                })
              }
            >
              <SelectTrigger id="filtro-disponibilidade">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todas">Qualquer</SelectItem>
                <SelectItem value="livres">Livres agora</SelectItem>
                <SelectItem value="ocupados">Ocupados agora</SelectItem>
              </SelectContent>
            </Select>
          </Campo>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span
            id="rotulo-softwares"
            className="mr-1 text-label text-ink-muted"
          >
            Softwares
          </span>
          <ul aria-labelledby="rotulo-softwares" className="contents">
            {softwares.map((nome) => {
              const ativo = filtro.softwares.includes(nome);
              return (
                <li key={nome}>
                  <button
                    type="button"
                    aria-pressed={ativo}
                    onClick={() => alternarSoftware(nome)}
                    className={cn(
                      "inline-flex h-8 items-center rounded-sm px-3 text-xs whitespace-nowrap outline-none focus-visible:ring-3 focus-visible:ring-brand-soft",
                      ativo
                        ? "bg-ink text-on-ink"
                        : "bg-surface-muted text-ink-muted hover:text-ink",
                    )}
                  >
                    {nome}
                  </button>
                </li>
              );
            })}
          </ul>
          {temFiltros(filtro) ? (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setFiltro(SEM_FILTROS)}
            >
              Limpar filtros
            </Button>
          ) : null}
        </div>
      </Card>

      {lista.length === 0 ? (
        <Card className="items-center gap-2 px-6 py-12 text-center">
          <Search aria-hidden="true" className="size-6 text-ink-muted" />
          <h2 className="text-subtitle">
            Nenhum laboratório com esses filtros
          </h2>
          <p className="text-ink-muted">
            Diminua a capacidade mínima ou tire algum software da lista.
          </p>
          <Button variant="outline" onClick={() => setFiltro(SEM_FILTROS)}>
            Limpar filtros
          </Button>
        </Card>
      ) : visao === "cards" ? (
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-4">
          {lista.map(({ lab, status }) => (
            <li key={lab.id} className="flex">
              <LabCard
                className="flex-1"
                name={lab.nome}
                capacity={lab.capacidade}
                location={lab.local}
                hasProjector={lab.projetor}
                software={lab.softwares}
                availability={{ state: status.estado, detail: status.detalhe }}
                href={`/laboratorios/${lab.id}`}
                actions={
                  <>
                    <Button asChild variant="outline" size="sm">
                      <Link href={`/laboratorios/${lab.id}`}>Ver agenda</Link>
                    </Button>
                    {podeSolicitar ? <AcaoDeSolicitar /> : null}
                  </>
                }
              />
            </li>
          ))}
        </ul>
      ) : (
        <Card>
          <Tabela aria-label="Laboratórios">
            <TabelaCabecalho>
              <tr>
                <TabelaTitulo>Laboratório</TabelaTitulo>
                <TabelaTitulo>Capacidade</TabelaTitulo>
                <TabelaTitulo>Projetor</TabelaTitulo>
                <TabelaTitulo>Softwares</TabelaTitulo>
                <TabelaTitulo>Agora</TabelaTitulo>
                <TabelaTitulo>
                  <span className="sr-only">Ações</span>
                </TabelaTitulo>
              </tr>
            </TabelaCabecalho>
            <TabelaCorpo>
              {lista.map(({ lab, status }) => (
                <TabelaLinha key={lab.id}>
                  <TabelaCelula>
                    <Principal
                      titulo={
                        <Link
                          href={`/laboratorios/${lab.id}`}
                          className="rounded-sm outline-none hover:underline focus-visible:ring-3 focus-visible:ring-brand-soft"
                        >
                          {lab.nome}
                        </Link>
                      }
                      detalhe={lab.local}
                    />
                  </TabelaCelula>
                  <TabelaCelula rotulo="Capacidade">
                    {lab.capacidade} lugares
                  </TabelaCelula>
                  <TabelaCelula rotulo="Projetor">
                    {lab.projetor ? "Sim" : "Não"}
                  </TabelaCelula>
                  <TabelaCelula rotulo="Softwares" className="md:max-w-[260px]">
                    <span className="flex flex-wrap gap-1.5 max-md:justify-end">
                      {lab.softwares.map((s) => (
                        <Chip key={s}>{s}</Chip>
                      ))}
                    </span>
                  </TabelaCelula>
                  <TabelaCelula rotulo="Agora">
                    <StatusBadge status={status.estado} />
                  </TabelaCelula>
                  <TabelaCelula className="md:text-right">
                    {podeSolicitar ? (
                      <AcaoDeSolicitar />
                    ) : (
                      <Button asChild variant="outline" size="sm">
                        <Link href={`/laboratorios/${lab.id}`}>Ver agenda</Link>
                      </Button>
                    )}
                  </TabelaCelula>
                </TabelaLinha>
              ))}
            </TabelaCorpo>
          </Tabela>
        </Card>
      )}
    </div>
  );
}
