type EnvShape = {
  apiBaseUrl: string;
  graphqlUrl: string;
};

function readRequiredEnv(key: keyof ImportMetaEnv): string {
  const value = import.meta.env[key];

  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`);
  }

  return value;
}

export const env: EnvShape = {
  apiBaseUrl: readRequiredEnv("VITE_API_BASE_URL"),
  graphqlUrl: readRequiredEnv("VITE_GRAPHQL_URL"),
};

