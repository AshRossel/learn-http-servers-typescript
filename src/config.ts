import { MigrationConfig } from "drizzle-orm/migrator";

type Config = {
  api: APIConfig;
  db: DBConfig;
  jwt: JWTConfig;
};

type APIConfig = {
  fileServerHits: number;
  port: number;
  platform: string;
  polkaApiKey: string;
};

type DBConfig = {
  url: string;
  migrationConfig: MigrationConfig;
};

type JWTConfig = {
  privateKey: string;
  publicKey: string;
  issuer: string;
  tokenDuration: number;
  refreshTokenDuration: number;
};

process.loadEnvFile();

function envOrThrow(key: string) {
  const value = process.env[key];
  if (!value) {
    throw new Error(`Environment variable ${key} is not set`);
  }
  return value;
}

const migrationConfig: MigrationConfig = {
  migrationsFolder: "./src/db/migrations",
};

export const config: Config = {
  api: {
    fileServerHits: 0,
    port: Number(envOrThrow("PORT")),
    platform: envOrThrow("PLATFORM"),
    polkaApiKey: envOrThrow("POLKA_API_KEY"),
  },
  db: {
    url: envOrThrow("DB_URL"),
    migrationConfig: migrationConfig,
  },
  jwt: {
    privateKey: envOrThrow("JWT_PRIVATE_KEY"),
    publicKey: envOrThrow("JWT_PUBLIC_KEY"),
    issuer: "chirpy",
    tokenDuration: 60 * 60, // Em horas porque o jwt.sign espera o número em segundos
    refreshTokenDuration: 60 * 60 * 24 * 60 * 1000, // Aqui é nós mesmos que controla, então será 60d em ms
  },
};
