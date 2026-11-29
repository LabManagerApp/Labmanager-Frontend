import type { Usuario } from "@/lib/domain/tipos";

export const USUARIOS: Usuario[] = [
  {
    id: "beatriz-teles",
    nome: "Beatriz Teles",
    email: "beatriz.teles@unisantos.br",
    perfil: "aluno",
    cargo: "Aluna · SI",
  },
  {
    id: "marina-duarte",
    nome: "Marina Duarte",
    titulo: "Profa.",
    email: "marina.duarte@unisantos.br",
    perfil: "professor",
    cargo: "Professora",
  },
  {
    id: "paulo-nogueira",
    nome: "Paulo Nogueira",
    titulo: "Prof.",
    email: "paulo.nogueira@unisantos.br",
    perfil: "professor",
  },
  {
    id: "helena-costa",
    nome: "Helena Costa",
    titulo: "Profa.",
    email: "helena.costa@unisantos.br",
    perfil: "professor",
  },
  {
    id: "andre-pires",
    nome: "André Pires",
    titulo: "Prof.",
    email: "andre.pires@unisantos.br",
    perfil: "professor",
  },
  {
    id: "rui-moraes",
    nome: "Rui Moraes",
    titulo: "Prof.",
    email: "rui.moraes@unisantos.br",
    perfil: "professor",
  },
  {
    id: "lucia-andrade",
    nome: "Lúcia Andrade",
    titulo: "Profa.",
    email: "lucia.andrade@unisantos.br",
    perfil: "coordenador",
    cargo: "Coordenadora · SI",
  },
  {
    id: "carlos-lima",
    nome: "Carlos Lima",
    email: "carlos.lima@unisantos.br",
    perfil: "admin",
    cargo: "Administrador",
  },
  { id: "coordenacao-si", nome: "Coordenação de SI", perfil: "coordenador" },
];

/** Usuário de cada perfil na demonstração (os mesmos e-mails do login). */
export const USUARIO_DEMO = {
  aluno: "beatriz-teles",
  professor: "marina-duarte",
  coordenador: "lucia-andrade",
  admin: "carlos-lima",
} as const;
