import type { Perfil } from "@/lib/domain/tipos";

export type Notificacao = { id: string; texto: string; quando: string };

/** Avisos do sino de cada perfil, do protótipo. */
export const NOTIFICACOES: Record<Perfil, Notificacao[]> = {
  aluno: [
    {
      id: "a1",
      texto: "Lab 06 em manutenção até sexta, 13 nov",
      quando: "Seg, 9 nov",
    },
    {
      id: "a2",
      texto: "Semana de Tecnologia no Lab 03 em 18 e 25 nov",
      quando: "Ter, 10 nov",
    },
  ],
  professor: [
    {
      id: "p1",
      texto: "Solicitação de Oficina de Git (23 nov) recebida",
      quando: "Hoje, 16h40",
    },
    {
      id: "p2",
      texto: "Oficina de Git (13 nov) aprovada no Lab 02",
      quando: "Ontem, 18h20",
    },
    {
      id: "p3",
      texto: "Reposição de Engenharia de Software negada",
      quando: "Ontem, 10h05",
    },
  ],
  coordenador: [
    {
      id: "c1",
      texto: "Nova solicitação: Modelagem de Negócios",
      quando: "Hoje, 17h02",
    },
    {
      id: "c2",
      texto: "Segurança de Redes está em conflito no Lab 05",
      quando: "Hoje, 11h20",
    },
    {
      id: "c3",
      texto: "Relatório de outubro disponível",
      quando: "Seg, 9 nov",
    },
  ],
  admin: [
    {
      id: "d1",
      texto: "Nova solicitação: Modelagem de Negócios",
      quando: "Hoje, 17h02",
    },
    {
      id: "d2",
      texto: "Nova solicitação: Oficina de Git",
      quando: "Hoje, 16h40",
    },
    {
      id: "d3",
      texto: "Lab 06 em manutenção até 13 nov",
      quando: "Seg, 9 nov",
    },
  ],
};
