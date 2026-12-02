/*
 * Formulário de Nova reserva: as datas de cada tipo de reserva, a
 * verificação de conflito em tempo real e as mensagens que o sistema mostra.
 */
import {
  addDays,
  formatDateList,
  formatShortDate,
  startOfWeek,
  weekdayIndex,
  type DateKey,
} from "@/lib/date";

import { buscarLaboratorio } from "./agenda";
import {
  alternativas,
  datasDaGradeNosDias,
  datasEmConflito,
  ocupacaoNosHorarios,
  softwaresFaltando,
} from "./conflito";
import { diasLetivos } from "./disponibilidade";
import { HORARIOS, textoDosHorarios } from "./horarios";
import { planoDasDatas } from "./plano";
import type {
  Agora,
  DadosAgenda,
  HorarioId,
  Laboratorio,
  NovaSolicitacao,
  PlanoDaAula,
  TipoReserva,
} from "./tipos";

export type FormularioDeReserva = {
  tipo: TipoReserva;
  /** 0 = segunda … 4 = sexta. Vale para a grade; pode ser mais de um dia. */
  diasDaSemana: number[];
  /** Datas da grade em que o professor não vai usar o laboratório. */
  datasExcluidas: DateKey[];
  /** Vale para a avulsa. */
  data: DateKey;
  /** Um ou mais horários, como 18h45–20h25 e 20h35–22h15 seguidos. */
  horarios: HorarioId[];
  labId: string;
  /** "Deixar o administrador escolher": o laboratório fica em aberto. */
  administradorEscolhe: boolean;
  disciplina: string;
  curso: string;
  periodo: string;
  /** Texto do campo, para aceitar o campo vazio enquanto a pessoa digita. */
  alunos: string;
  projetor: boolean;
  softwares: string[];
  /** Plano opcional de cada aula, por data. */
  plano: Record<DateKey, PlanoDaAula>;
};

export type ContextoDaReserva = {
  agora: Agora;
  fimDoSemestre: DateKey;
  /** Último dia para pedir grade; sem ele, a grade fica sempre aberta. */
  prazoGrade?: DateKey;
};

/** A grade ainda pode ser pedida? (Depois do prazo, só reserva avulsa.) */
export function gradeLiberada(ctx: ContextoDaReserva): boolean {
  return !ctx.prazoGrade || ctx.agora.data <= ctx.prazoGrade;
}

/** A grade começa na segunda-feira da semana seguinte. */
export function inicioDaGrade(agora: Agora): DateKey {
  return addDays(startOfWeek(agora.data), 7);
}

/** A avulsa pode ser pedida a partir de amanhã. */
export function primeiraDataAvulsa(agora: Agora): DateKey {
  return addDays(agora.data, 1);
}

/** Dias que o professor pode escolher numa reserva avulsa. */
export function datasParaAvulsa(
  dados: Pick<DadosAgenda, "feriados">,
  ctx: ContextoDaReserva,
): DateKey[] {
  return diasLetivos(dados, primeiraDataAvulsa(ctx.agora), ctx.fimDoSemestre);
}

/** Todas as datas dos dias escolhidos da grade, antes de tirar as excluídas. */
export function datasPossiveisDaGrade(
  dados: Pick<DadosAgenda, "feriados">,
  form: Pick<FormularioDeReserva, "diasDaSemana">,
  ctx: ContextoDaReserva,
): DateKey[] {
  return datasDaGradeNosDias(
    dados,
    form.diasDaSemana,
    inicioDaGrade(ctx.agora),
    ctx.fimDoSemestre,
  );
}

/** As datas do pedido: uma data (avulsa) ou toda a recorrência (grade). */
export function datasDoFormulario(
  dados: Pick<DadosAgenda, "feriados">,
  form: FormularioDeReserva,
  ctx: ContextoDaReserva,
): DateKey[] {
  return form.tipo === "avulsa"
    ? [form.data]
    : datasPossiveisDaGrade(dados, form, ctx).filter(
        (d) => !form.datasExcluidas.includes(d),
      );
}

function alternar<T>(lista: T[], item: T): T[] {
  return lista.includes(item)
    ? lista.filter((x) => x !== item)
    : [...lista, item];
}

/** Liga ou desliga um dia da semana da grade. */
export function alternarDiaDaSemana(
  form: FormularioDeReserva,
  dia: number,
): Partial<FormularioDeReserva> {
  return {
    diasDaSemana: alternar(form.diasDaSemana, dia).sort((a, b) => a - b),
  };
}

