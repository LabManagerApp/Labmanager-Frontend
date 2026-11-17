/*
 * Indicadores de resumo que o protótipo mostra como números fixos: não dá
 * para calculá-los a partir dos poucos dados de exemplo (são médias do
 * semestre e contagens históricas).
 */
export const INDICADORES = {
  /** Ocupação na semana, em %. */
  ocupacaoDaSemana: 68,
  /** Pontos acima (ou abaixo, se negativo) da semana anterior. */
  variacaoDaOcupacao: 5,
  /** Reservas que o sistema impediu por conflito no mês. */
  conflitosEvitados: 3,
} as const;
