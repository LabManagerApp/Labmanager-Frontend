export type Aviso = {
  id: string;
  tipo: "warning" | "info";
  titulo: string;
  texto: string;
};

/** Avisos da aba "Avisos" do aluno no celular (Mobile.dc.html). */
export const AVISOS_DO_ALUNO: Aviso[] = [
  {
    id: "manutencao-lab-06",
    tipo: "warning",
    titulo: "Lab 06 em manutenção",
    texto: "Volta a funcionar na segunda, 16 nov.",
  },
  {
    id: "semana-de-tecnologia",
    tipo: "info",
    titulo: "Semana de Tecnologia",
    texto: "O Lab 03 recebe o evento em 18 e 25 nov, das 20h35 às 22h15.",
  },
];
