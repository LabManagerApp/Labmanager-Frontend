import type { NextRequest } from "next/server";

import { erro, ok } from "@/lib/api/resposta";
import {
  buscarLaboratorioNaApi,
  dadosDoServidor,
} from "@/lib/services/servidor";

/** GET /api/laboratorios/[id] */
export async function GET(
  _request: NextRequest,
  ctx: RouteContext<"/api/laboratorios/[id]">,
) {
  const { id } = await ctx.params;
  const lab = buscarLaboratorioNaApi(dadosDoServidor(), id);
  return lab ? ok(lab) : erro(404, `Laboratório não encontrado: ${id}.`);
}
