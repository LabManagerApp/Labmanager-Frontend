/*
 * Ações da demonstração sobre o estado. Funções puras: recebem o estado e
 * devolvem um novo, sem tocar no anterior.
 */
import { formatDayMonth, type DateKey } from "@/lib/date";
import { buscarLaboratorio } from "@/lib/domain/agenda";
import { primeiroHorario } from "@/lib/domain/horarios";
import {
  justificativaValida,
  podeCancelarAula,
  restantesDa,
} from "@/lib/domain/regras";
import { diasSemAulaDosPeriodos } from "@/lib/domain/calendario";
import type {
  Agora,
  Laboratorio,
  PeriodoSemAula,
  Usuario,
  Semestre,
  NovaSolicitacao,
  EventoHistorico,
  Perfil,
  Reserva,
  Solicitacao,
} from "@/lib/domain/tipos";

import { estadoInicial, type EstadoDemo } from "./estado";

export type { NovaSolicitacao };

export type Acao =
  | { tipo: "carregar"; estado: EstadoDemo }
  | { tipo: "restaurar" }
  | { tipo: "marcarNotificacoesLidas"; perfil: Perfil }
  | { tipo: "salvarSemestre"; semestre: Semestre }
  /** Cadastra (id novo) ou atualiza (id existente) um usuário. */
  | { tipo: "salvarUsuario"; usuario: Usuario }
  | { tipo: "adicionarPeriodoSemAula"; periodo: PeriodoSemAula }
  | { tipo: "removerPeriodoSemAula"; id: string }
  /** Cadastra (id novo) ou atualiza (id existente) um laboratório. */
  | { tipo: "salvarLaboratorio"; laboratorio: Laboratorio }
  | {
      tipo: "criarSolicitacao";
      id: string;
      solicitacao: NovaSolicitacao;
      agora: Agora;
    }
  | {
      tipo: "aprovar";
      solicitacaoId: string;
      labId: string;
      agora: Agora;
      autorId: string;
    }
  | {
      tipo: "negar";
      solicitacaoId: string;
      justificativa: string;
      agora: Agora;
      autorId: string;
    }
  | {
      tipo: "cancelarSolicitacao";
      solicitacaoId: string;
      agora: Agora;
      autorId: string;
    }
  | {
      tipo: "cancelarAula";
      solicitacaoId: string;
      aula: DateKey;
      agora: Agora;
      autorId: string;
    }
  /**
   * Coordenação ou administrador cancela aulas de uma reserva aprovada:
   * sem o prazo de 24 horas, mas com justificativa.
   */
  | {
      tipo: "cancelarPelaGestao";
      solicitacaoId: string;
      aulas: DateKey[];
      justificativa: string;
      agora: Agora;
      autorId: string;
    }
  | {
      tipo: "cancelarAulasRestantes";
      solicitacaoId: string;
      agora: Agora;
      autorId: string;
    };

/** Próximo id livre no formato r1, r2… */
export function proximoIdDeSolicitacao(estado: EstadoDemo): string {
  const maior = estado.solicitacoes.reduce((max, s) => {
    const n = Number(s.id.replace(/^r/, ""));
    return Number.isFinite(n) ? Math.max(max, n) : max;
  }, 0);
  return `r${maior + 1}`;
}

function atualizarSolicitacao(
  estado: EstadoDemo,
  id: string,
  muda: (s: Solicitacao) => Solicitacao,
): EstadoDemo {
  return {
    ...estado,
    solicitacoes: estado.solicitacoes.map((s) => (s.id === id ? muda(s) : s)),
  };
}

function atualizarReservaDa(
  estado: EstadoDemo,
  solicitacaoId: string,
  muda: (r: Reserva) => Reserva,
): EstadoDemo {
  return {
    ...estado,
    reservas: estado.reservas.map((r) =>
      r.solicitacaoId === solicitacaoId ? muda(r) : r,
    ),
  };
}

function reservaDa(
  estado: EstadoDemo,
  solicitacaoId: string,
): Reserva | undefined {
  return estado.reservas.find((r) => r.solicitacaoId === solicitacaoId);
}

function comEvento(s: Solicitacao, evento: EventoHistorico): Solicitacao {
  return { ...s, historico: [evento, ...s.historico] };
}

