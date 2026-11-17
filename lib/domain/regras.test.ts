import { AGORA } from "@/lib/mocks";

import {
  datasFuturas,
  horasAteAAula,
  justificativaValida,
  podeCancelarAula,
} from "./regras";

describe("prazo de 24 horas para cancelar", () => {
  it("sexta, 13 nov, 19h00 está exatamente a 24 horas: bloqueado", () => {
    expect(horasAteAAula(AGORA, "2026-11-13", 4)).toBe(24);
    expect(podeCancelarAula(AGORA, "2026-11-13", 4)).toBe(false);
  });

  it("sexta, 13 nov, 20h50 está a mais de 24 horas: liberado", () => {
    expect(podeCancelarAula(AGORA, "2026-11-13", 5)).toBe(true);
  });

  it("aula de amanhã cedo ou que já passou não pode ser cancelada", () => {
    expect(podeCancelarAula(AGORA, "2026-11-13", 0)).toBe(false);
    expect(podeCancelarAula(AGORA, "2026-11-11", 4)).toBe(false);
  });

  it("aulas futuras de uma grade", () => {
    expect(
      datasFuturas(AGORA, ["2026-11-11", "2026-11-12", "2026-11-18"], 4),
    ).toEqual(["2026-11-18"]);
  });
});

describe("justificativa para negar", () => {
  it("exige pelo menos 20 caracteres, sem contar espaços nas pontas", () => {
    expect(justificativaValida("Laboratório ocupado")).toBe(false); // 19
    expect(justificativaValida("  Laboratório ocupado.  ")).toBe(true); // 20
  });
});
