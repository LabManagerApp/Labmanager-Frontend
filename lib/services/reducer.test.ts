import { ocupacao } from "@/lib/domain/agenda";
import { AGORA } from "@/lib/mocks";

import {
  carregarEstado,
  CHAVE_DO_ESTADO,
  estadoInicial,
  salvarEstado,
} from "./estado";
import { proximoIdDeSolicitacao, reducer, type Acao } from "./reducer";

const admin = "carlos-lima";
const professora = "marina-duarte";

function aplicar(...acoes: Acao[]) {
  return acoes.reduce(reducer, estadoInicial());
}

const solicitacao = (estado: ReturnType<typeof estadoInicial>, id: string) =>
  estado.solicitacoes.find((s) => s.id === id)!;

describe("aprovar", () => {
  it("aprova, registra o histórico e ocupa o laboratório nas datas", () => {
    const estado = aplicar({
      tipo: "aprovar",
      solicitacaoId: "r1",
      labId: "lab-07",
      agora: AGORA,
      autorId: admin,
    });
    const r1 = solicitacao(estado, "r1");
    expect(r1.status).toBe("aprovada");
    expect(r1.labAtribuido).toBe("lab-07");
    expect(r1.historico[0]).toEqual({
      data: "2026-11-12",
      texto: "Aprovada, Lab 07 atribuído",
      autorId: admin,
    });
    expect(ocupacao(estado, "lab-07", "2026-11-16", 4)).toMatchObject({
      tipo: "grade",
      disciplina: "Banco de Dados",
      responsavel: "Prof. Paulo Nogueira",
    });
  });

  it("não aprova duas vezes", () => {
    const uma = aplicar({
      tipo: "aprovar",
      solicitacaoId: "r1",
      labId: "lab-07",
      agora: AGORA,
      autorId: admin,
    });
    const duas = reducer(uma, {
      tipo: "aprovar",
      solicitacaoId: "r1",
      labId: "lab-01",
      agora: AGORA,
      autorId: admin,
    });
    expect(duas).toBe(uma);
  });
});

describe("negar", () => {
  it("exige justificativa de 20 caracteres", () => {
    const inicial = estadoInicial();
    const curta = reducer(inicial, {
      tipo: "negar",
      solicitacaoId: "r2",
      justificativa: "Sem vaga",
      agora: AGORA,
      autorId: admin,
    });
    expect(curta).toBe(inicial);

    const ok = reducer(inicial, {
      tipo: "negar",
      solicitacaoId: "r2",
      justificativa: "  Lab 01 ocupado por Estrutura de Dados.  ",
      agora: AGORA,
      autorId: admin,
    });
    expect(solicitacao(ok, "r2")).toMatchObject({
      status: "negada",
      justificativa: "Lab 01 ocupado por Estrutura de Dados.",
    });
  });
});

