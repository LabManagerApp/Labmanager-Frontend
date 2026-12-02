/*
 * Entidades do domínio. Espelham as 4 entidades do modelo de dados
 * (Laboratório, Usuário, Solicitação de Reserva e Reserva) e são o contrato
 * entre os dados simulados, as regras de negócio e os serviços.
 */
import type { DateKey } from "@/lib/date";

export type { DateKey };

/** Índice do horário de aula em HORARIOS (0 = 07h40 … 3 = 20h35). */
export type HorarioId = number;

/**
 * Aluno só consulta; professor pede reservas; coordenador aprova, nega e
 * ajusta reservas; administrador faz tudo isso e gerencia laboratórios.
 */
export type Perfil = "aluno" | "professor" | "coordenador" | "admin";

/** Perfis que decidem solicitações. */
export type PerfilGestor = Extract<Perfil, "coordenador" | "admin">;

export type Usuario = {
  id: string;
  nome: string;
  /** "Prof." ou "Profa.", exibido antes do nome. */
  titulo?: string;
  email?: string;
  perfil: Perfil;
  /** Como aparece no menu do usuário: "Professora", "Aluna · SI"… */
  cargo?: string;
  /** Desativado pelo administrador: perde o acesso. Ausente = ativo. */
  ativo?: boolean;
};

/** A universidade tem três andares. */
export type Andar = 1 | 2 | 3;

export type Laboratorio = {
  id: string;
  /** "Lab 03" */
  nome: string;
  capacidade: number;
  andar: Andar;
  /** Número da sala: "204" */
  sala: string;
  projetor: boolean;
  softwares: string[];
  /** Detalhes que só o laboratório conhece; ficam de fora da tela quando não há. */
  computadores?: string;
  observacoes?: string;
  /** Período em que o laboratório fica fechado para manutenção (dias úteis). */
  manutencao?: { inicio: DateKey; fim: DateKey };
};

export type TipoReserva = "grade" | "avulsa";

/**
 * Reserva confirmada de um laboratório num horário. Avulsa tem uma data;
 * grade tem as datas de toda a recorrência semanal.
 */
export type Reserva = {
  id: string;
  labId: string;
  tipo: TipoReserva;
  horario: HorarioId;
  datas: DateKey[];
  /** Ocorrências canceladas individualmente. */
  datasCanceladas: DateKey[];
  disciplina: string;
  responsavelId: string;
  solicitacaoId?: string;
  status: "ativa" | "cancelada";
};

export type StatusSolicitacao =
  "pendente" | "aprovada" | "negada" | "cancelada";

export type EventoHistorico = {
  data: DateKey;
  texto: string;
  autorId: string;
};

/**
 * O que o professor planeja para uma aula, como na planilha de reserva de
 * grade: título, objetivo e se é avaliação com a internet bloqueada.
 */
export type PlanoDaAula = {
  titulo?: string;
  objetivo?: string;
  /** Avaliação: o técnico bloqueia a internet do laboratório nessa aula. */
  semInternet?: boolean;
};

export type Solicitacao = {
  id: string;
  disciplina: string;
  professorId: string;
  /** "Sistemas de Informação · 5º sem." */
  curso: string;
  alunos: number;
  tipo: TipoReserva;
  /**
   * Horários pedidos, em ordem (ex.: [2, 3] para 18h45–22h15). Valem para
   * todas as datas. Na aprovação, cada horário vira uma Reserva.
   */
  horarios: HorarioId[];
  /** Todas as datas, de um ou mais dias da semana, em ordem. */
  datas: DateKey[];
  /** Plano de cada aula, só das datas que o professor preencheu. */
  planoDasAulas?: Record<DateKey, PlanoDaAula>;
  labPreferido?: string;
  projetor: boolean;
  softwares: string[];
  enviadaEm: DateKey;
  status: StatusSolicitacao;
  labAtribuido?: string;
  justificativa?: string;
  /** Do mais recente para o mais antigo. */
  historico: EventoHistorico[];
};

/** O que o professor preenche ao pedir um laboratório. */
export type NovaSolicitacao = Omit<
  Solicitacao,
  "id" | "status" | "historico" | "enviadaEm" | "labAtribuido" | "justificativa"
>;

/** Semestre letivo: as reservas de grade valem dentro dele. */
export type Semestre = {
  /** "2026/2" */
  nome: string;
  inicio: DateKey;
  fim: DateKey;
  /** Último dia para pedir reserva de grade; depois, só avulsa. */
  prazoGrade: DateKey;
};

/** Feriado ou recesso cadastrado pelo administrador. */
export type PeriodoSemAula = {
  id: string;
  inicio: DateKey;
  /** Igual ao início quando é um dia só. */
  fim: DateKey;
  descricao: string;
  tipo: "feriado" | "recesso";
};

/** Tudo o que as regras precisam para responder sobre a agenda. */
export type DadosAgenda = {
  laboratorios: Laboratorio[];
  usuarios: Usuario[];
  reservas: Reserva[];
  solicitacoes: Solicitacao[];
  semestre: Semestre;
  /** O que o administrador cadastra no Calendário. */
  periodosSemAula: PeriodoSemAula[];
  /** Dias úteis sem aula, calculados de `periodosSemAula`. */
  feriados: DateKey[];
};

/** Momento de referência: a data e a hora "de agora". */
export type Agora = { data: DateKey; hora: string };
