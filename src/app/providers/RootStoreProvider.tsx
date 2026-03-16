import type { PropsWithChildren } from "react";
import { createContext, useContext } from "react";
import { RootStore } from "../../shared/store/RootStore";

const rootStore = new RootStore();
const RootStoreContext = createContext<RootStore>(rootStore);

export function RootStoreProvider({ children }: PropsWithChildren) {
  return (
    <RootStoreContext.Provider value={rootStore}>
      {children}
    </RootStoreContext.Provider>
  );
}

export function useRootStore() {
  return useContext(RootStoreContext);
}

