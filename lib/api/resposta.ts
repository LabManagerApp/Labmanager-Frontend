/*
 * Respostas JSON das API Routes. Os endpoints são somente leitura e servem
 * os dados de demonstração; não há autenticação.
 */
const CABECALHOS = { "Cache-Control": "no-store" } as const;

export function ok<T>(dados: T, extra: Record<string, unknown> = {}): Response {
  return Response.json({ dados, ...extra }, { headers: CABECALHOS });
}

export function erro(status: 400 | 404, mensagem: string): Response {
  return Response.json({ erro: mensagem }, { status, headers: CABECALHOS });
}

/** Lê um valor de uma lista de opções; devolve null se não veio e `undefined` se for inválido. */
export function lerOpcao<T extends string>(
  valor: string | null,
  opcoes: readonly T[],
): T | null | undefined {
  if (valor === null || valor === "") return null;
  return (opcoes as readonly string[]).includes(valor)
    ? (valor as T)
    : undefined;
}
