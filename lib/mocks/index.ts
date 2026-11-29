/*
 * Dados de exemplo da demonstração. Só a camada lib/services importa daqui;
 * as telas leem e alteram os dados pelos serviços.
 */
import type { DadosAgenda } from "@/lib/domain/tipos";

import { FERIADOS, PERIODOS_SEM_AULA, SEMESTRE } from "./calendario";
import { LABORATORIOS } from "./laboratorios";
import { reservasIniciais } from "./reservas";
import { solicitacoesIniciais } from "./solicitacoes";
import { USUARIOS } from "./usuarios";

export { AGORA } from "./agora";
export { FERIADOS, SEMESTRE } from "./calendario";
export { USUARIO_DEMO } from "./usuarios";
export { AVISOS_DO_ALUNO, type Aviso } from "./avisos";
export { INDICADORES } from "./indicadores";
export { PERIODOS_DE_RELATORIO, RELATORIOS } from "./relatorios";
export { NOTIFICACOES, type Notificacao } from "./notificacoes";

/** Uma cópia nova dos dados iniciais (pode ser alterada à vontade). */
export function dadosIniciais(): DadosAgenda {
  return structuredClone({
    laboratorios: LABORATORIOS,
    usuarios: USUARIOS,
    reservas: reservasIniciais(),
    solicitacoes: solicitacoesIniciais(),
    semestre: SEMESTRE,
    periodosSemAula: PERIODOS_SEM_AULA,
    feriados: FERIADOS,
  });
}
