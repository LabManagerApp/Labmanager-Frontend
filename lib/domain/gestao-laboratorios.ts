/*
 * Gestão de laboratórios (só o administrador): o formulário de cadastro e
 * edição, a validação e a conversão para o Laboratorio que o sistema usa.
 */
import type { DateKey } from "@/lib/date";

import { lerAndar } from "./local";
import type { Laboratorio } from "./tipos";

/** O que o administrador preenche. Números e listas ficam como texto. */
export type FormularioDeLaboratorio = {
  /** Vazio ao cadastrar um laboratório novo. */
  id: string;
  nome: string;
  /** "1", "2" ou "3"; vazio enquanto não escolhido. */
  andar: string;
  sala: string;
  capacidade: string;
  projetor: boolean;
  /** Separados por vírgula: "VS Code, Git, Docker". */
  softwares: string;
  computadores: string;
  observacoes: string;
  emManutencao: boolean;
  manutencaoInicio: DateKey | "";
  manutencaoFim: DateKey | "";
};

export type ErrosDoLaboratorio = Partial<
  Record<keyof FormularioDeLaboratorio, string>
>;

export const CAPACIDADE_MAXIMA = 200;

export function formularioVazio(): FormularioDeLaboratorio {
  return {
    id: "",
    nome: "",
    andar: "",
    sala: "",
    capacidade: "",
    projetor: false,
    softwares: "",
    computadores: "",
    observacoes: "",
    emManutencao: false,
    manutencaoInicio: "",
    manutencaoFim: "",
  };
}

export function formularioDoLaboratorio(
  lab: Laboratorio,
): FormularioDeLaboratorio {
  return {
    id: lab.id,
    nome: lab.nome,
    andar: String(lab.andar),
    sala: lab.sala,
    capacidade: String(lab.capacidade),
    projetor: lab.projetor,
    softwares: lab.softwares.join(", "),
    computadores: lab.computadores ?? "",
    observacoes: lab.observacoes ?? "",
    emManutencao: !!lab.manutencao,
    manutencaoInicio: lab.manutencao?.inicio ?? "",
    manutencaoFim: lab.manutencao?.fim ?? "",
  };
}

/** "VS Code, git ,  VS Code" → ["VS Code", "git"]: sem vazios nem repetidos. */
export function listaDeSoftwares(texto: string): string[] {
  const vistos = new Set<string>();
  const lista: string[] = [];
  for (const parte of texto.split(",")) {
    const nome = parte.trim();
    if (nome && !vistos.has(nome.toLowerCase())) {
      vistos.add(nome.toLowerCase());
      lista.push(nome);
    }
  }
  return lista;
}

const normalizar = (texto: string) => texto.trim().replace(/\s+/g, " ");

export function validarLaboratorio(
  form: FormularioDeLaboratorio,
  existentes: Laboratorio[],
): ErrosDoLaboratorio {
  const erros: ErrosDoLaboratorio = {};
  const nome = normalizar(form.nome);
  if (!nome) erros.nome = "Informe o nome do laboratório.";
  else if (
    existentes.some(
      (l) => l.id !== form.id && l.nome.toLowerCase() === nome.toLowerCase(),
    )
  )
    erros.nome = `Já existe um laboratório chamado ${nome}.`;

  if (!lerAndar(form.andar)) erros.andar = "Escolha o andar.";

  const sala = normalizar(form.sala);
  const ocupante = existentes.find((l) => l.id !== form.id && l.sala === sala);
  if (!/^\d+$/.test(sala))
    erros.sala = "Informe só o número da sala, como 201.";
  else if (ocupante) erros.sala = `A sala ${sala} já é do ${ocupante.nome}.`;

  const capacidade = Number(form.capacidade);
  if (
    !form.capacidade.trim() ||
    !Number.isInteger(capacidade) ||
    capacidade < 1 ||
    capacidade > CAPACIDADE_MAXIMA
  )
    erros.capacidade = `Use um número inteiro de 1 a ${CAPACIDADE_MAXIMA}.`;

  if (form.emManutencao) {
    if (!form.manutencaoInicio)
      erros.manutencaoInicio = "Informe quando começa.";
    if (!form.manutencaoFim) erros.manutencaoFim = "Informe quando termina.";
    else if (
      form.manutencaoInicio &&
      form.manutencaoFim < form.manutencaoInicio
    )
      erros.manutencaoFim = "O fim não pode ser antes do início.";
  }
  return erros;
}

export function semErros(erros: ErrosDoLaboratorio): boolean {
  return Object.keys(erros).length === 0;
}

/** Próximo id livre no formato lab-09, lab-10… */
export function proximoIdDeLaboratorio(existentes: Laboratorio[]): string {
  const maior = existentes.reduce((max, l) => {
    const n = Number(l.id.replace(/^lab-/, ""));
    return Number.isFinite(n) ? Math.max(max, n) : max;
  }, 0);
  return `lab-${String(maior + 1).padStart(2, "0")}`;
}

/** O Laboratorio salvo: textos limpos e campos opcionais só se preenchidos. */
export function laboratorioDoFormulario(
  form: FormularioDeLaboratorio,
  existentes: Laboratorio[],
): Laboratorio {
  const opcional = (texto: string) => normalizar(texto) || undefined;
  const lab: Laboratorio = {
    id: form.id || proximoIdDeLaboratorio(existentes),
    nome: normalizar(form.nome),
    // A validação já garantiu um andar existente.
    andar: lerAndar(form.andar)!,
    sala: normalizar(form.sala),
    capacidade: Number(form.capacidade),
    projetor: form.projetor,
    softwares: listaDeSoftwares(form.softwares),
  };
  const computadores = opcional(form.computadores);
  const observacoes = opcional(form.observacoes);
  if (computadores) lab.computadores = computadores;
  if (observacoes) lab.observacoes = observacoes;
  if (form.emManutencao && form.manutencaoInicio && form.manutencaoFim) {
    lab.manutencao = { inicio: form.manutencaoInicio, fim: form.manutencaoFim };
  }
  return lab;
}

/** Laboratórios em ordem de nome, com "Lab 2" antes de "Lab 10". */
export function laboratoriosEmOrdem(labs: Laboratorio[]): Laboratorio[] {
  return [...labs].sort((a, b) =>
    a.nome.localeCompare(b.nome, "pt", { numeric: true }),
  );
}
