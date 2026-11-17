import type { NextRequest } from "next/server";

import { erro, lerOpcao, ok } from "@/lib/api/resposta";
import { dadosDoServidor, listarSolicitacoes } from "@/lib/services/servidor";

const STATUS = ["pendente", "aprovada", "negada", "cancelada"] as const;
const TIPOS = ["grade", "avulsa"] as const;

/**
 * GET /api/solicitacoes
 * Parâmetros opcionais: status (pendente, aprovada, negada ou cancelada),
 * tipo (grade ou avulsa) e professorId.
 */
export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams;
  const status = lerOpcao(q.get("status"), STATUS);
  const tipo = lerOpcao(q.get("tipo"), TIPOS);
  if (status === undefined)
    return erro(400, `O parâmetro status aceita: ${STATUS.join(", ")}.`);
  if (tipo === undefined)
    return erro(400, `O parâmetro tipo aceita: ${TIPOS.join(", ")}.`);

  const lista = listarSolicitacoes(dadosDoServidor(), {
    status: status ?? undefined,
    tipo: tipo ?? undefined,
    professorId: q.get("professorId") ?? undefined,
  });
  return ok(lista, { total: lista.length });
}
