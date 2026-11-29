/*
 * Estado da demonstração: os dados da agenda mais o que a pessoa já fez na
 * tela. Fica gravado no localStorage para a demonstração continuar depois
 * de recarregar a página.
 */
import type { DadosAgenda, Perfil } from "@/lib/domain/tipos";
import { dadosIniciais } from "@/lib/mocks";

/** Sobe a cada mudança no formato dos dados; o estado salvo antigo é descartado. */
export const VERSAO_DO_ESTADO = 5;
export const CHAVE_DO_ESTADO = "labmanager:demo";

export type EstadoDemo = DadosAgenda & {
  versao: typeof VERSAO_DO_ESTADO;
  /** Perfis que já marcaram as notificações como lidas. */
  notificacoesLidas: Perfil[];
};

export function estadoInicial(): EstadoDemo {
  return {
    ...dadosIniciais(),
    versao: VERSAO_DO_ESTADO,
    notificacoesLidas: [],
  };
}

type Leitor = Pick<Storage, "getItem">;
type Gravador = Pick<Storage, "setItem">;

/** Estado salvo, ou null se não houver, for de outra versão ou estiver corrompido. */
export function carregarEstado(storage: Leitor | undefined): EstadoDemo | null {
  try {
    const texto = storage?.getItem(CHAVE_DO_ESTADO);
    if (!texto) return null;
    const estado = JSON.parse(texto) as Partial<EstadoDemo>;
    if (
      estado.versao !== VERSAO_DO_ESTADO ||
      !Array.isArray(estado.laboratorios) ||
      !Array.isArray(estado.reservas) ||
      !Array.isArray(estado.solicitacoes) ||
      !Array.isArray(estado.periodosSemAula) ||
      !estado.semestre
    ) {
      return null;
    }
    return estado as EstadoDemo;
  } catch {
    return null;
  }
}

export function salvarEstado(
  storage: Gravador | undefined,
  estado: EstadoDemo,
) {
  try {
    storage?.setItem(CHAVE_DO_ESTADO, JSON.stringify(estado));
  } catch {
    // Sem espaço ou armazenamento bloqueado: a demonstração segue só em memória.
  }
}
