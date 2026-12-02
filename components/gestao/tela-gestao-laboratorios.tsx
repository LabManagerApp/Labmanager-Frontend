"use client";

import * as React from "react";
import Link from "next/link";
import { Plus, Search } from "lucide-react";
import { toast } from "sonner";
import { cn } from "cn";

import { Campo, InputComIcone } from "@/components/campo";
import { AbasDaGestao } from "@/components/gestao/abas-da-gestao";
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
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { ANDARES, localDoLaboratorio, nomeDoAndar } from "@/lib/domain/local";
import { formatShortDate } from "@/lib/date";
import { emManutencao } from "@/lib/domain/agenda";
import {
  CAPACIDADE_MAXIMA,
  formularioDoLaboratorio,
  formularioVazio,
  laboratoriosEmOrdem,
  listaDeSoftwares,
  type ErrosDoLaboratorio,
  type FormularioDeLaboratorio,
} from "@/lib/domain/gestao-laboratorios";
import type { Laboratorio } from "@/lib/domain/tipos";
import { useAcoes, useAgora, useLaboratorios } from "@/lib/services";

/** Situação do laboratório na data de hoje, para a coluna da lista. */
function situacao(lab: Laboratorio, hoje: string) {
  if (emManutencao(lab, hoje)) {
    return { status: "manutencao" as const, texto: "Em manutenção" };
  }
  if (lab.manutencao && lab.manutencao.inicio > hoje) {
    return {
      status: "pendente" as const,
      texto: `Manutenção em ${formatShortDate(lab.manutencao.inicio)}`,
    };
  }
  return { status: "livre" as const, texto: "Em uso" };
}

/**
 * Gestão de laboratórios: lista com busca e um formulário ao lado para
 * cadastrar um laboratório novo ou editar um existente. Só o administrador
 * abre esta tela (o proxy bloqueia os outros perfis).
 */
