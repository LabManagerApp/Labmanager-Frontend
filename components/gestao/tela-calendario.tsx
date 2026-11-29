"use client";

import * as React from "react";
import { Info, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { Campo } from "@/components/campo";
import { AbasDaGestao } from "@/components/gestao/abas-da-gestao";
import { SegmentedControl } from "@/components/segmented-control";
import { StatusBadge } from "@/components/status-badge";
import {
  Principal,
  Tabela,
  TabelaCabecalho,
  TabelaCelula,
  TabelaCorpo,
  TabelaLinha,
  TabelaTitulo,
} from "@/components/tabela";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { formatDayMonth, formatShortDate, type DateKey } from "@/lib/date";
import {
  aulasAfetadas,
  diasSemAulaDosPeriodos,
  gradeAberta,
  periodosEmOrdem,
  periodoVazio,
  type ErrosDoPeriodo,
  type ErrosDoSemestre,
  type FormularioDePeriodo,
} from "@/lib/domain/calendario";
import type { PeriodoSemAula, Semestre } from "@/lib/domain/tipos";
import {
  useAcoes,
  useAgora,
  useDadosAgenda,
  usePeriodosSemAula,
  useSemestre,
} from "@/lib/services";

function textoDoPeriodo(p: Pick<PeriodoSemAula, "inicio" | "fim">) {
  return p.inicio === p.fim
    ? formatShortDate(p.inicio)
    : `${formatShortDate(p.inicio)} a ${formatShortDate(p.fim)}`;
}

/**
 * Calendário do semestre (RF-007): datas do semestre, prazo para pedir
 * grade e os feriados e recessos, que tiram as aulas da grade.
 */
export function TelaCalendario() {
  const semestre = useSemestre();
  return (
    <div className="flex flex-col gap-6 pt-4 md:pt-8">
      <AbasDaGestao />
      <div>
        <h1 className="text-page-title">Calendário do semestre</h1>
        <p className="mt-1 text-ink-muted">
          Defina o semestre, o prazo para pedir grade e os dias sem aula.
        </p>
      </div>
      <div className="flex flex-wrap items-start gap-4">
        {/* A chave recria o formulário quando o semestre salvo muda (inclusive
            quando o estado guardado no navegador termina de carregar). */}
        <CartaoDoSemestre
          key={`${semestre.nome}|${semestre.inicio}|${semestre.fim}|${semestre.prazoGrade}`}
          salvo={semestre}
        />
        <CartaoDosDiasSemAula />
      </div>
    </div>
  );
}

function CartaoDoSemestre({ salvo }: { salvo: Semestre }) {
  const agora = useAgora();
  const acoes = useAcoes("admin");
  const [form, setForm] = React.useState<Semestre>(salvo);
  const [erros, setErros] = React.useState<ErrosDoSemestre>({});

  function mudar(mudancas: Partial<Semestre>) {
    setForm((f) => ({ ...f, ...mudancas }));
    setErros({});
  }

  function salvar(evento: React.FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const resultado = acoes.salvarSemestre(form);
    setErros(resultado);
    toast(
      Object.keys(resultado).length === 0
        ? `Semestre ${form.nome.trim()} salvo`
        : "Confira os campos destacados",
    );
  }

  const aberta = gradeAberta(agora.data, salvo);

  return (
    <Card className="min-w-0 flex-[1_1_340px]">
      <CardHeader>
        <CardTitle>Semestre</CardTitle>
      </CardHeader>
      <form noValidate onSubmit={salvar} className="flex flex-col gap-4">
        <Campo rotulo="Nome" htmlFor="sem-nome" erro={erros.nome}>
          <Input
            id="sem-nome"
            value={form.nome}
            aria-invalid={!!erros.nome || undefined}
            onChange={(e) => mudar({ nome: e.target.value })}
          />
        </Campo>
        <div className="grid gap-4 sm:grid-cols-2">
          <Campo rotulo="Primeiro dia" htmlFor="sem-inicio" erro={erros.inicio}>
            <Input
              id="sem-inicio"
              type="date"
              value={form.inicio}
              aria-invalid={!!erros.inicio || undefined}
              onChange={(e) => mudar({ inicio: e.target.value as DateKey })}
            />
          </Campo>
          <Campo rotulo="Último dia" htmlFor="sem-fim" erro={erros.fim}>
            <Input
              id="sem-fim"
              type="date"
              value={form.fim}
              aria-invalid={!!erros.fim || undefined}
              onChange={(e) => mudar({ fim: e.target.value as DateKey })}
            />
          </Campo>
        </div>
        <Campo
          rotulo="Prazo para pedir grade"
          htmlFor="sem-prazo"
          erro={erros.prazoGrade}
          dica="Depois desta data, os professores só pedem reserva avulsa."
        >
          <Input
            id="sem-prazo"
            type="date"
            value={form.prazoGrade}
            aria-invalid={!!erros.prazoGrade || undefined}
            onChange={(e) => mudar({ prazoGrade: e.target.value as DateKey })}
          />
        </Campo>

        <Alert variant={aberta ? "success" : "warning"} icon={Info}>
          <AlertTitle>
            {aberta
              ? "Pedidos de grade abertos"
              : "Pedidos de grade encerrados"}
          </AlertTitle>
          <AlertDescription>
            {aberta
              ? `Os professores podem pedir grade até ${formatDayMonth(salvo.prazoGrade)}.`
              : `O prazo terminou em ${formatDayMonth(salvo.prazoGrade)}; só reserva avulsa.`}
          </AlertDescription>
        </Alert>

        <div className="flex justify-end border-t border-border pt-4">
          <Button type="submit">Salvar semestre</Button>
        </div>
      </form>
    </Card>
  );
}

function CartaoDosDiasSemAula() {
  const periodos = periodosEmOrdem(usePeriodosSemAula());
  const dados = useDadosAgenda();
  const acoes = useAcoes("admin");
  const [form, setForm] = React.useState<FormularioDePeriodo>(periodoVazio);
  const [erros, setErros] = React.useState<ErrosDoPeriodo>({});

  function mudar(mudancas: Partial<FormularioDePeriodo>) {
    setForm((f) => ({ ...f, ...mudancas }));
    setErros({});
  }

  // Quantas aulas já reservadas deixariam de acontecer (RF-007, EX-007b).
  const fim = form.fim || form.inicio;
  const afetadas =
    form.inicio && fim && fim >= form.inicio
      ? aulasAfetadas(dados, form.inicio as DateKey, fim as DateKey)
      : 0;
  const diasUteis =
    form.inicio && fim && fim >= form.inicio
      ? diasSemAulaDosPeriodos([
          {
            id: "",
            inicio: form.inicio as DateKey,
            fim: fim as DateKey,
            descricao: "",
            tipo: form.tipo,
          },
        ]).length
      : 0;

  function adicionar(evento: React.FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const resultado = acoes.adicionarPeriodoSemAula(form);
    setErros(resultado);
    if (Object.keys(resultado).length > 0) {
      toast("Confira os campos destacados");
      return;
    }
    toast(
      afetadas > 0
        ? `${form.descricao.trim()} cadastrado. ${afetadas} ${afetadas === 1 ? "aula saiu" : "aulas saíram"} da agenda.`
        : `${form.descricao.trim()} cadastrado`,
    );
    setForm(periodoVazio());
  }

  return (
    <Card className="min-w-0 flex-[1.4_1_480px]">
      <CardHeader>
        <CardTitle>Feriados e recessos</CardTitle>
      </CardHeader>

      {periodos.length > 0 ? (
        <Tabela aria-label="Feriados e recessos">
          <TabelaCabecalho>
            <tr>
              <TabelaTitulo>Quando</TabelaTitulo>
              <TabelaTitulo>Tipo</TabelaTitulo>
              <TabelaTitulo>
                <span className="sr-only">Ações</span>
              </TabelaTitulo>
            </tr>
          </TabelaCabecalho>
          <TabelaCorpo>
            {periodos.map((p) => (
              <TabelaLinha key={p.id}>
                <TabelaCelula>
                  <Principal titulo={p.descricao} detalhe={textoDoPeriodo(p)} />
                </TabelaCelula>
                <TabelaCelula rotulo="Tipo">
                  <StatusBadge
                    status={p.tipo === "feriado" ? "grade" : "avulsa"}
                  >
                    {p.tipo === "feriado" ? "Feriado" : "Recesso"}
                  </StatusBadge>
                </TabelaCelula>
                <TabelaCelula className="md:text-right">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      acoes.removerPeriodoSemAula(p.id);
                      toast(`${p.descricao} removido; o dia volta a ter aula`);
                    }}
                  >
                    <Trash2 aria-hidden="true" />
                    Remover
                    <span className="sr-only"> {p.descricao}</span>
                  </Button>
                </TabelaCelula>
              </TabelaLinha>
            ))}
          </TabelaCorpo>
        </Tabela>
      ) : (
        <p className="py-6 text-center text-ink-muted">
          Nenhum feriado ou recesso cadastrado.
        </p>
      )}

      <form
        noValidate
        onSubmit={adicionar}
        className="flex flex-col gap-4 rounded-md border border-border p-4"
        aria-labelledby="titulo-novo-periodo"
      >
        <h3 id="titulo-novo-periodo" className="text-subtitle">
          Adicionar dia sem aula
        </h3>
        <SegmentedControl
          aria-label="Tipo"
          options={[
            { value: "feriado", label: "Feriado" },
            { value: "recesso", label: "Recesso" },
          ]}
          value={form.tipo}
          onValueChange={(tipo) => mudar({ tipo })}
        />
        <Campo rotulo="Nome" htmlFor="per-descricao" erro={erros.descricao}>
          <Input
            id="per-descricao"
            placeholder={
              form.tipo === "feriado" ? "Carnaval" : "Recesso de julho"
            }
            value={form.descricao}
            aria-invalid={!!erros.descricao || undefined}
            onChange={(e) => mudar({ descricao: e.target.value })}
          />
        </Campo>
        <div className="grid gap-4 sm:grid-cols-2">
          <Campo rotulo="De" htmlFor="per-inicio" erro={erros.inicio}>
            <Input
              id="per-inicio"
              type="date"
              value={form.inicio}
              aria-invalid={!!erros.inicio || undefined}
              onChange={(e) => mudar({ inicio: e.target.value as DateKey })}
            />
          </Campo>
          <Campo
            rotulo="Até (opcional)"
            htmlFor="per-fim"
            erro={erros.fim}
            dica="Em branco para um dia só."
          >
            <Input
              id="per-fim"
              type="date"
              value={form.fim}
              aria-invalid={!!erros.fim || undefined}
              onChange={(e) => mudar({ fim: e.target.value as DateKey })}
            />
          </Campo>
        </div>

        {diasUteis > 0 ? (
          <Alert variant={afetadas > 0 ? "warning" : "info"} icon={Info}>
            <AlertDescription aria-live="polite">
              {diasUteis}{" "}
              {diasUteis === 1 ? "dia útil sem aula" : "dias úteis sem aula"}.{" "}
              {afetadas > 0
                ? `${afetadas} ${afetadas === 1 ? "aula já reservada cai" : "aulas já reservadas caem"} nesse período e ${afetadas === 1 ? "deixará" : "deixarão"} de acontecer.`
                : "Nenhuma aula reservada é afetada."}
            </AlertDescription>
          </Alert>
        ) : null}

        <div className="flex justify-end">
          <Button type="submit">Adicionar</Button>
        </div>
      </form>
    </Card>
  );
}
