import { Pool, PoolConfig } from "pg";
import { SslMode } from "@prisma/client";
import { decryptJson } from "@/lib/encryption";

export interface ExternalCredentials {
  password: string;
}

export interface ExternalConnectionConfig {
  host: string;
  port: number;
  databaseName: string;
  username: string;
  sslMode: SslMode;
  encryptedCredentials: string;
}

export function createPostgresPool(config: ExternalConnectionConfig) {
  const credentials = decryptJson<ExternalCredentials>(config.encryptedCredentials);
  const ssl =
    config.sslMode === "DISABLE"
      ? false
      : config.sslMode === "PREFER"
        ? { rejectUnauthorized: false }
        : config.sslMode === "VERIFY_FULL"
          ? { rejectUnauthorized: true }
          : { rejectUnauthorized: true };

  const poolConfig: PoolConfig = {
    host: config.host,
    port: config.port,
    database: config.databaseName,
    user: config.username,
    password: credentials.password,
    ssl,
    connectionTimeoutMillis: 8000,
    idleTimeoutMillis: 10000,
    max: 3,
  };
  return new Pool(poolConfig);
}
