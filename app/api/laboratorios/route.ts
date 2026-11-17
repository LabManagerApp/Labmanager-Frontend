import type { NextRequest } from "next/server";

import { erro, ok } from "@/lib/api/resposta";
import {
  dadosDoServidor,
  listarLaboratorios,
  type FiltrosDeLaboratorios,
} from "@/lib/services/servidor";

/**
 * GET /api/laboratorios
 * Parâmetros opcionais: bloco, projetor (true ou false), capacidadeMinima e
 * situacao (livre ou ocupado, agora). Cada laboratório traz statusAgora.
 */
export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams;
  const filtros: FiltrosDeLaboratorios = {};

  const bloco = q.get("bloco");
  if (bloco) filtros.bloco = bloco;

  const projetor = q.get("projetor");
  if (projetor !== null) {
    if (projetor !== "true" && projetor !== "false") {
      return erro(400, "O parâmetro projetor aceita true ou false.");
    }
    filtros.projetor = projetor === "true";
  }

  const capacidade = q.get("capacidadeMinima");
  if (capacidade !== null) {
    const n = Number(capacidade);
    if (!Number.isInteger(n) || n < 0) {
      return erro(
        400,
        "O parâmetro capacidadeMinima aceita um número inteiro.",
      );
    }
    filtros.capacidadeMinima = n;
  }

  const situacao = q.get("situacao");
  if (situacao !== null) {
    if (situacao !== "livre" && situacao !== "ocupado") {
      return erro(400, "O parâmetro situacao aceita livre ou ocupado.");
    }
    filtros.situacao = situacao;
  }

  const lista = listarLaboratorios(dadosDoServidor(), filtros);
  return ok(lista, { total: lista.length });
}