export function reducer(estado: EstadoDemo, acao: Acao): EstadoDemo {
  switch (acao.tipo) {
    case "carregar":
      return acao.estado;

    case "salvarUsuario": {
      const existe = estado.usuarios.some((u) => u.id === acao.usuario.id);
      return {
        ...estado,
        usuarios: existe
          ? estado.usuarios.map((u) =>
              u.id === acao.usuario.id ? acao.usuario : u,
            )
          : [...estado.usuarios, acao.usuario],
      };
    }

    case "salvarSemestre":
      return { ...estado, semestre: acao.semestre };

    case "adicionarPeriodoSemAula":
    case "removerPeriodoSemAula": {
      const periodos =
        acao.tipo === "adicionarPeriodoSemAula"
          ? [...estado.periodosSemAula, acao.periodo]
          : estado.periodosSemAula.filter((p) => p.id !== acao.id);
      if (periodos.length === estado.periodosSemAula.length) return estado;
      // Os dias sem aula das regras saem sempre dos períodos cadastrados.
      return {
        ...estado,
        periodosSemAula: periodos,
        feriados: diasSemAulaDosPeriodos(periodos),
      };
    }

    case "salvarLaboratorio": {
      const existe = estado.laboratorios.some(
        (l) => l.id === acao.laboratorio.id,
      );
      return {
        ...estado,
        laboratorios: existe
          ? estado.laboratorios.map((l) =>
              l.id === acao.laboratorio.id ? acao.laboratorio : l,
            )
          : [...estado.laboratorios, acao.laboratorio],
      };
    }

    case "restaurar":
      return estadoInicial();

    case "marcarNotificacoesLidas":
      if (estado.notificacoesLidas.includes(acao.perfil)) return estado;
      return {
        ...estado,
        notificacoesLidas: [...estado.notificacoesLidas, acao.perfil],
      };

    case "criarSolicitacao": {
      if (estado.solicitacoes.some((s) => s.id === acao.id)) return estado;
      const nova: Solicitacao = {
        ...acao.solicitacao,
        id: acao.id,
        enviadaEm: acao.agora.data,
        status: "pendente",
        historico: [
          {
            data: acao.agora.data,
            texto: "Solicitação enviada",
            autorId: acao.solicitacao.professorId,
          },
        ],
      };
      return { ...estado, solicitacoes: [...estado.solicitacoes, nova] };
    }

    case "aprovar": {
      const s = estado.solicitacoes.find((x) => x.id === acao.solicitacaoId);
      if (!s || s.status !== "pendente") return estado;
      const lab = buscarLaboratorio(estado, acao.labId);
      // Uma reserva por horário pedido, todas com as mesmas datas.
      const novas: Reserva[] = s.horarios.map((horario) => ({
        id: `reserva-${s.id}-${horario}`,
        labId: lab.id,
        tipo: s.tipo,
        horario,
        datas: [...s.datas],
        datasCanceladas: [],
        disciplina: s.disciplina,
        responsavelId: s.professorId,
        solicitacaoId: s.id,
        status: "ativa",
      }));
      const aprovado = atualizarSolicitacao(estado, s.id, (x) =>
        comEvento(
          { ...x, status: "aprovada", labAtribuido: lab.id },
          {
            data: acao.agora.data,
            texto: `Aprovada, ${lab.nome} atribuído`,
            autorId: acao.autorId,
          },
        ),
      );
      return { ...aprovado, reservas: [...aprovado.reservas, ...novas] };
    }

    case "negar": {
      const s = estado.solicitacoes.find((x) => x.id === acao.solicitacaoId);
      if (!s || s.status !== "pendente") return estado;
      if (!justificativaValida(acao.justificativa)) return estado;
      return atualizarSolicitacao(estado, s.id, (x) =>
        comEvento(
          { ...x, status: "negada", justificativa: acao.justificativa.trim() },
          { data: acao.agora.data, texto: "Negada", autorId: acao.autorId },
        ),
      );
    }

    case "cancelarSolicitacao": {
      const s = estado.solicitacoes.find((x) => x.id === acao.solicitacaoId);
      if (!s || s.status !== "pendente") return estado;
      return atualizarSolicitacao(estado, s.id, (x) =>
        comEvento(
          { ...x, status: "cancelada" },
          {
            data: acao.agora.data,
            texto: "Solicitação cancelada",
            autorId: acao.autorId,
          },
        ),
      );
    }

    case "cancelarAula": {
      const s = estado.solicitacoes.find((x) => x.id === acao.solicitacaoId);
      if (
        !s ||
        s.status !== "aprovada" ||
        !s.datas.includes(acao.aula) ||
        !podeCancelarAula(acao.agora, acao.aula, primeiroHorario(s.horarios))
      ) {
        return estado;
      }
      const canceladas = Array.from(
        new Set([
          ...(reservaDa(estado, s.id)?.datasCanceladas ?? []),
          acao.aula,
        ]),
      );
      // Cancelou a última aula que ainda ia acontecer: a reserva acaba.
      const acabou = restantesDa(s, canceladas, acao.agora).length === 0;
      const comReserva = atualizarReservaDa(estado, s.id, (r) => ({
        ...r,
        datasCanceladas: canceladas,
      }));
      return atualizarSolicitacao(comReserva, s.id, (x) =>
        comEvento(
          { ...x, status: acabou ? "cancelada" : x.status },
          {
            data: acao.agora.data,
            texto:
              acabou && s.tipo === "avulsa"
                ? "Reserva cancelada"
                : `Aula de ${formatDayMonth(acao.aula)} cancelada`,
            autorId: acao.autorId,
          },
        ),
      );
    }

    case "cancelarPelaGestao": {
      const s = estado.solicitacoes.find((x) => x.id === acao.solicitacaoId);
      if (!s || s.status !== "aprovada") return estado;
      if (!justificativaValida(acao.justificativa)) return estado;
      const jaCanceladas = reservaDa(estado, s.id)?.datasCanceladas ?? [];
      const restantes = restantesDa(s, jaCanceladas, acao.agora);
      const aCancelar = acao.aulas.filter((d) => restantes.includes(d));
      if (aCancelar.length === 0) return estado;
      const acabou = aCancelar.length === restantes.length;
      const motivo = acao.justificativa.trim();
      const comReserva = atualizarReservaDa(estado, s.id, (r) => ({
        ...r,
        datasCanceladas: Array.from(
          new Set([...r.datasCanceladas, ...aCancelar]),
        ),
      }));
      const oQue =
        acabou && s.tipo === "avulsa"
          ? "Reserva cancelada"
          : acabou && aCancelar.length > 1
            ? "Aulas restantes canceladas"
            : aCancelar.length === 1
              ? `Aula de ${formatDayMonth(aCancelar[0])} cancelada`
              : `${aCancelar.length} aulas canceladas`;
      return atualizarSolicitacao(comReserva, s.id, (x) =>
        comEvento(
          { ...x, status: acabou ? "cancelada" : x.status },
          {
            data: acao.agora.data,
            texto: `${oQue}: ${motivo}`,
            autorId: acao.autorId,
          },
        ),
      );
    }

    case "cancelarAulasRestantes": {
      const s = estado.solicitacoes.find((x) => x.id === acao.solicitacaoId);
      if (!s || s.status !== "aprovada") return estado;
      const jaCanceladas = reservaDa(estado, s.id)?.datasCanceladas ?? [];
      const restantes = restantesDa(s, jaCanceladas, acao.agora);
      // Só cancela o que ainda está dentro do prazo de 24 horas.
      const aCancelar = restantes.filter((d) =>
        podeCancelarAula(acao.agora, d, primeiroHorario(s.horarios)),
      );
      const foraDoPrazo = restantes.filter((d) => !aCancelar.includes(d));
      if (aCancelar.length === 0) return estado;
      const comReserva = atualizarReservaDa(estado, s.id, (r) => ({
        ...r,
        datasCanceladas: Array.from(
          new Set([...r.datasCanceladas, ...aCancelar]),
        ),
      }));
      return atualizarSolicitacao(comReserva, s.id, (x) =>
        comEvento(
          { ...x, status: foraDoPrazo.length === 0 ? "cancelada" : x.status },
          {
            data: acao.agora.data,
            texto:
              foraDoPrazo.length === 0
                ? "Todas as aulas canceladas"
                : `Aulas canceladas, menos a de ${foraDoPrazo.map(formatDayMonth).join(", ")} (fora do prazo)`,
            autorId: acao.autorId,
          },
        ),
      );
    }
  }
}
