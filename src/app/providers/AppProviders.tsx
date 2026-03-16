import type { PropsWithChildren } from "react";
import { GraphQLProvider } from "./GraphQLProvider";
import { RootStoreProvider } from "./RootStoreProvider";

export function AppProviders({ children }: PropsWithChildren) {
  return (
    <GraphQLProvider>
      <RootStoreProvider>{children}</RootStoreProvider>
    </GraphQLProvider>
  );
}

