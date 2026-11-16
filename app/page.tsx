// Página provisória da Fase 0. A rota raiz passa a redirecionar
// conforme o perfil quando o login e o RBAC chegarem (Fase 3).
export default function Home() {
  return (
    <main className="flex flex-1 items-center justify-center p-8">
      <div className="flex max-w-md flex-col gap-3 text-center">
        <h1 className="text-3xl font-normal tracking-tight">LabManager</h1>
        <p className="text-muted-foreground">
          Agendamento de laboratórios de informática da Universidade Católica de
          Santos. Projeto em construção.
        </p>
      </div>
    </main>
  );
}
