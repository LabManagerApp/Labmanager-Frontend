/**
 * Baixa um texto como arquivo, gerado no próprio navegador. O BOM no começo
 * faz o Excel abrir o CSV em UTF-8, com os acentos certos.
 */
export function baixarTexto(
  nome: string,
  conteudo: string,
  tipo = "text/csv;charset=utf-8",
): void {
  const blob = new Blob(["﻿", conteudo], { type: tipo });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = nome;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