/** Liga ou desliga um horário; ficam sempre em ordem. */
export function alternarHorario(
  form: FormularioDeReserva,
  horario: HorarioId,
): Partial<FormularioDeReserva> {
  return { horarios: alternar(form.horarios, horario).sort((a, b) => a - b) };
}

/**
 * Clique numa data do calendário da grade: num dia da semana já escolhido,
 * tira a data da grade (ou a devolve); num dia que não está na grade,
 * acrescenta esse dia da semana.
 */
export function alternarDataDaGrade(
  form: FormularioDeReserva,
  data: DateKey,
): Partial<FormularioDeReserva> {
  const dia = weekdayIndex(data);
  if (!form.diasDaSemana.includes(dia)) {
    return {
      diasDaSemana: [...form.diasDaSemana, dia].sort((a, b) => a - b),
      datasExcluidas: form.datasExcluidas.filter((d) => d !== data),
    };
  }
  return { datasExcluidas: alternar(form.datasExcluidas, data).sort() };
}

export type ConflitoDeData = { data: DateKey; disciplina: string };

export type AnaliseDaReserva = {
  datas: DateKey[];
  alunos: number;
  /** Nulo quando o administrador vai escolher. */
  lab: Laboratorio | null;
  conflitos: ConflitoDeData[];
  capacidadeExcedida: boolean;
  softwaresFaltando: string[];
  alternativas: Laboratorio[];
  valido: boolean;
  /** Por que o botão "Continuar" está desabilitado, ou null. */
  motivoDoBloqueio: string | null;
};

export function analisarReserva(
  dados: DadosAgenda,
  form: FormularioDeReserva,
  ctx: ContextoDaReserva,
): AnaliseDaReserva {
  const alunos = parseInt(form.alunos, 10) || 0;
  const datas = datasDoFormulario(dados, form, ctx);
  const lab = form.administradorEscolhe
    ? null
    : buscarLaboratorio(dados, form.labId);

  const conflitos: ConflitoDeData[] = lab
    ? datasEmConflito(dados, lab.id, datas, form.horarios).map((data) => ({
        data,
        disciplina: ocupacaoNosHorarios(dados, lab.id, data, form.horarios)!
          .disciplina,
      }))
    : [];
  const capacidadeExcedida = !!lab && alunos > lab.capacidade;
  const faltando = lab ? softwaresFaltando(lab, form.softwares) : [];

  const alts =
    lab && (conflitos.length > 0 || capacidadeExcedida)
      ? alternativas(dados, {
          labAtual: lab.id,
          datas,
          horarios: form.horarios,
          alunos,
          projetor: form.projetor,
          softwares: form.softwares,
        })
      : [];

  let motivo: string | null = null;
  if (form.tipo === "grade" && !gradeLiberada(ctx))
    motivo = "O prazo para pedir grade terminou; peça reserva avulsa";
  else if (form.tipo === "grade" && form.diasDaSemana.length === 0)
    motivo = "Escolha pelo menos um dia da semana";
  else if (form.horarios.length === 0) motivo = "Escolha pelo menos um horário";
  else if (conflitos.length > 0) motivo = "Resolva o conflito de horário";
  else if (capacidadeExcedida)
    motivo = "Ajuste o número de alunos ou o laboratório";
  else if (!form.disciplina.trim()) motivo = "Informe a disciplina";
  else if (alunos <= 0) motivo = "Informe o número de alunos";
  else if (datas.length === 0) motivo = "Escolha uma data com aula";

  return {
    datas,
    alunos,
    lab,
    conflitos,
    capacidadeExcedida,
    softwaresFaltando: faltando,
    alternativas: alts,
    valido: motivo === null,
    motivoDoBloqueio: motivo,
  };
}

/** "Conflito em 2 de 4 datas" (grade) ou "Conflito de horário" (avulsa). */
export function tituloDoConflito(
  form: Pick<FormularioDeReserva, "tipo">,
  analise: AnaliseDaReserva,
): string {
  return form.tipo === "grade"
    ? `Conflito em ${analise.conflitos.length} de ${analise.datas.length} datas`
    : "Conflito de horário";
}

export function textoDoConflito(
  form: Pick<FormularioDeReserva, "horarios">,
  analise: AnaliseDaReserva,
): string {
  const lab = analise.lab!;
  const datas = formatDateList(analise.conflitos.map((c) => c.data));
  return `O ${lab.nome} já está reservado em ${datas}, ${textoDosHorarios(form.horarios)} (${analise.conflitos[0].disciplina}). Troque de laboratório ou ajuste o horário.`;
}

