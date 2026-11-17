"use client";

import { Bar, BarChart, Cell, LabelList, XAxis, YAxis } from "recharts";

import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import {
  type FaixaDaOcupacao,
  type OcupacaoDoLaboratorio,
} from "@/lib/domain/relatorios";

/*
 * Gráficos de barras dos relatórios. Cada barra traz o valor escrito ao lado,
 * então a leitura não depende só da cor, e uma tabela escondida repete os
 * números para leitor de tela.
 */
const CONFIG: ChartConfig = {
  percentual: { label: "Ocupação (%)", color: "var(--brand)" },
};

const COR_DA_FAIXA: Record<FaixaDaOcupacao, string> = {
  alta: "var(--brand)",
  media: "var(--chart-mid)",
  baixa: "var(--brand-soft)",
};

const ROTULO_DA_BARRA = {
  className: "fill-ink text-xs",
  formatter: (v: unknown) => `${v}%`,
} as const;

function TabelaParaLeitorDeTela({
  legenda,
  colunas,
  linhas,
}: {
  legenda: string;
  colunas: [string, string];
  linhas: [string, string][];
}) {
  return (
    <div className="sr-only">
      <table>
        <caption>{legenda}</caption>
        <thead>
          <tr>
            <th scope="col">{colunas[0]}</th>
            <th scope="col">{colunas[1]}</th>
          </tr>
        </thead>
        <tbody>
          {linhas.map(([a, b]) => (
            <tr key={a}>
              <th scope="row">{a}</th>
              <td>{b}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Ocupação de cada laboratório, em barras horizontais, do mais para o menos ocupado. */
export function GraficoDeOcupacaoPorLab({
  dados,
  legenda,
}: {
  dados: OcupacaoDoLaboratorio[];
  legenda: string;
}) {
  return (
    <figure className="flex flex-col gap-2">
      <ChartContainer
        config={CONFIG}
        className="aspect-auto h-[320px] w-full"
        aria-hidden="true"
      >
        <BarChart
          accessibilityLayer={false}
          data={dados}
          layout="vertical"
          margin={{ top: 4, right: 44, bottom: 4, left: 0 }}
          barCategoryGap={8}
        >
          <YAxis
            type="category"
            dataKey="nome"
            tickLine={false}
            axisLine={false}
            width={56}
            tick={{ fontSize: 13 }}
          />
          <XAxis type="number" domain={[0, 100]} hide />
          <ChartTooltip
            cursor={false}
            content={<ChartTooltipContent hideLabel />}
          />
          <Bar dataKey="percentual" radius={4} isAnimationActive={false}>
            {dados.map((d) => (
              <Cell key={d.labId} fill={COR_DA_FAIXA[d.faixa]} />
            ))}
            <LabelList
              dataKey="percentual"
              position="right"
              {...ROTULO_DA_BARRA}
            />
          </Bar>
        </BarChart>
      </ChartContainer>
      <TabelaParaLeitorDeTela
        legenda={legenda}
        colunas={["Laboratório", "Ocupação"]}
        linhas={dados.map((d) => [d.nome, `${d.percentual}%`])}
      />
    </figure>
  );
}

/** Ocupação de manhã, tarde e noite, em colunas. */
export function GraficoDeOcupacaoPorTurno({
  dados,
  legenda,
}: {
  dados: { turno: string; percentual: number }[];
  legenda: string;
}) {
  return (
    <figure className="flex flex-col gap-2">
      <ChartContainer
        config={CONFIG}
        className="aspect-auto h-[220px] w-full"
        aria-hidden="true"
      >
        <BarChart
          accessibilityLayer={false}
          data={dados}
          margin={{ top: 22, right: 8, bottom: 0, left: 8 }}
        >
          <XAxis
            dataKey="turno"
            tickLine={false}
            axisLine={false}
            tick={{ fontSize: 13 }}
          />
          <YAxis domain={[0, 100]} hide />
          <ChartTooltip
            cursor={false}
            content={<ChartTooltipContent hideLabel />}
          />
          <Bar
            dataKey="percentual"
            radius={6}
            maxBarSize={72}
            isAnimationActive={false}
          >
            {dados.map((d) => (
              <Cell
                key={d.turno}
                fill={d.percentual > 80 ? "var(--brand)" : "var(--brand-soft)"}
              />
            ))}
            <LabelList
              dataKey="percentual"
              position="top"
              {...ROTULO_DA_BARRA}
            />
          </Bar>
        </BarChart>
      </ChartContainer>
      <TabelaParaLeitorDeTela
        legenda={legenda}
        colunas={["Turno", "Ocupação"]}
        linhas={dados.map((d) => [d.turno, `${d.percentual}%`])}
      />
    </figure>
  );
}
