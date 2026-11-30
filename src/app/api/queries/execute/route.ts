import { prisma } from "@/lib/prisma";
import { jsonError, jsonSuccess, requireUser } from "@/lib/api";
import { sqlExecutionSchema } from "@/lib/validations";
import { validateReadOnlySql } from "@/lib/sql-validator";
import { createPostgresPool } from "@/lib/postgres";

export async function POST(request: Request) {
  const user = await requireUser();
  if (!user) return jsonError("Authentication required.", 401, "UNAUTHORIZED");
  const parsed = sqlExecutionSchema.safeParse(await request.json());
  if (!parsed.success) return jsonError("Invalid query request.", 422, "VALIDATION_ERROR");

  const connection = await prisma.databaseConnection.findFirst({
    where: { id: parsed.data.connectionId, userId: user.id },
  });
  if (!connection) return jsonError("Connection not found.", 404, "NOT_FOUND");

  const sqlError = validateReadOnlySql(parsed.data.sql);
  if (sqlError) return jsonError(sqlError, 422, "BLOCKED_SQL");

  const pool = createPostgresPool(connection);
  const client = await pool.connect();
  const started = performance.now();
  try {
    await client.query("BEGIN READ ONLY");
    await client.query(`SET LOCAL statement_timeout = ${parsed.data.timeoutMs}`);
    await client.query("SET LOCAL lock_timeout = '2s'");
    const wrapped = `SELECT * FROM (${parsed.data.sql.replace(/;$/, "")}) AS dbpulse_result LIMIT 500`;
    const result = await client.query(wrapped);
    await client.query("COMMIT");
    const executionTimeMs = Number((performance.now() - started).toFixed(2));

    await prisma.queryLog.create({
      data: {
        userId: user.id,
        connectionId: connection.id,
        sqlText: parsed.data.sql,
        status: "SUCCESS",
        executionTimeMs,
        rowsReturned: result.rowCount ?? 0,
      },
    });
    return jsonSuccess({
      columns: result.fields.map((field) => field.name),
      rows: result.rows,
      rowCount: result.rowCount ?? 0,
      executionTimeMs,
      status: "SUCCESS",
    });
  } catch (error) {
    await client.query("ROLLBACK").catch(() => undefined);
    const executionTimeMs = Number((performance.now() - started).toFixed(2));
    const message = error instanceof Error ? error.message : "Query failed";
    const pgError = error as { code?: string };
    await prisma.queryLog.create({
      data: {
        userId: user.id,
        connectionId: connection.id,
        sqlText: parsed.data.sql,
        status: pgError.code === "57014" ? "TIMEOUT" : "ERROR",
        executionTimeMs,
        errorCode: pgError.code,
        errorMessage: message,
      },
    });
    return jsonError(message, 422, pgError.code === "57014" ? "QUERY_TIMEOUT" : "QUERY_ERROR");
  } finally {
    client.release();
    await pool.end();
  }
}