describe("cancelar", () => {
  it("cancela uma aula da grade e libera só aquela data", () => {
    const estado = aplicar({
      tipo: "cancelarAula",
      solicitacaoId: "r9",
      aula: "2026-11-18",
      agora: AGORA,
      autorId: professora,
    });
    expect(ocupacao(estado, "lab-03", "2026-11-18", 4)).toBeNull();
    expect(ocupacao(estado, "lab-03", "2026-11-25", 4)).not.toBeNull();
    expect(solicitacao(estado, "r9").historico[0].texto).toBe(
      "Aula de 18 nov cancelada",
    );
  });

  it("respeita o prazo de 24 horas", () => {
    const inicial = estadoInicial();
    const estado = reducer(inicial, {
      tipo: "cancelarAula",
      solicitacaoId: "r10",
      aula: "2026-11-13",
      agora: AGORA,
      autorId: professora,
    });
    expect(estado).toBe(inicial);
  });

  it("cancelar a única aula de uma avulsa encerra a reserva", () => {
    const estado = aplicar(
      {
        tipo: "aprovar",
        solicitacaoId: "r6",
        labId: "lab-07",
        agora: AGORA,
        autorId: admin,
      },
      {
        tipo: "cancelarAula",
        solicitacaoId: "r6",
        aula: "2026-11-25",
        agora: AGORA,
        autorId: professora,
      },
    );
    expect(solicitacao(estado, "r6")).toMatchObject({ status: "cancelada" });
    expect(solicitacao(estado, "r6").historico[0].texto).toBe(
      "Reserva cancelada",
    );
    expect(ocupacao(estado, "lab-07", "2026-11-25", 4)).toBeNull();
  });

  it("cancelar todas deixa de fora a aula que está a menos de 24 horas", () => {
    // r7: quintas às 20h35; a de hoje (12 nov) começa daqui a 1h35.
    const estado = aplicar({
      tipo: "cancelarAulasRestantes",
      solicitacaoId: "r7",
      agora: AGORA,
      autorId: professora,
    });
    expect(solicitacao(estado, "r7").status).toBe("aprovada");
    expect(solicitacao(estado, "r7").historico[0].texto).toBe(
      "Aulas canceladas, menos a de 12 nov (fora do prazo)",
    );
    expect(ocupacao(estado, "lab-02", "2026-11-12", 5)).not.toBeNull();
    expect(ocupacao(estado, "lab-02", "2026-11-19", 5)).toBeNull();
  });

  it("não cancela nada quando todas as restantes estão fora do prazo", () => {
    const inicial = estadoInicial();
    const estado = reducer(inicial, {
      tipo: "cancelarAulasRestantes",
      solicitacaoId: "r10",
      agora: AGORA,
      autorId: professora,
    });
    expect(estado).toBe(inicial);
  });

  it("cancela as aulas restantes e mantém as que já passaram", () => {
    const estado = aplicar({
      tipo: "cancelarAulasRestantes",
      solicitacaoId: "r9",
      agora: AGORA,
      autorId: professora,
    });
    expect(solicitacao(estado, "r9").status).toBe("cancelada");
    expect(ocupacao(estado, "lab-03", "2026-11-11", 4)).not.toBeNull();
    expect(ocupacao(estado, "lab-03", "2026-11-18", 4)).toBeNull();
    expect(ocupacao(estado, "lab-03", "2026-12-09", 4)).toBeNull();
  });

  it("cancela uma solicitação pendente", () => {
    const estado = aplicar({
      tipo: "cancelarSolicitacao",
      solicitacaoId: "r3",
      agora: AGORA,
      autorId: professora,
    });
    expect(solicitacao(estado, "r3").status).toBe("cancelada");
  });
});

describe("criar solicitação", () => {
  it("entra como pendente, com o próximo id", () => {
    const inicial = estadoInicial();
    const id = proximoIdDeSolicitacao(inicial);
    expect(id).toBe("r12");
    const estado = reducer(inicial, {
      tipo: "criarSolicitacao",
      id,
      agora: AGORA,
      solicitacao: {
        disciplina: "Interação Humano-Computador",
        professorId: professora,
        curso: "Sistemas de Informação · 6º semestre · Noturno",
        alunos: 34,
        tipo: "grade",
        horarios: [5],
        datas: ["2026-12-02", "2026-12-09"],
        labPreferido: "lab-04",
        projetor: true,
        softwares: ["VS Code"],
      },
    });
    expect(solicitacao(estado, "r12")).toMatchObject({
      status: "pendente",
      enviadaEm: "2026-11-12",
      historico: [{ texto: "Solicitação enviada", autorId: professora }],
    });
  });
});

describe("salvar laboratório", () => {
  it("cadastra um laboratório novo e edita um existente", () => {
    const inicial = estadoInicial();
    const lab03 = inicial.laboratorios.find((l) => l.id === "lab-03")!;
    const estado = aplicar(
      {
        tipo: "salvarLaboratorio",
        laboratorio: {
          id: "lab-09",
          nome: "Lab 09",
          bloco: "Bloco D",
          local: "Bloco D, 1º andar",
          capacidade: 32,
          projetor: false,
          softwares: ["VS Code"],
        },
      },
      {
        tipo: "salvarLaboratorio",
        laboratorio: {
          ...lab03,
          capacidade: 44,
          manutencao: { inicio: "2026-11-18", fim: "2026-11-18" },
        },
      },
    );
    expect(estado.laboratorios).toHaveLength(inicial.laboratorios.length + 1);
    expect(estado.laboratorios.find((l) => l.id === "lab-03")?.capacidade).toBe(
      44,
    );
    // A manutenção nova fecha o laboratório nesse dia.
    expect(ocupacao(estado, "lab-03", "2026-11-18", 5)?.tipo).toBe(
      "manutencao",
    );
  });
});

