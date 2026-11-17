"use client";

import * as React from "react";

import {
  carregarEstado,
  estadoInicial,
  salvarEstado,
  type EstadoDemo,
} from "./estado";
import { reducer, type Acao } from "./reducer";

type Store = {
  estado: EstadoDemo;
  dispatch: React.Dispatch<Acao>;
  /** Já leu o que estava salvo no navegador. */
  carregado: boolean;
};

const StoreContext = React.createContext<Store | null>(null);

function storageDoNavegador(): Storage | undefined {
  try {
    return window.localStorage;
  } catch {
    return undefined;
  }
}

/**
 * Guarda o estado da demonstração (Context + useReducer) e o mantém no
 * localStorage. O servidor e a primeira renderização usam os dados iniciais;
 * o que estava salvo entra logo depois, no navegador.
 */
type Interno = { estado: EstadoDemo; carregado: boolean };
type AcaoInterna = Acao | { tipo: "hidratar"; salvo: EstadoDemo | null };

function reducerInterno(atual: Interno, acao: AcaoInterna): Interno {
  if (acao.tipo === "hidratar") {
    return { estado: acao.salvo ?? atual.estado, carregado: true };
  }
  const estado = reducer(atual.estado, acao);
  return estado === atual.estado ? atual : { ...atual, estado };
}

function inicial(): Interno {
  return { estado: estadoInicial(), carregado: false };
}

/**
 * Guarda o estado da demonstração (Context + useReducer) e o mantém no
 * localStorage. O servidor e a primeira renderização usam os dados iniciais;
 * o que estava salvo entra logo depois, no navegador.
 */
export function DemoStoreProvider({ children }: { children: React.ReactNode }) {
  const [{ estado, carregado }, dispatchInterno] = React.useReducer(
    reducerInterno,
    undefined,
    inicial,
  );

  React.useEffect(() => {
    dispatchInterno({
      tipo: "hidratar",
      salvo: carregarEstado(storageDoNavegador()),
    });
  }, []);

  React.useEffect(() => {
    if (carregado) salvarEstado(storageDoNavegador(), estado);
  }, [estado, carregado]);

  const valor = React.useMemo(
    () => ({
      estado,
      dispatch: dispatchInterno as React.Dispatch<Acao>,
      carregado,
    }),
    [estado, carregado],
  );
  return (
    <StoreContext.Provider value={valor}>{children}</StoreContext.Provider>
  );
}

export function useStore(): Store {
  const store = React.useContext(StoreContext);
  if (!store) {
    throw new Error("Use os serviços dentro de <DemoStoreProvider>.");
  }
  return store;
}
