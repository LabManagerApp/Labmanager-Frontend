/*
 * Ações da demonstração sobre o estado. Funções puras: recebem o estado e
 * devolvem um novo, sem tocar no anterior.
 */
import { formatDayMonth, type DateKey } from "@/lib/date";
import { buscarLaboratorio } from "@/lib/domain/agenda";
import {
  datasFuturas,
  justificativaValida,
  podeCancelarAula,
} from "@/lib/domain/regras";
import type {
  Agora,
  EventoHistorico,
  Perfil,
  Reserva,
  Solicitacao,
} from "@/lib/domain/tipos";

import { estadoInicial, type EstadoDemo } from "./estado";

export type NovaSolicitacao = Omit<
  Solicitacao,
  "id" | "status" | "historico" | "enviadaEm" | "labAtribuido" | "justificativa"
>;

export type Acao =
  | { tipo: "carregar"; estado: EstadoDemo }
  | { tipo: "restaurar" }
  | { tipo: "marcarNotificacoesLidas"; perfil: Perfil }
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

function comEvento(s: Solicitacao, evento: EventoHistorico): Solicitacao {
  return { ...s, historico: [evento, ...s.historico] };
}

export function reducer(estado: EstadoDemo, acao: Acao): EstadoDemo {
  switch (acao.tipo) {
    case "carregar":
      return acao.estado;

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
      const reserva: Reserva = {
        id: `reserva-${s.id}`,
        labId: lab.id,
        tipo: s.tipo,
        horario: s.horario,
        datas: [...s.datas],
        datasCanceladas: [],
        disciplina: s.disciplina,
        responsavelId: s.professorId,
        solicitacaoId: s.id,
        status: "ativa",
      };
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
      return { ...aprovado, reservas: [...aprovado.reservas, reserva] };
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
        !podeCancelarAula(acao.agora, acao.aula, s.horario)
      ) {
        return estado;
      }
      const comReserva = atualizarReservaDa(estado, s.id, (r) =>
        r.datasCanceladas.includes(acao.aula)
          ? r
          : { ...r, datasCanceladas: [...r.datasCanceladas, acao.aula] },
      );
      return atualizarSolicitacao(comReserva, s.id, (x) =>
        comEvento(x, {
          data: acao.agora.data,
          texto: `Aula de ${formatDayMonth(acao.aula)} cancelada`,
          autorId: acao.autorId,
        }),
      );
    }

    case "cancelarAulasRestantes": {
      const s = estado.solicitacoes.find((x) => x.id === acao.solicitacaoId);
      if (!s || s.status !== "aprovada") return estado;
      const restantes = datasFuturas(acao.agora, s.datas, s.horario);
      const comReserva = atualizarReservaDa(estado, s.id, (r) => ({
        ...r,
        datasCanceladas: Array.from(
          new Set([...r.datasCanceladas, ...restantes]),
        ),
      }));
      return atualizarSolicitacao(comReserva, s.id, (x) =>
        comEvento(
          { ...x, status: "cancelada" },
          {
            data: acao.agora.data,
            texto: "Todas as aulas canceladas",
            autorId: acao.autorId,
          },
        ),
      );
    }
  }
}