describe("restaurar e persistir", () => {
  it("restaurar volta aos dados de demonstração", () => {
    const mexido = aplicar({
      tipo: "aprovar",
      solicitacaoId: "r1",
      labId: "lab-07",
      agora: AGORA,
      autorId: admin,
    });
    expect(reducer(mexido, { tipo: "restaurar" })).toEqual(estadoInicial());
  });

  it("salva e carrega do armazenamento", () => {
    const memoria = new Map<string, string>();
    const storage = {
      getItem: (k: string) => memoria.get(k) ?? null,
      setItem: (k: string, v: string) => void memoria.set(k, v),
    };
    const estado = aplicar({
      tipo: "marcarNotificacoesLidas",
      perfil: "professor",
    });
    salvarEstado(storage, estado);
    expect(carregarEstado(storage)).toEqual(estado);
  });

  it("ignora estado corrompido ou de outra versão", () => {
    const storage = (valor: string) => ({ getItem: () => valor });
    expect(carregarEstado(storage("{quebrado"))).toBeNull();
    expect(carregarEstado(storage(JSON.stringify({ versao: 1 })))).toBeNull();
    expect(carregarEstado(undefined)).toBeNull();
    expect(CHAVE_DO_ESTADO).toBe("labmanager:demo");
  });
});

describe("pedido com dois horários", () => {
  const pedido = {
    disciplina: "Engenharia de Software",
    professorId: professora,
    curso: "Sistemas de Informação · 5º semestre · Noturno",
    alunos: 40,
    tipo: "grade" as const,
    horarios: [4, 5],
    datas: ["2026-12-02", "2026-12-09"],
    labPreferido: "lab-07",
    projetor: true,
    softwares: [],
  };

  it("a aprovação ocupa o laboratório nos dois horários", () => {
    const estado = aplicar(
      {
        tipo: "criarSolicitacao",
        id: "r12",
        agora: AGORA,
        solicitacao: pedido,
      },
      {
        tipo: "aprovar",
        solicitacaoId: "r12",
        labId: "lab-07",
        agora: AGORA,
        autorId: admin,
      },
    );
    expect(
      estado.reservas.filter((r) => r.solicitacaoId === "r12"),
    ).toHaveLength(2);
    expect(ocupacao(estado, "lab-07", "2026-12-02", 4)).toMatchObject({
      disciplina: "Engenharia de Software",
    });
    expect(ocupacao(estado, "lab-07", "2026-12-02", 5)).toMatchObject({
      disciplina: "Engenharia de Software",
    });
  });

  it("cancelar uma aula libera os dois horários dessa data", () => {
    const estado = aplicar(
      {
        tipo: "criarSolicitacao",
        id: "r12",
        agora: AGORA,
        solicitacao: pedido,
      },
      {
        tipo: "aprovar",
        solicitacaoId: "r12",
        labId: "lab-07",
        agora: AGORA,
        autorId: admin,
      },
      {
        tipo: "cancelarAula",
        solicitacaoId: "r12",
        aula: "2026-12-02",
        agora: AGORA,
        autorId: professora,
      },
    );
    expect(ocupacao(estado, "lab-07", "2026-12-02", 4)).toBeNull();
    expect(ocupacao(estado, "lab-07", "2026-12-02", 5)).toBeNull();
    expect(ocupacao(estado, "lab-07", "2026-12-09", 5)).not.toBeNull();
  });
});

