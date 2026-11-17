import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

/** Página provisória: a rota e o acesso já funcionam; a tela vem depois. */
export function EmConstrucao({
  titulo,
  descricao,
  fase,
}: {
  titulo: string;
  descricao: string;
  fase: number;
}) {
  return (
    <div className="flex flex-col gap-6 pt-4 md:pt-8">
      <div className="flex flex-col gap-1">
        <h1 className="text-page-title">{titulo}</h1>
        <p className="text-ink-muted">{descricao}</p>
      </div>
      <Alert variant="info" role="note" className="max-w-2xl">
        <AlertTitle>Tela em construção</AlertTitle>
        <AlertDescription>
          Esta tela chega na Fase {fase}. A navegação e o controle de acesso por
          perfil já funcionam.
        </AlertDescription>
      </Alert>
    </div>
  );
}
