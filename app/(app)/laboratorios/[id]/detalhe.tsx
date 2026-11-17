"use client";

import { useParams } from "next/navigation";

import { EmConstrucao } from "@/components/app/em-construcao";
import { useLaboratorio } from "@/lib/services";

export function Detalhe() {
  const { id } = useParams<{ id: string }>();
  const lab = useLaboratorio(id);
  return (
    <EmConstrucao
      titulo={lab ? lab.nome : "Laboratório não encontrado"}
      descricao={
        lab
          ? `${lab.local} · ${lab.capacidade} lugares`
          : "Confira o endereço ou volte para a lista de laboratórios."
      }
      fase={5}
    />
  );
}
