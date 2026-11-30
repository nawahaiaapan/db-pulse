import { createPostgresPool } from "@/lib/postgres";
import type { DatabaseConnection } from "@prisma/client";

export interface CollectedMetrics {
  activeConnections: number;
  maxConnections: number;
  databaseSizeBytes: bigint;
  commits: bigint;
  rollbacks: bigint;
  transactionsPerSecond: number;
  cacheHitRatio: number;
  uptimeSeconds: bigint;
  longRunningQueries: number;
  waitingConnections: number;
  metricsJson: Record<string, unknown>;
}

export async function collectPostgresMetrics(connection: DatabaseConnection): Promise<CollectedMetrics> {
  const pool = createPostgresPool(connection);
  try {
    const result = await pool.query(`
      SELECT
        (SELECT count(*)::int FROM pg_stat_activity WHERE datname = current_database()) AS "activeConnections",
        (SELECT setting::int FROM pg_settings WHERE name = 'max_connections') AS "maxConnections",
        pg_database_size(current_database())::bigint AS "databaseSizeBytes",
        COALESCE((SELECT xact_commit FROM pg_stat_database WHERE datname = current_database()), 0)::bigint AS commits,
        COALESCE((SELECT xact_rollback FROM pg_stat_database WHERE datname = current_database()), 0)::bigint AS rollbacks,
        COALESCE((SELECT blks_hit * 100.0 / NULLIF(blks_hit + blks_read, 0) FROM pg_stat_database WHERE datname = current_database()), 0)::float AS "cacheHitRatio",
        EXTRACT(EPOCH FROM (clock_timestamp() - pg_postmaster_start_time()))::bigint AS "uptimeSeconds",
        (SELECT count(*)::int FROM pg_stat_activity WHERE datname = current_database() AND state = 'active' AND query_start IS NOT NULL AND clock_timestamp() - query_start > interval '30 seconds') AS "longRunningQueries",
        (SELECT count(*)::int FROM pg_stat_activity WHERE datname = current_database() AND wait_event IS NOT NULL) AS "waitingConnections"
    `);
    const row = result.rows[0] as {
      activeConnections: number;
      maxConnections: number;
      databaseSizeBytes: string;
      commits: string;
      rollbacks: string;
      transactionsPerSecond?: number;
      cacheHitRatio: number;
      uptimeSeconds: string;
      longRunningQueries: number;
      waitingConnections: number;
    };
    return {
      activeConnections: Number(row.activeConnections),
      maxConnections: Number(row.maxConnections),
      databaseSizeBytes: BigInt(row.databaseSizeBytes),
      commits: BigInt(row.commits),
      rollbacks: BigInt(row.rollbacks),
      transactionsPerSecond: 0,
      cacheHitRatio: Number(row.cacheHitRatio),
      uptimeSeconds: BigInt(row.uptimeSeconds),
      longRunningQueries: Number(row.longRunningQueries),
      waitingConnections: Number(row.waitingConnections),
      metricsJson: {
        serverVersion: (await pool.query("SELECT current_setting('server_version') AS version")).rows[0],
      },
    };
  } finally {
    await pool.end();
  }
}
