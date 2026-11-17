import type { NextRequest } from "next/server";

import { addDays, startOfWeek } from "@/lib/date";
import { erro, ok } from "@/lib/api/resposta";
import { AGORA } from "@/lib/mocks";
import {
  agendaDoLaboratorio,
  buscarLaboratorioNaApi,
  dadosDoServidor,
  lerData,
  MAXIMO_DE_DIAS_NA_AGENDA,
} from "@/lib/services/servidor";

/**
 * GET /api/laboratorios/[id]/agenda
 * Parâmetros opcionais: inicio e fim (AAAA-MM-DD). Sem eles, devolve a
 * semana da data de referência da demonstração (segunda a sexta).
 */
export async function GET(
  request: NextRequest,
  ctx: RouteContext<"/api/laboratorios/[id]/agenda">,
) {
  const { id } = await ctx.params;
  const dados = dadosDoServidor();
  const laboratorio = buscarLaboratorioNaApi(dados, id);
  if (!laboratorio) return erro(404, `Laboratório não encontrado: ${id}.`);

  const q = request.nextUrl.searchParams;
  const segunda = startOfWeek(AGORA.data);
  const inicio = q.get("inicio") === null ? segunda : lerData(q.get("inicio"));
  const fim =
    q.get("fim") === null ? addDays(segunda, 4) : lerData(q.get("fim"));

  if (!inicio || !fim) {
    return erro(400, "Use datas no formato AAAA-MM-DD em inicio e fim.");
  }
  if (fim < inicio)
    return erro(400, "A data fim não pode ser antes de inicio.");
  if (addDays(inicio, MAXIMO_DE_DIAS_NA_AGENDA) < fim) {
    return erro(
      400,
      `O intervalo pode ter no máximo ${MAXIMO_DE_DIAS_NA_AGENDA} dias.`,
    );
  }

  const eventos = agendaDoLaboratorio(dados, id, inicio, fim);
  return ok(eventos, {
    laboratorio: { id: laboratorio.id, nome: laboratorio.nome },
    periodo: { inicio, fim },
    total: eventos.length,
  });
}