export function textoSemConflito(
  form: Pick<FormularioDeReserva, "tipo" | "horarios" | "data">,
  analise: AnaliseDaReserva,
): string {
  const quando =
    form.tipo === "grade"
      ? `nas ${analise.datas.length} datas`
      : `em ${formatShortDate(form.data)}`;
  return `O ${analise.lab!.nome} está livre ${quando}, ${textoDosHorarios(form.horarios)}.`;
}

export function tituloDasAlternativas(
  form: Pick<FormularioDeReserva, "tipo">,
): string {
  return `Livres ${form.tipo === "grade" ? "em todas as datas" : "nessa data"} e compatíveis`;
}

export function textoDeSoftwareFaltando(analise: AnaliseDaReserva): string {
  return `O ${analise.lab!.nome} não tem ${analise.softwaresFaltando.join(", ")}. Escolha outro laboratório ou fale com o suporte.`;
}

/** Os dados da solicitação que o professor está enviando. */
export function montarSolicitacao(
  form: FormularioDeReserva,
  analise: AnaliseDaReserva,
  professorId: string,
): NovaSolicitacao {
  return {
    disciplina: form.disciplina.trim(),
    professorId,
    curso: [form.curso.trim(), form.periodo.trim()].filter(Boolean).join(" · "),
    alunos: analise.alunos,
    tipo: form.tipo,
    horarios: [...form.horarios].sort((a, b) => a - b),
    datas: analise.datas,
    planoDasAulas: planoDasDatas(form.plano, analise.datas),
    labPreferido: form.administradorEscolhe ? undefined : form.labId,
    projetor: form.projetor,
    softwares: form.softwares,
  };
}

/** Valores que a tela abre preenchidos, para demonstrar o conflito logo de cara. */
export function formularioInicial(
  ctx: ContextoDaReserva,
  mudancas: Partial<FormularioDeReserva> = {},
): FormularioDeReserva {
  return {
    tipo: "grade",
    diasDaSemana: [2],
    datasExcluidas: [],
    data: addDays(ctx.agora.data, 6),
    horarios: [3],
    labId: "lab-03",
    administradorEscolhe: false,
    disciplina: "Interação Humano-Computador",
    curso: "Sistemas de Informação",
    periodo: "6º semestre · Noturno",
    alunos: "34",
    projetor: true,
    softwares: ["VS Code"],
    plano: {},
    ...mudancas,
  };
}

/** Link para a tela de Nova reserva já com laboratório, data ou horário escolhidos. */
export function linkDeNovaReserva(
  escolhas: {
    labId?: string;
    data?: DateKey;
    horario?: HorarioId;
    alunos?: number;
    projetor?: boolean;
  } = {},
): string {
  const params = new URLSearchParams();
  if (escolhas.labId) params.set("lab", escolhas.labId);
  if (escolhas.data) {
    params.set("tipo", "avulsa");
    params.set("data", escolhas.data);
  }
  if (escolhas.horario !== undefined)
    params.set("horario", String(escolhas.horario));
  if (escolhas.alunos) params.set("alunos", String(escolhas.alunos));
  if (escolhas.projetor !== undefined)
    params.set("projetor", escolhas.projetor ? "1" : "0");
  const texto = params.toString();
  return texto ? `/reservas/nova?${texto}` : "/reservas/nova";
}

/** O contrário de linkDeNovaReserva: lê e valida o que veio na URL. */
export function escolhasDaUrl(
  params: { get(nome: string): string | null },
  dados: Pick<DadosAgenda, "laboratorios" | "feriados">,
  ctx: ContextoDaReserva,
): Partial<FormularioDeReserva> {
  const mudancas: Partial<FormularioDeReserva> = {};

  const lab = params.get("lab");
  if (lab && dados.laboratorios.some((l) => l.id === lab)) mudancas.labId = lab;

  const horario = Number(params.get("horario"));
  if (
    params.get("horario") !== null &&
    Number.isInteger(horario) &&
    horario >= 0 &&
    horario < HORARIOS.length
  ) {
    mudancas.horarios = [horario];
  }

  if (params.get("tipo") === "avulsa") {
    mudancas.tipo = "avulsa";
    const data = params.get("data");
    if (data && datasParaAvulsa(dados, ctx).includes(data))
      mudancas.data = data;
    else mudancas.data = datasParaAvulsa(dados, ctx)[0];
  }

  const alunos = parseInt(params.get("alunos") ?? "", 10);
  if (alunos > 0) mudancas.alunos = String(alunos);

  const projetor = params.get("projetor");
  if (projetor === "0" || projetor === "1")
    mudancas.projetor = projetor === "1";

  return mudancas;
}
