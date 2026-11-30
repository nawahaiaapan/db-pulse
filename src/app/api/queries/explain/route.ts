import { prisma } from "@/lib/prisma";
import { jsonError, jsonSuccess, requireUser } from "@/lib/api";
import { validateReadOnlySql } from "@/lib/sql-validator";
import { createPostgresPool } from "@/lib/postgres";

export async function POST(request: Request) {
  const user = await requireUser();
  if (!user) return jsonError("Authentication required.", 401, "UNAUTHORIZED");
  const { connectionId, sql } = await request.json();
  if (typeof connectionId !== "string" || typeof sql !== "string") {
    return jsonError("Connection and SQL are required.", 422, "VALIDATION_ERROR");
  }
  const connection = await prisma.databaseConnection.findFirst({
    where: { id: connectionId, userId: user.id },
  });
  if (!connection) return jsonError("Connection not found.", 404, "NOT_FOUND");
  const sqlError = validateReadOnlySql(sql);
  if (sqlError) return jsonError(sqlError, 422, "BLOCKED_SQL");

  const pool = createPostgresPool(connection);
  try {
    const plan = await pool.query(
      `EXPLAIN (FORMAT JSON, COSTS TRUE) ${sql.replace(/^EXPLAIN(?:\s+\([^)]*\))?\s*/i, "").replace(/;$/, "")}`,
    );
    return jsonSuccess({ plan: plan.rows[0]["QUERY PLAN"] });
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : "Unable to explain query", 422, "EXPLAIN_ERROR");
  } finally {
    await pool.end();
  }
}
