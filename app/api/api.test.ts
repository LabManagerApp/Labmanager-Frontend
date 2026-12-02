import { NextRequest } from "next/server";

import { GET as agenda } from "./laboratorios/[id]/agenda/route";
import { GET as laboratorio } from "./laboratorios/[id]/route";
import { GET as laboratorios } from "./laboratorios/route";
import { GET as reservas } from "./reservas/route";
import { GET as solicitacoes } from "./solicitacoes/route";

const req = (caminho: string) =>
  new NextRequest(`http://localhost:3000${caminho}`);
const ctx = (id: string) => ({ params: Promise.resolve({ id }) }) as never;

async function corpo(resposta: Response) {
  return { status: resposta.status, json: await resposta.json() };
}

describe("GET /api/laboratorios", () => {
  it("lista os 8 laboratórios", async () => {
    const { status, json } = await corpo(
      await laboratorios(req("/api/laboratorios")),
    );
    expect(status).toBe(200);
    expect(json.total).toBe(8);
    expect(json.dados[2]).toMatchObject({
      id: "lab-03",
      nome: "Lab 03",
      capacidade: 40,
      statusAgora: { estado: "livre" },
    });
  });

  it("aceita filtros", async () => {
    const { json } = await corpo(
      await laboratorios(
        req(
          "/api/laboratorios?situacao=livre&projetor=true&capacidadeMinima=40",
        ),
      ),
    );
    expect(json.dados.map((l: { id: string }) => l.id)).toEqual([
      "lab-03",
      "lab-07",
    ]);
  });

  it("recusa parâmetros inválidos com 400", async () => {
    for (const q of [
      "projetor=talvez",
      "capacidadeMinima=abc",
      "situacao=ontem",
    ]) {
      const { status, json } = await corpo(
        await laboratorios(req(`/api/laboratorios?${q}`)),
      );
      expect(status).toBe(400);
      expect(json.erro).toEqual(expect.any(String));
    }
  });
});

describe("GET /api/laboratorios/[id]", () => {
  it("devolve o laboratório ou 404", async () => {
    expect(
      (
        await corpo(
          await laboratorio(req("/api/laboratorios/lab-05"), ctx("lab-05")),
        )
      ).json.dados.nome,
    ).toBe("Lab 05");
    const naoExiste = await corpo(
      await laboratorio(req("/api/laboratorios/lab-99"), ctx("lab-99")),
    );
    expect(naoExiste.status).toBe(404);
    expect(naoExiste.json.erro).toContain("lab-99");
  });
});

describe("GET /api/laboratorios/[id]/agenda", () => {
  it("sem parâmetros devolve a semana de 12 nov", async () => {
    const { status, json } = await corpo(
      await agenda(req("/api/laboratorios/lab-03/agenda"), ctx("lab-03")),
    );
    expect(status).toBe(200);
    expect(json.periodo).toEqual({ inicio: "2026-11-09", fim: "2026-11-13" });
    expect(json.laboratorio).toEqual({ id: "lab-03", nome: "Lab 03" });
    expect(json.total).toBe(4);
  });

  it("aceita um intervalo", async () => {
    const { json } = await corpo(
      await agenda(
        req("/api/laboratorios/lab-03/agenda?inicio=2026-11-18&fim=2026-11-18"),
        ctx("lab-03"),
      ),
    );
    expect(json.dados.map((e: { titulo: string }) => e.titulo)).toEqual([
      "Algoritmos",
      "Engenharia de Software",
      "Semana de Tecnologia",
    ]);
  });

  it("valida laboratório e datas", async () => {
    expect(
      (
        await corpo(
          await agenda(req("/api/laboratorios/lab-99/agenda"), ctx("lab-99")),
        )
      ).status,
    ).toBe(404);
    for (const q of [
      "inicio=ontem",
      "inicio=2026-11-20&fim=2026-11-10",
      "inicio=2026-01-01&fim=2026-12-31",
    ]) {
      expect(
        (
          await corpo(
            await agenda(
              req(`/api/laboratorios/lab-03/agenda?${q}`),
              ctx("lab-03"),
            ),
          )
        ).status,
      ).toBe(400);
    }
  });
});

describe("GET /api/solicitacoes e /api/reservas", () => {
  it("lista e filtra solicitações", async () => {
    expect(
      (await corpo(await solicitacoes(req("/api/solicitacoes")))).json.total,
    ).toBe(11);
    const pendentes = await corpo(
      await solicitacoes(req("/api/solicitacoes?status=pendente&tipo=grade")),
    );
    expect(pendentes.json.dados.map((s: { id: string }) => s.id)).toEqual([
      "r1",
      "r4",
    ]);
    expect(
      (await corpo(await solicitacoes(req("/api/solicitacoes?status=sumiu"))))
        .status,
    ).toBe(400);
  });

  it("lista e filtra reservas", async () => {
    const todas = await corpo(await reservas(req("/api/reservas")));
    expect(todas.json.total).toBe(28);
    const dia = await corpo(
      await reservas(req("/api/reservas?labId=lab-03&data=2026-11-18")),
    );
    expect(dia.json.total).toBe(3);
    expect(
      (await corpo(await reservas(req("/api/reservas?data=18-11-2026"))))
        .status,
    ).toBe(400);
    expect(
      (await corpo(await reservas(req("/api/reservas?status=talvez")))).status,
    ).toBe(400);
  });

  it("não deixa o navegador guardar a resposta em cache", async () => {
    expect(
      (await reservas(req("/api/reservas"))).headers.get("cache-control"),
    ).toBe("no-store");
  });
});
