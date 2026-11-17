import type { NextRequest } from "next/server";

import { erro, lerOpcao, ok } from "@/lib/api/resposta";
import {
  dadosDoServidor,
  lerData,
  listarReservas,
} from "@/lib/services/servidor";

const STATUS = ["ativa", "cancelada"] as const;

/**
 * GET /api/reservas
 * Parâmetros opcionais: labId, data (AAAA-MM-DD, reservas que acontecem
 * nesse dia) e status (ativa ou cancelada).
 */
export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams;
  const status = lerOpcao(q.get("status"), STATUS);
  if (status === undefined)
    return erro(400, `O parâmetro status aceita: ${STATUS.join(", ")}.`);

  const data = q.get("data") === null ? null : lerData(q.get("data"));
  if (q.get("data") !== null && !data) {
    return erro(400, "Use a data no formato AAAA-MM-DD.");
  }

  const lista = listarReservas(dadosDoServidor(), {
    labId: q.get("labId") ?? undefined,
    data: data ?? undefined,
    status: status ?? undefined,
  });
  return ok(lista, { total: lista.length });
}
