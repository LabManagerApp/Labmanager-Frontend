"use client";

import * as React from "react";
import { Lock, Plus, Search } from "lucide-react";
import { toast } from "sonner";
import { cn } from "cn";

import { iniciais } from "@/components/app/navegacao";
import { Campo, InputComIcone } from "@/components/campo";
import { AbasDaGestao } from "@/components/gestao/abas-da-gestao";
import { StatusBadge, type Status } from "@/components/status-badge";
import {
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
import { NOME_DO_PERFIL, PERFIS } from "@/lib/domain/acesso";
import {
  DOMINIO_INSTITUCIONAL,
  filtrarUsuarios,
  formularioDoUsuario,
  usuarioVazio,
  type ErrosDoUsuario,
  type FiltroDeUsuarios,
  type FormularioDeUsuario,
} from "@/lib/domain/gestao-usuarios";
import type { Perfil } from "@/lib/domain/tipos";
import { useAcoes, useIdsDeDemonstracao, useUsuarios } from "@/lib/services";

/** Cor do selo de cada perfil (sempre com o nome escrito). */
const SELO_DO_PERFIL: Record<Perfil, Status> = {
  aluno: "avulsa",
  professor: "grade",
  coordenador: "livre",
  admin: "ocupado",
};

/**
 * Gestão de usuários: lista com busca e filtro por perfil e, ao lado, o
 * formulário de cadastro e edição. Só o administrador abre esta tela.
 */
export function TelaUsuarios() {
  const usuarios = useUsuarios();
  const protegidos = useIdsDeDemonstracao();
  const acoes = useAcoes("admin");

  const [filtro, setFiltro] = React.useState<FiltroDeUsuarios>({
    busca: "",
    perfil: "todos",
  });
  const [form, setForm] = React.useState<FormularioDeUsuario>(usuarioVazio);
  const [erros, setErros] = React.useState<ErrosDoUsuario>({});
  const tituloRef = React.useRef<HTMLHeadingElement>(null);

  const lista = filtrarUsuarios(usuarios, filtro);
  const editando = usuarios.find((u) => u.id === form.id);
  const protegido = !!editando && protegidos.includes(editando.id);

  function abrir(novo: FormularioDeUsuario) {
    setForm(novo);
    setErros({});
    tituloRef.current?.focus();
  }

  function mudar(mudancas: Partial<FormularioDeUsuario>) {
    setForm((f) => ({ ...f, ...mudancas }));
    setErros((e) => {
      const resto = { ...e };
      for (const campo of Object.keys(mudancas))
        delete resto[campo as keyof FormularioDeUsuario];
      return resto;
    });
  }

  function salvar(evento: React.FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const resultado = acoes.salvarUsuario(form);
    if (!resultado.ok) {
      setErros(resultado.erros);
      toast("Confira os campos destacados");
      return;
    }
    toast(
      editando
        ? `${resultado.usuario.nome} atualizado`
        : `${resultado.usuario.nome} cadastrado como ${NOME_DO_PERFIL[resultado.usuario.perfil].toLowerCase()}`,
    );
    setForm(formularioDoUsuario(resultado.usuario));
    setErros({});
  }

  return (
    <div className="flex flex-col gap-6 pt-4 md:pt-8">
      <AbasDaGestao />
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-page-title">Usuários</h1>
          <p className="mt-1 text-ink-muted">
            Cadastre pessoas, defina o perfil de acesso e desative quem saiu.
          </p>
        </div>
        <Button onClick={() => abrir(usuarioVazio())}>
          <Plus aria-hidden="true" />
          Novo usuário
        </Button>
      </div>

      <div className="flex flex-wrap items-start gap-4">
        <Card className="min-w-0 flex-[1.4_1_560px]">
          <CardHeader>
            <CardTitle>Pessoas com acesso</CardTitle>
          </CardHeader>

          <div className="flex flex-wrap items-end gap-4">
            <div className="flex min-w-0 flex-[2_1_240px] flex-col gap-1.5">
              <label
                htmlFor="busca-usuarios"
                className="text-label text-ink-muted"
              >
                Buscar
              </label>
              <InputComIcone
                id="busca-usuarios"
                type="search"
                icone={Search}
                placeholder="Nome ou e-mail"
                value={filtro.busca}
                onChange={(e) =>
                  setFiltro({ ...filtro, busca: e.target.value })
                }
              />
            </div>
            <Campo
              rotulo="Perfil"
              htmlFor="filtro-perfil"
              className="flex-[1_1_160px]"
            >
              <Select
                value={filtro.perfil}
                onValueChange={(perfil) =>
                  setFiltro({
                    ...filtro,
                    perfil: perfil as FiltroDeUsuarios["perfil"],
                  })
                }
              >
                <SelectTrigger id="filtro-perfil">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="todos">Todos</SelectItem>
                  {PERFIS.map((p) => (
                    <SelectItem key={p} value={p}>
                      {NOME_DO_PERFIL[p]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Campo>
          </div>

          {lista.length > 0 ? (
            <Tabela aria-label="Usuários">
              <TabelaCabecalho>
                <tr>
                  <TabelaTitulo>Nome</TabelaTitulo>
                  <TabelaTitulo>Perfil</TabelaTitulo>
                  <TabelaTitulo>Acesso</TabelaTitulo>
                  <TabelaTitulo>
                    <span className="sr-only">Ações</span>
                  </TabelaTitulo>
                </tr>
              </TabelaCabecalho>
              <TabelaCorpo>
                {lista.map((u) => {
                  const aberto = u.id === form.id;
                  const ativo = u.ativo !== false;
                  return (
                    <TabelaLinha
                      key={u.id}
                      className={cn(
                        aberto && "bg-brand-softer max-md:border-brand",
                      )}
                    >
                      <TabelaCelula>
                        <span className="flex items-center gap-3">
                          <span
                            aria-hidden="true"
                            className="inline-flex size-9 flex-none items-center justify-center rounded-full bg-brand-soft text-xs font-medium text-brand-strong"
                          >
                            {iniciais(u.nome)}
                          </span>
                          <span className="flex min-w-0 flex-col">
                            <span className="text-sm font-medium">
                              {u.titulo ? `${u.titulo} ${u.nome}` : u.nome}
                            </span>
                            <span className="truncate text-xs text-ink-muted">
                              {u.email ?? "Sem e-mail"}
                            </span>
                          </span>
                        </span>
                      </TabelaCelula>
                      <TabelaCelula rotulo="Perfil">
                        <StatusBadge status={SELO_DO_PERFIL[u.perfil]}>
                          {NOME_DO_PERFIL[u.perfil]}
                        </StatusBadge>
                      </TabelaCelula>
                      <TabelaCelula rotulo="Acesso">
                        <StatusBadge status={ativo ? "livre" : "cancelada"}>
                          {ativo ? "Ativo" : "Desativado"}
                        </StatusBadge>
                      </TabelaCelula>
                      <TabelaCelula className="md:text-right">
                        <Button
                          size="sm"
                          variant={aberto ? "default" : "outline"}
                          aria-pressed={aberto}
                          onClick={() => abrir(formularioDoUsuario(u))}
                        >
                          {aberto ? "Aberto" : "Editar"}
                          <span className="sr-only"> {u.nome}</span>
                        </Button>
                      </TabelaCelula>
                    </TabelaLinha>
                  );
                })}
              </TabelaCorpo>
            </Tabela>
          ) : (
            <p className="py-6 text-center text-ink-muted">
              Ninguém encontrado com esse filtro.
            </p>
          )}

          <p className="text-body-sm text-ink-muted" aria-live="polite">
            {lista.length} de {usuarios.length} usuários
          </p>
        </Card>

        <Card
          className="min-w-0 flex-[1_1_380px]"
          aria-label="Cadastro do usuário"
        >
          <h2
            ref={tituloRef}
            tabIndex={-1}
            className="text-card-title outline-none"
          >
            {editando ? `Editar ${editando.nome}` : "Novo usuário"}
          </h2>

          {protegido ? (
            <p className="flex items-start gap-2 text-body-sm text-ink-muted">
              <Lock aria-hidden="true" className="mt-0.5 size-4 flex-none" />
              Usuário de demonstração do login: o perfil e o acesso ficam
              travados para a demonstração continuar funcionando.
            </p>
          ) : null}

          <form noValidate onSubmit={salvar} className="flex flex-col gap-4">
            <div className="grid gap-4 sm:grid-cols-[120px_1fr]">
              <Campo rotulo="Título" htmlFor="usr-titulo">
                <Select
                  value={form.titulo || "nenhum"}
                  onValueChange={(v) =>
                    mudar({
                      titulo:
                        v === "nenhum"
                          ? ""
                          : (v as FormularioDeUsuario["titulo"]),
                    })
                  }
                >
                  <SelectTrigger id="usr-titulo">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="nenhum">Nenhum</SelectItem>
                    <SelectItem value="Prof.">Prof.</SelectItem>
                    <SelectItem value="Profa.">Profa.</SelectItem>
                  </SelectContent>
                </Select>
              </Campo>
              <Campo
                rotulo="Nome completo"
                htmlFor="usr-nome"
                erro={erros.nome}
              >
                <Input
                  id="usr-nome"
                  value={form.nome}
                  aria-invalid={!!erros.nome || undefined}
                  onChange={(e) => mudar({ nome: e.target.value })}
                />
              </Campo>
            </div>

            <Campo
              rotulo="E-mail institucional"
              htmlFor="usr-email"
              erro={erros.email}
              dica={`Termina em ${DOMINIO_INSTITUCIONAL}; é o login da pessoa.`}
            >
              <Input
                id="usr-email"
                type="email"
                placeholder={`nome.sobrenome${DOMINIO_INSTITUCIONAL}`}
                value={form.email}
                aria-invalid={!!erros.email || undefined}
                onChange={(e) => mudar({ email: e.target.value })}
              />
            </Campo>

            <div className="grid gap-4 sm:grid-cols-2">
              <Campo
                rotulo="Perfil de acesso"
                htmlFor="usr-perfil"
                erro={erros.perfil}
              >
                <Select
                  value={form.perfil}
                  disabled={protegido}
                  onValueChange={(perfil) =>
                    mudar({ perfil: perfil as Perfil })
                  }
                >
                  <SelectTrigger id="usr-perfil">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {PERFIS.map((p) => (
                      <SelectItem key={p} value={p}>
                        {NOME_DO_PERFIL[p]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Campo>
              <Campo rotulo="Cargo (opcional)" htmlFor="usr-cargo">
                <Input
                  id="usr-cargo"
                  placeholder="Professora, Aluno · SI…"
                  value={form.cargo}
                  onChange={(e) => mudar({ cargo: e.target.value })}
                />
              </Campo>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="flex w-fit cursor-pointer items-center gap-2 text-sm">
                <Checkbox
                  checked={form.ativo}
                  disabled={protegido}
                  onCheckedChange={(v) => mudar({ ativo: v === true })}
                />
                Acesso ativo
              </label>
              {erros.ativo ? (
                <p role="alert" className="text-xs text-danger">
                  {erros.ativo}
                </p>
              ) : (
                <p className="text-xs text-ink-muted">
                  Desativar tira o acesso sem apagar o histórico de reservas.
                </p>
              )}
            </div>

            <div className="flex flex-wrap justify-end gap-3 border-t border-border pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() =>
                  abrir(
                    editando ? formularioDoUsuario(editando) : usuarioVazio(),
                  )
                }
              >
                Descartar alterações
              </Button>
              <Button type="submit">
                {editando ? "Salvar alterações" : "Cadastrar usuário"}
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}
