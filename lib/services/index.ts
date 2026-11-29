/*
 * Serviços: a única porta das telas para os dados. Hoje leem e alteram o
 * estado da demonstração; para usar uma API real, só esta camada muda.
 */
"use client";

import * as React from "react";

import type { DateKey } from "@/lib/date";
import {
  aulasDoDia,
  diasComAulaNoMes,
  aulasNoMes,
  eventosDoLaboratorio,
  nomeDoUsuario,
  statusDoLaboratorio,
} from "@/lib/domain/agenda";
import {
  periodoDoFormulario,
  validarPeriodo,
  validarSemestre,
  type ErrosDoPeriodo,
  type ErrosDoSemestre,
  type FormularioDePeriodo,
} from "@/lib/domain/calendario";
import { diasLetivos } from "@/lib/domain/disponibilidade";
import {
  semErros as usuarioSemErros,
  usuarioDoFormulario,
  validarUsuario,
  type ErrosDoUsuario,
  type FormularioDeUsuario,
} from "@/lib/domain/gestao-usuarios";
import {
  laboratorioDoFormulario,
  semErros,
  validarLaboratorio,
  type ErrosDoLaboratorio,
  type FormularioDeLaboratorio,
} from "@/lib/domain/gestao-laboratorios";
import { horarioAtual, primeiroHorario } from "@/lib/domain/horarios";
import { justificativaValida, podeCancelarAula } from "@/lib/domain/regras";
import type {
  DadosAgenda,
  HorarioId,
  Laboratorio,
  Perfil,
  PerfilGestor,
  Semestre,
  Usuario,
} from "@/lib/domain/tipos";
import {
  AGORA,
  AVISOS_DO_ALUNO,
  INDICADORES,
  NOTIFICACOES,
  PERIODOS_DE_RELATORIO,
  RELATORIOS,
  USUARIO_DEMO,
} from "@/lib/mocks";

import { USUARIOS } from "@/lib/mocks/usuarios";

import { proximoIdDeSolicitacao, type NovaSolicitacao } from "./reducer";
import { useStore } from "./store";

export { DemoStoreProvider } from "./store";
export type { NovaSolicitacao } from "./reducer";

/** Momento de referência da demonstração (quinta, 12 nov 2026, 19h00). */
export function useAgora() {
  return React.useMemo(() => ({ ...AGORA, horario: horarioAtual(AGORA) }), []);
}

/** O semestre configurado pelo administrador no Calendário. */
export function useSemestre() {
  return useStore().estado.semestre;
}

export function usePeriodosSemAula() {
  return useStore().estado.periodosSemAula;
}

export function useUsuarios() {
  return useStore().estado.usuarios;
}

/** Ids dos usuários que o login de demonstração usa (não mudam de perfil). */
export function useIdsDeDemonstracao(): string[] {
  return Object.values(USUARIO_DEMO);
}

/** Usuário de demonstração de cada perfil. */
export function useUsuarioDemo(perfil: keyof typeof USUARIO_DEMO) {
  const { estado } = useStore();
  const id = USUARIO_DEMO[perfil];
  // Um estado salvo de outra versão pode não ter o usuário: usa o dos dados iniciais.
  return (
    estado.usuarios.find((u) => u.id === id) ??
    USUARIOS.find((u) => u.id === id)!
  );
}

/** Os dados atuais da agenda, para as regras de lib/domain. */
export function useDadosAgenda(): DadosAgenda {
  return useStore().estado;
}

export function useCarregado() {
  return useStore().carregado;
}

export function useLaboratorios() {
  return useStore().estado.laboratorios;
}

export function useLaboratorio(id: string) {
  return useStore().estado.laboratorios.find((l) => l.id === id) ?? null;
}

export function useNomeDoUsuario() {
  const dados = useDadosAgenda();
  return React.useCallback((id: string) => nomeDoUsuario(dados, id), [dados]);
}

/** Status de todos os laboratórios numa data e horário. */
export function useStatusDosLaboratorios(data: DateKey, horario: HorarioId) {
  const dados = useDadosAgenda();
  return React.useMemo(
    () =>
      dados.laboratorios.map((lab) => ({
        lab,
        status: statusDoLaboratorio(dados, lab.id, data, horario),
      })),
    [dados, data, horario],
  );
}

