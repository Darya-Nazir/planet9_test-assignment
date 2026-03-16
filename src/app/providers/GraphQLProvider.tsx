import type { PropsWithChildren } from "react";
import { Provider, cacheExchange, createClient, fetchExchange } from "urql";
import { env } from "../../shared/config/env";

const graphqlClient = createClient({
  url: env.graphqlUrl,
  exchanges: [cacheExchange, fetchExchange],
});

export function GraphQLProvider({ children }: PropsWithChildren) {
  return <Provider value={graphqlClient}>{children}</Provider>;
}

