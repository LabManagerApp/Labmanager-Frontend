"use client";

import * as React from "react";
import { CalendarDays, Download } from "lucide-react";
import { toast } from "sonner";

import { SegmentedControl } from "@/components/segmented-control";
import { Kpi } from "@/components/stat";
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
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { baixarTexto } from "@/lib/download";
import {
  indicadoresDoRelatorio,
  montarCsv,
  NOMES_DOS_TURNOS,
  ocupacaoPorLaboratorio,
  type PeriodoDeRelatorio,
  type TurnoDoRelatorio,
} from "@/lib/domain/relatorios";
import { useLaboratorios, useRelatorios } from "@/lib/services";

import { GraficoDeOcupacaoPorLab, GraficoDeOcupacaoPorTurno } from "./graficos";

/** Relatórios de uso: indicadores, gráficos, tabelas e exportação em CSV. */
export function TelaRelatorios() {
  const laboratorios = useLaboratorios();
  const { periodos, relatorios } = useRelatorios();
  const [periodo, setPeriodo] = React.useState<PeriodoDeRelatorio>("semestre");
  const [turno, setTurno] = React.useState<TurnoDoRelatorio>("todos");

  const relatorio = relatorios[periodo];
  const ocupacao = ocupacaoPorLaboratorio(relatorio, turno, laboratorios);

  function exportarCsv() {
    baixarTexto(`${relatorio.arquivo}.csv`, montarCsv(relatorio, laboratorios));
    toast(`${relatorio.arquivo}.csv exportado`);
  }

  function exportarPdf() {
    toast(
      "A exportação em PDF ainda não está disponível nesta versão de demonstração.",
    );
  }

  return (
    <div className="flex flex-col gap-6 pt-4 md:pt-8">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
        <div>
          <h1 className="text-page-title">Relatórios</h1>
          <p className="mt-1 text-ink-muted" aria-live="polite">
            {relatorio.descricao}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="w-56">
            <label htmlFor="periodo" className="sr-only">
              Período
            </label>
            <Select
              value={periodo}
              onValueChange={(v) => setPeriodo(v as PeriodoDeRelatorio)}
            >
              <SelectTrigger id="periodo">
                <CalendarDays aria-hidden="true" className="text-ink-muted" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {periodos.map((p) => (
                  <SelectItem key={p} value={p}>
                    {relatorios[p].rotulo}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button
            variant="outline"
            size="lg"
            className="h-11"
            onClick={exportarCsv}
          >
            <Download aria-hidden="true" />
            CSV
            <span className="sr-only"> (exportar relatório)</span>
          </Button>
          <Button
            variant="outline"
            size="lg"
            className="h-11"
            onClick={exportarPdf}
          >
            <Download aria-hidden="true" />
            PDF
            <span className="sr-only"> (exportar relatório)</span>
          </Button>
        </div>
      </div>

      <div
        className="grid grid-cols-2 gap-x-8 gap-y-6 sm:flex sm:flex-wrap sm:gap-x-14"
        aria-live="polite"
      >
        {indicadoresDoRelatorio(relatorio).map((i) => (
          <Kpi
            key={i.rotulo}
            value={i.valor}
            unit={i.unidade}
            label={i.rotulo}
            detail={i.detalhe}
          />
        ))}
      </div>

      <div className="flex flex-wrap items-start gap-4">
        <Card className="min-w-0 flex-[1.4_1_480px]">
          <CardHeader>
            <CardTitle>Ocupação por laboratório</CardTitle>
            <SegmentedControl
              aria-label="Turno"
              options={[
                { value: "todos", label: "Todos os turnos" },
                { value: "noturno", label: "Noturno" },
              ]}
              value={turno}
              onValueChange={setTurno}
            />
          </CardHeader>
          <GraficoDeOcupacaoPorLab
            dados={ocupacao}
            legenda={`Ocupação por laboratório, ${relatorio.rotulo}`}
          />
          <p className="text-body-sm text-ink-muted">
            {turno === "noturno"
              ? "Só o turno da noite, das 18h45 às 22h15."
              : "Média dos dois turnos. O Lab 06 ficou em manutenção de 9 a 13 nov."}
          </p>
        </Card>

        <Card className="min-w-0 flex-[1_1_380px]">
          <CardHeader>
            <CardTitle>Disciplinas com maior demanda</CardTitle>
          </CardHeader>
          <Tabela aria-label="Disciplinas com maior demanda">
            <TabelaCabecalho>
              <tr>
                <TabelaTitulo>Disciplina</TabelaTitulo>
                <TabelaTitulo>Horas reservadas</TabelaTitulo>
                <TabelaTitulo>Turmas</TabelaTitulo>
              </tr>
            </TabelaCabecalho>
            <TabelaCorpo>
              {relatorio.demanda.map((d) => (
                <TabelaLinha key={d.disciplina}>
                  <TabelaCelula>
                    <Principal titulo={d.disciplina} detalhe={d.curso} />
                  </TabelaCelula>
                  <TabelaCelula rotulo="Horas reservadas">
                    {d.horas} h
                  </TabelaCelula>
                  <TabelaCelula rotulo="Turmas">{d.turmas}</TabelaCelula>
                </TabelaLinha>
              ))}
            </TabelaCorpo>
          </Tabela>
        </Card>
      </div>

      <div className="flex flex-wrap items-start gap-4">
        <Card className="min-w-0 flex-[1.4_1_480px]">
          <CardHeader>
            <CardTitle>Solicitações por professor</CardTitle>
          </CardHeader>
          <Tabela aria-label="Solicitações por professor">
            <TabelaCabecalho>
              <tr>
                <TabelaTitulo>Professor</TabelaTitulo>
                <TabelaTitulo>Solicitações</TabelaTitulo>
                <TabelaTitulo>Aprovadas</TabelaTitulo>
                <TabelaTitulo>Negadas</TabelaTitulo>
              </tr>
            </TabelaCabecalho>
            <TabelaCorpo>
              {relatorio.professores.map((p) => (
                <TabelaLinha key={p.nome}>
                  <TabelaCelula>
                    <Principal titulo={p.nome} />
                  </TabelaCelula>
                  <TabelaCelula rotulo="Solicitações">
                    {p.solicitacoes}
                  </TabelaCelula>
                  <TabelaCelula rotulo="Aprovadas">{p.aprovadas}</TabelaCelula>
                  <TabelaCelula rotulo="Negadas">{p.negadas}</TabelaCelula>
                </TabelaLinha>
              ))}
            </TabelaCorpo>
          </Tabela>
        </Card>

        <Card className="min-w-0 flex-[1_1_380px]">
          <CardHeader>
            <CardTitle>Ocupação por turno</CardTitle>
          </CardHeader>
          <GraficoDeOcupacaoPorTurno
            dados={NOMES_DOS_TURNOS.map((turnoNome, i) => ({
              turno: turnoNome,
              percentual: relatorio.ocupacaoPorTurno[i],
            }))}
            legenda={`Ocupação por turno, ${relatorio.rotulo}`}
          />
          <p className="text-body-sm text-ink-muted">
            O pico de ocupação é das 18h45 às 20h25, de segunda a quinta.
          </p>
        </Card>
      </div>
    </div>
  );
}