export function useEventosDoLaboratorio(
  labId: string,
  dias: DateKey[],
  opcoes?: { pendentes?: boolean },
) {
  const dados = useDadosAgenda();
  const chave = dias.join(",");
  const pendentes = opcoes?.pendentes ?? true;
  return React.useMemo(
    () =>
      eventosDoLaboratorio(dados, labId, chave ? chave.split(",") : [], {
        pendentes,
      }),
    [dados, labId, chave, pendentes],
  );
}

/** Dias com aula entre duas datas, sem fins de semana, feriados e recessos. */
export function useDiasLetivos(inicio: DateKey, fim: DateKey) {
  const { feriados } = useDadosAgenda();
  return React.useMemo(
    () => diasLetivos({ feriados }, inicio, fim),
    [feriados, inicio, fim],
  );
}

/** Indicadores de resumo do painel que o protótipo mostra como números fixos. */
export function useIndicadoresDoPainel() {
  return INDICADORES;
}

/** Dias do mês com pelo menos uma aula nos laboratórios indicados. */
export function useDiasComAula(ano: number, mes: number, labIds: string[]) {
  const dados = useDadosAgenda();
  const chave = labIds.join(",");
  return React.useMemo(
    () => diasComAulaNoMes(dados, chave ? chave.split(",") : [], ano, mes),
    [dados, chave, ano, mes],
  );
}

/** Os relatórios de uso de cada período. */
export function useRelatorios() {
  return { periodos: PERIODOS_DE_RELATORIO, relatorios: RELATORIOS };
}

export function useAvisosDoAluno() {
  return AVISOS_DO_ALUNO;
}

export function useAulasNoMes(labId: string, ano: number, mes: number) {
  const dados = useDadosAgenda();
  return React.useMemo(
    () => aulasNoMes(dados, labId, ano, mes),
    [dados, labId, ano, mes],
  );
}

export function useAulasDoDia(data: DateKey, labIds?: string[]) {
  const dados = useDadosAgenda();
  const chave = labIds?.join(",");
  return React.useMemo(
    () => aulasDoDia(dados, data, chave ? chave.split(",") : undefined),
    [dados, data, chave],
  );
}

export function useSolicitacoes() {
  return useStore().estado.solicitacoes;
}

export function useSolicitacao(id: string) {
  return useStore().estado.solicitacoes.find((s) => s.id === id) ?? null;
}

/** Solicitações e reservas de um professor, as mais recentes primeiro. */
export function useSolicitacoesDoProfessor(professorId: string) {
  const solicitacoes = useSolicitacoes();
  return React.useMemo(
    () =>
      solicitacoes
        .filter((s) => s.professorId === professorId)
        .sort(
          (a, b) =>
            b.enviadaEm.localeCompare(a.enviadaEm) ||
            Number(b.id.replace(/\D/g, "")) - Number(a.id.replace(/\D/g, "")),
        ),
    [solicitacoes, professorId],
  );
}

/** Avisos do perfil e se ainda há algum não lido. */
export function useNotificacoes(perfil: Perfil) {
  const lidas = useStore().estado.notificacoesLidas.includes(perfil);
  return { itens: NOTIFICACOES[perfil], naoLidas: !lidas };
}

/**
 * Ações da demonstração. Lançam erro quando a regra de negócio não deixa.
 * `gestor` é quem aparece no histórico ao aprovar ou negar.
 */
