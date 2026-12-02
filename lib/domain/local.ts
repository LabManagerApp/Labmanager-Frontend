/*
 * Onde fica um laboratório: a universidade tem três andares e cada lab ocupa
 * uma sala, numerada a partir do andar (2º andar → 201, 202…).
 */
import type { Andar, Laboratorio } from "./tipos";

export const ANDARES: readonly Andar[] = [1, 2, 3];

/** "2" → 2; qualquer coisa que não seja um dos andares → null. */
export function lerAndar(valor: string): Andar | null {
  return ANDARES.find((a) => String(a) === valor) ?? null;
}

/** "2º andar" */
export function nomeDoAndar(andar: Andar): string {
  return `${andar}º andar`;
}

/** "2º andar, sala 204" */
export function localDoLaboratorio(
  lab: Pick<Laboratorio, "andar" | "sala">,
): string {
  return `${nomeDoAndar(lab.andar)}, sala ${lab.sala}`;
}

/** Andares que têm laboratório, do primeiro ao último. */
export function andaresDosLaboratorios(laboratorios: Laboratorio[]): Andar[] {
  return ANDARES.filter((a) => laboratorios.some((l) => l.andar === a));
}
