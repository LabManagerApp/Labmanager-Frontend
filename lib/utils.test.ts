import { cn } from "@/lib/utils";

// Teste de fumaça da Fase 0: prova que o Jest compila TypeScript
// e resolve o alias "@/". As regras de negócio chegam na Fase 2.
describe("cn", () => {
  it("junta classes condicionais", () => {
    expect(cn("px-2", false && "hidden", { "text-sm": true })).toBe(
      "px-2 text-sm",
    );
  });

  it("resolve conflito de utilitários do Tailwind ficando com o último", () => {
    expect(cn("px-2 py-1", "px-4")).toBe("py-1 px-4");
  });
});