export function TelaGestaoLaboratorios() {
  const laboratorios = laboratoriosEmOrdem(useLaboratorios());
  const agora = useAgora();
  const acoes = useAcoes("admin");

  const [busca, setBusca] = React.useState("");
  const [form, setForm] = React.useState<FormularioDeLaboratorio>(() =>
    laboratorios[0]
      ? formularioDoLaboratorio(laboratorios[0])
      : formularioVazio(),
  );
  const [erros, setErros] = React.useState<ErrosDoLaboratorio>({});
  const tituloRef = React.useRef<HTMLHeadingElement>(null);

  const termo = busca.trim().toLowerCase();
  const lista = laboratorios.filter(
    (l) =>
      !termo ||
      `${l.nome} ${localDoLaboratorio(l)} ${l.softwares.join(" ")}`
        .toLowerCase()
        .includes(termo),
  );
  const editando = laboratorios.find((l) => l.id === form.id);

  function abrir(novo: FormularioDeLaboratorio) {
    setForm(novo);
    setErros({});
    tituloRef.current?.focus();
  }

  function mudar(mudancas: Partial<FormularioDeLaboratorio>) {
    setForm((f) => ({ ...f, ...mudancas }));
    // O erro de um campo some assim que a pessoa mexe nele.
    setErros((e) => {
      const resto = { ...e };
      for (const campo of Object.keys(mudancas))
        delete resto[campo as keyof FormularioDeLaboratorio];
      return resto;
    });
  }

  function salvar(evento: React.FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const resultado = acoes.salvarLaboratorio(form);
    if (!resultado.ok) {
      setErros(resultado.erros);
      toast("Confira os campos destacados");
      return;
    }
    toast(
      editando
        ? `${resultado.laboratorio.nome} atualizado`
        : `${resultado.laboratorio.nome} cadastrado`,
    );
    setForm(formularioDoLaboratorio(resultado.laboratorio));
    setErros({});
  }

  const softwares = listaDeSoftwares(form.softwares);

  return (
    <div className="flex flex-col gap-6 pt-4 md:pt-8">
      <AbasDaGestao />
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-page-title">Gestão de laboratórios</h1>
          <p className="mt-1 text-ink-muted">
            Cadastre laboratórios, atualize recursos e agende manutenções.
          </p>
        </div>
        <Button onClick={() => abrir(formularioVazio())}>
          <Plus aria-hidden="true" />
          Novo laboratório
        </Button>
      </div>

      <div className="flex flex-wrap items-start gap-4">
        <Card className="min-w-0 flex-[1.4_1_560px]">
          <CardHeader>
            <CardTitle>Laboratórios</CardTitle>
          </CardHeader>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="busca-labs" className="text-label text-ink-muted">
              Buscar
            </label>
            <InputComIcone
              id="busca-labs"
              type="search"
              icone={Search}
              placeholder="Nome, sala ou software"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
            />
          </div>

          {lista.length > 0 ? (
            <Tabela aria-label="Laboratórios cadastrados">
              <TabelaCabecalho>
                <tr>
                  <TabelaTitulo>Laboratório</TabelaTitulo>
                  <TabelaTitulo>Lugares</TabelaTitulo>
                  <TabelaTitulo>Recursos</TabelaTitulo>
                  <TabelaTitulo>Situação</TabelaTitulo>
                  <TabelaTitulo>
                    <span className="sr-only">Ações</span>
                  </TabelaTitulo>
                </tr>
              </TabelaCabecalho>
              <TabelaCorpo>
                {lista.map((lab) => {
                  const aberto = lab.id === form.id;
                  const s = situacao(lab, agora.data);
                  return (
                    <TabelaLinha
                      key={lab.id}
                      className={cn(
                        aberto && "bg-brand-softer max-md:border-brand",
                      )}
                    >
                      <TabelaCelula>
                        <Principal
                          titulo={lab.nome}
                          detalhe={localDoLaboratorio(lab)}
                        />
                      </TabelaCelula>
                      <TabelaCelula rotulo="Lugares">
                        {lab.capacidade}
                      </TabelaCelula>
                      <TabelaCelula rotulo="Recursos">
                        {[
                          lab.projetor ? "Projetor" : null,
                          `${lab.softwares.length} ${lab.softwares.length === 1 ? "software" : "softwares"}`,
                        ]
                          .filter(Boolean)
                          .join(" · ")}
                      </TabelaCelula>
                      <TabelaCelula rotulo="Situação">
                        <StatusBadge status={s.status}>{s.texto}</StatusBadge>
                      </TabelaCelula>
                      <TabelaCelula className="md:text-right">
                        <Button
                          size="sm"
                          variant={aberto ? "default" : "outline"}
                          aria-pressed={aberto}
                          onClick={() => abrir(formularioDoLaboratorio(lab))}
                        >
                          {aberto ? "Aberto" : "Editar"}
                          <span className="sr-only"> {lab.nome}</span>
                        </Button>
                      </TabelaCelula>
                    </TabelaLinha>
                  );
                })}
              </TabelaCorpo>
            </Tabela>
          ) : (
            <p className="py-6 text-center text-ink-muted">
              Nenhum laboratório encontrado.
            </p>
          )}

          <p className="text-body-sm text-ink-muted" aria-live="polite">
            {lista.length} de {laboratorios.length} laboratórios
          </p>
        </Card>

        <Card
          className="min-w-0 flex-[1_1_380px]"
          aria-label="Cadastro do laboratório"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2
              ref={tituloRef}
              tabIndex={-1}
              className="text-card-title outline-none"
            >
              {editando ? `Editar ${editando.nome}` : "Novo laboratório"}
            </h2>
            {editando ? (
              <Link
                href={`/laboratorios/${editando.id}`}
                className="rounded-sm text-sm font-medium text-brand outline-none hover:underline focus-visible:ring-3 focus-visible:ring-brand-soft"
              >
                Ver agenda
              </Link>
            ) : null}
          </div>

          <form noValidate onSubmit={salvar} className="flex flex-col gap-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Campo rotulo="Nome" htmlFor="lab-nome" erro={erros.nome}>
                <Input
                  id="lab-nome"
                  placeholder="Lab 09"
                  value={form.nome}
                  aria-invalid={!!erros.nome || undefined}
                  onChange={(e) => mudar({ nome: e.target.value })}
                />
              </Campo>
              <Campo
                rotulo="Capacidade (lugares)"
                htmlFor="lab-capacidade"
                erro={erros.capacidade}
              >
                <Input
                  id="lab-capacidade"
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={CAPACIDADE_MAXIMA}
                  value={form.capacidade}
                  aria-invalid={!!erros.capacidade || undefined}
                  onChange={(e) => mudar({ capacidade: e.target.value })}
                />
              </Campo>
              <Campo rotulo="Andar" htmlFor="lab-andar" erro={erros.andar}>
                <Select
                  value={form.andar}
                  onValueChange={(andar) => mudar({ andar })}
                >
                  <SelectTrigger
                    id="lab-andar"
                    aria-invalid={!!erros.andar || undefined}
                  >
                    <SelectValue placeholder="Escolha" />
                  </SelectTrigger>
                  <SelectContent>
                    {ANDARES.map((a) => (
                      <SelectItem key={a} value={String(a)}>
                        {nomeDoAndar(a)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Campo>
              <Campo
                rotulo="Número da sala"
                htmlFor="lab-sala"
                erro={erros.sala}
              >
                <Input
                  id="lab-sala"
                  inputMode="numeric"
                  placeholder={`${form.andar || 2}01`}
                  value={form.sala}
                  aria-invalid={!!erros.sala || undefined}
                  onChange={(e) => mudar({ sala: e.target.value })}
                />
              </Campo>
              <Campo
                rotulo="Computadores (opcional)"
                htmlFor="lab-computadores"
              >
                <Input
                  id="lab-computadores"
                  placeholder="40 · Windows 11 e Linux"
                  value={form.computadores}
                  onChange={(e) => mudar({ computadores: e.target.value })}
                />
              </Campo>
            </div>

            <Campo
              rotulo="Softwares instalados"
              htmlFor="lab-softwares"
              dica={
                softwares.length > 0
                  ? `${softwares.length} ${softwares.length === 1 ? "software" : "softwares"}: ${softwares.join(", ")}`
                  : "Separe por vírgula: VS Code, Git, Docker"
              }
            >
              <Input
                id="lab-softwares"
                value={form.softwares}
                onChange={(e) => mudar({ softwares: e.target.value })}
              />
            </Campo>

            <label className="flex w-fit cursor-pointer items-center gap-2 text-sm">
              <Checkbox
                checked={form.projetor}
                onCheckedChange={(v) => mudar({ projetor: v === true })}
              />
              Tem projetor
            </label>

            <Campo rotulo="Observações (opcional)" htmlFor="lab-observacoes">
              <Textarea
                id="lab-observacoes"
                placeholder="Ar-condicionado, acessibilidade, quadro…"
                value={form.observacoes}
                onChange={(e) => mudar({ observacoes: e.target.value })}
              />
            </Campo>

            <fieldset className="flex flex-col gap-3 rounded-md border border-border p-3">
              <legend className="px-1 text-label text-ink-muted">
                Manutenção
              </legend>
              <label className="flex w-fit cursor-pointer items-center gap-2 text-sm">
                <Checkbox
                  checked={form.emManutencao}
                  onCheckedChange={(v) => mudar({ emManutencao: v === true })}
                />
                Fechar o laboratório para manutenção
              </label>
              {form.emManutencao ? (
                <div className="grid gap-4 sm:grid-cols-2">
                  <Campo
                    rotulo="De"
                    htmlFor="lab-manutencao-inicio"
                    erro={erros.manutencaoInicio}
                  >
                    <Input
                      id="lab-manutencao-inicio"
                      type="date"
                      value={form.manutencaoInicio}
                      aria-invalid={!!erros.manutencaoInicio || undefined}
                      onChange={(e) =>
                        mudar({ manutencaoInicio: e.target.value })
                      }
                    />
                  </Campo>
                  <Campo
                    rotulo="Até"
                    htmlFor="lab-manutencao-fim"
                    erro={erros.manutencaoFim}
                  >
                    <Input
                      id="lab-manutencao-fim"
                      type="date"
                      value={form.manutencaoFim}
                      aria-invalid={!!erros.manutencaoFim || undefined}
                      onChange={(e) => mudar({ manutencaoFim: e.target.value })}
                    />
                  </Campo>
                </div>
              ) : null}
              <p className="text-body-sm text-ink-muted">
                Nesse período o laboratório aparece como “Em manutenção” para
                todos e não recebe reservas.
              </p>
            </fieldset>

            <div className="flex flex-wrap justify-end gap-3 border-t border-border pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() =>
                  abrir(
                    editando
                      ? formularioDoLaboratorio(editando)
                      : formularioVazio(),
                  )
                }
              >
                Descartar alterações
              </Button>
              <Button type="submit">
                {editando ? "Salvar alterações" : "Cadastrar laboratório"}
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}