export function useAcoes(gestor: PerfilGestor = "admin") {
  const { estado, dispatch } = useStore();
  const agora = AGORA;

  return React.useMemo(
    () => ({
      criarSolicitacao(solicitacao: NovaSolicitacao): string {
        const id = proximoIdDeSolicitacao(estado);
        dispatch({ tipo: "criarSolicitacao", id, solicitacao, agora });
        return id;
      },
      aprovar(solicitacaoId: string, labId: string) {
        dispatch({
          tipo: "aprovar",
          solicitacaoId,
          labId,
          agora,
          autorId: USUARIO_DEMO[gestor],
        });
      },
      negar(solicitacaoId: string, justificativa: string) {
        if (!justificativaValida(justificativa)) {
          throw new Error("Escreva pelo menos 20 caracteres para negar.");
        }
        dispatch({
          tipo: "negar",
          solicitacaoId,
          justificativa,
          agora,
          autorId: USUARIO_DEMO[gestor],
        });
      },
      cancelarSolicitacao(solicitacaoId: string) {
        dispatch({
          tipo: "cancelarSolicitacao",
          solicitacaoId,
          agora,
          autorId: USUARIO_DEMO.professor,
        });
      },
      cancelarAula(solicitacaoId: string, aula: DateKey) {
        const s = estado.solicitacoes.find((x) => x.id === solicitacaoId);
        if (s && !podeCancelarAula(agora, aula, primeiroHorario(s.horarios))) {
          throw new Error(
            "Faltam menos de 24 horas para esta reserva. Fale com a coordenação para cancelar.",
          );
        }
        dispatch({
          tipo: "cancelarAula",
          solicitacaoId,
          aula,
          agora,
          autorId: USUARIO_DEMO.professor,
        });
      },
      /** Coordenação ou administrador cancela aulas, sem o prazo de 24 horas. */
      cancelarPelaGestao(
        solicitacaoId: string,
        aulas: DateKey[],
        justificativa: string,
      ) {
        if (!justificativaValida(justificativa)) {
          throw new Error("Escreva pelo menos 20 caracteres de justificativa.");
        }
        dispatch({
          tipo: "cancelarPelaGestao",
          solicitacaoId,
          aulas,
          justificativa,
          agora,
          autorId: USUARIO_DEMO[gestor],
        });
      },
      cancelarAulasRestantes(solicitacaoId: string) {
        dispatch({
          tipo: "cancelarAulasRestantes",
          solicitacaoId,
          agora,
          autorId: USUARIO_DEMO.professor,
        });
      },
      marcarNotificacoesLidas(perfil: Perfil) {
        dispatch({ tipo: "marcarNotificacoesLidas", perfil });
      },
      /** Valida e grava um usuário (cadastro ou edição, só o administrador). */
      salvarUsuario(
        form: FormularioDeUsuario,
      ): { ok: true; usuario: Usuario } | { ok: false; erros: ErrosDoUsuario } {
        const erros = validarUsuario(
          form,
          estado.usuarios,
          Object.values(USUARIO_DEMO),
        );
        if (!usuarioSemErros(erros)) return { ok: false, erros };
        const usuario = usuarioDoFormulario(form, estado.usuarios);
        dispatch({ tipo: "salvarUsuario", usuario });
        return { ok: true, usuario };
      },
      /** Valida e grava as datas do semestre (só o administrador). */
      salvarSemestre(semestre: Semestre): ErrosDoSemestre {
        const erros = validarSemestre(semestre);
        if (Object.keys(erros).length === 0) {
          dispatch({
            tipo: "salvarSemestre",
            semestre: { ...semestre, nome: semestre.nome.trim() },
          });
        }
        return erros;
      },
      /** Valida e cadastra um feriado ou recesso (só o administrador). */
      adicionarPeriodoSemAula(form: FormularioDePeriodo): ErrosDoPeriodo {
        const erros = validarPeriodo(form);
        if (Object.keys(erros).length === 0) {
          dispatch({
            tipo: "adicionarPeriodoSemAula",
            periodo: periodoDoFormulario(form, estado.periodosSemAula),
          });
        }
        return erros;
      },
      removerPeriodoSemAula(id: string) {
        dispatch({ tipo: "removerPeriodoSemAula", id });
      },
      /** Valida e grava um laboratório (cadastro ou edição, só o administrador). */
      salvarLaboratorio(
        form: FormularioDeLaboratorio,
      ):
        | { ok: true; laboratorio: Laboratorio }
        | { ok: false; erros: ErrosDoLaboratorio } {
        const erros = validarLaboratorio(form, estado.laboratorios);
        if (!semErros(erros)) return { ok: false, erros };
        const laboratorio = laboratorioDoFormulario(form, estado.laboratorios);
        dispatch({ tipo: "salvarLaboratorio", laboratorio });
        return { ok: true, laboratorio };
      },
      restaurarDemonstracao() {
        dispatch({ tipo: "restaurar" });
      },
    }),
    [estado, dispatch, agora, gestor],
  );
}
