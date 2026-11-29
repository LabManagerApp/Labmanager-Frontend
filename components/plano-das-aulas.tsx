import { WifiOff } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { formatShortDate } from "@/lib/date";
import { aulasPlanejadas, datasSemInternet } from "@/lib/domain/plano";
import type { Solicitacao } from "@/lib/domain/tipos";

/*
 * Plano das aulas de uma solicitação, como a planilha de grade pedia:
 * título, objetivo e as avaliações com a internet bloqueada. Aparece na
 * revisão, na fila do administrador e em Minhas reservas.
 */
export function PlanoDasAulas({
  solicitacao,
  titulo = "Plano das aulas",
}: {
  solicitacao: Pick<Solicitacao, "datas" | "planoDasAulas">;
  titulo?: string;
}) {
  const aulas = aulasPlanejadas(solicitacao);
  if (aulas.length === 0) return null;
  const semInternet = datasSemInternet(solicitacao).length;

  return (
    <section className="flex flex-col gap-2">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-subtitle">{titulo}</h3>
        <span className="text-body-sm text-ink-muted">
          {aulas.length} de {solicitacao.datas.length}{" "}
          {solicitacao.datas.length === 1 ? "aula" : "aulas"}
          {semInternet > 0 ? ` · ${semInternet} sem internet` : ""}
        </span>
      </div>
      <ul className="flex flex-col">
        {aulas.map((a) => (
          <li
            key={a.data}
            className="flex flex-wrap items-start gap-x-3 gap-y-1 border-t border-border py-2.5 first:border-t-0"
          >
            <span className="w-24 flex-none text-sm font-medium">
              {formatShortDate(a.data)}
            </span>
            <div className="min-w-0 flex-[1_1_200px]">
              <p className="text-sm">{a.titulo ?? "Sem título"}</p>
              {a.objetivo ? (
                <p className="text-xs text-ink-muted">{a.objetivo}</p>
              ) : null}
            </div>
            {a.semInternet ? (
              <Badge variant="pending">
                <WifiOff aria-hidden="true" className="size-3" />
                Avaliação sem internet
              </Badge>
            ) : null}
          </li>
        ))}
      </ul>
    </section>
  );
}