describe("cancelamento pela coordenação", () => {
  const coordenadora = "lucia-andrade";
  const motivo = "Laboratório interditado para manutenção elétrica.";

  it("cancela a menos de 24 horas, o que o professor não pode", () => {
    // r10: Oficina de Git, avulsa, sexta 13 nov às 18h45 (menos de 24 horas).
    const peloProfessor = aplicar({
      tipo: "cancelarAula",
      solicitacaoId: "r10",
      aula: "2026-11-13",
      agora: AGORA,
      autorId: professora,
    });
    expect(solicitacao(peloProfessor, "r10").status).toBe("aprovada");

    const estado = aplicar({
      tipo: "cancelarPelaGestao",
      solicitacaoId: "r10",
      aulas: ["2026-11-13"],
      justificativa: motivo,
      agora: AGORA,
      autorId: coordenadora,
    });
    const r10 = solicitacao(estado, "r10");
    expect(r10.status).toBe("cancelada");
    expect(r10.historico[0]).toEqual({
      data: "2026-11-12",
      texto: `Reserva cancelada: ${motivo}`,
      autorId: coordenadora,
    });
    expect(ocupacao(estado, "lab-02", "2026-11-13", 4)).toBeNull();
  });

  it("cancela uma aula da grade e o resto continua", () => {
    // r7: quintas às 20h35; a de hoje (12 nov) ainda vai acontecer.
    const estado = aplicar({
      tipo: "cancelarPelaGestao",
      solicitacaoId: "r7",
      aulas: ["2026-11-12"],
      justificativa: motivo,
      agora: AGORA,
      autorId: coordenadora,
    });
    expect(solicitacao(estado, "r7").status).toBe("aprovada");
    expect(solicitacao(estado, "r7").historico[0].texto).toBe(
      `Aula de 12 nov cancelada: ${motivo}`,
    );
    expect(ocupacao(estado, "lab-02", "2026-11-12", 5)).toBeNull();
    expect(ocupacao(estado, "lab-02", "2026-11-19", 5)).not.toBeNull();
  });

  it("sem justificativa ou com aula que já passou, não muda nada", () => {
    const inicial = estadoInicial();
    expect(
      reducer(inicial, {
        tipo: "cancelarPelaGestao",
        solicitacaoId: "r7",
        aulas: ["2026-11-19"],
        justificativa: "Curta",
        agora: AGORA,
        autorId: coordenadora,
      }),
    ).toBe(inicial);
    expect(
      reducer(inicial, {
        tipo: "cancelarPelaGestao",
        solicitacaoId: "r7",
        aulas: ["2026-11-05"],
        justificativa: motivo,
        agora: AGORA,
        autorId: coordenadora,
      }),
    ).toBe(inicial);
  });
});

describe("calendário do semestre", () => {
  it("um feriado novo tira as aulas do dia; remover devolve", () => {
    const comFeriado = aplicar({
      tipo: "adicionarPeriodoSemAula",
      periodo: {
        id: "p-x",
        inicio: "2026-11-18",
        fim: "2026-11-18",
        descricao: "Dia da Universidade",
        tipo: "feriado",
      },
    });
    expect(comFeriado.feriados).toContain("2026-11-18");
    expect(ocupacao(comFeriado, "lab-03", "2026-11-18", 4)).toBeNull();

    const semFeriado = reducer(comFeriado, {
      tipo: "removerPeriodoSemAula",
      id: "p-x",
    });
    expect(semFeriado.feriados).not.toContain("2026-11-18");
    expect(ocupacao(semFeriado, "lab-03", "2026-11-18", 4)).not.toBeNull();
  });

  it("salva o semestre com outro prazo de grade", () => {
    const estado = aplicar({
      tipo: "salvarSemestre",
      semestre: { ...estadoInicial().semestre, prazoGrade: "2026-11-10" },
    });
    expect(estado.semestre.prazoGrade).toBe("2026-11-10");
  });
});

describe("salvar usuário", () => {
  it("cadastra um usuário novo e desativa outro", () => {
    const inicial = estadoInicial();
    const paulo = inicial.usuarios.find((u) => u.id === "paulo-nogueira")!;
    const estado = aplicar(
      {
        tipo: "salvarUsuario",
        usuario: {
          id: "ana-prado",
          nome: "Ana Prado",
          email: "ana.prado@unisantos.br",
          perfil: "professor",
        },
      },
      { tipo: "salvarUsuario", usuario: { ...paulo, ativo: false } },
    );
    expect(estado.usuarios).toHaveLength(inicial.usuarios.length + 1);
    expect(estado.usuarios.find((u) => u.id === "paulo-nogueira")?.ativo).toBe(
      false,
    );
  });
});
