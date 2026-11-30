import { prisma } from "@/lib/prisma";
import { jsonError, jsonSuccess, requireUser } from "@/lib/api";
import { createPostgresPool } from "@/lib/postgres";

export async function POST(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  if (!user) return jsonError("Authentication required.", 401, "UNAUTHORIZED");
  const { id } = await params;
  const connection = await prisma.databaseConnection.findFirst({ where: { id, userId: user.id } });
  if (!connection) return jsonError("Connection not found.", 404, "NOT_FOUND");

  const pool = createPostgresPool(connection);
  try {
    const result = await pool.query(
      "SELECT current_setting('server_version') AS \"postgresVersion\", current_database() AS database",
    );
    await prisma.databaseConnection.update({
      where: { id },
      data: { status: "HEALTHY", lastCheckedAt: new Date(), connectionError: null },
    });
    return jsonSuccess({ connected: true, details: result.rows[0] });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Connection failed";
    await prisma.databaseConnection.update({
      where: { id },
      data: { status: "OFFLINE", lastCheckedAt: new Date(), connectionError: message },
    });
    return jsonError(message, 422, "CONNECTION_FAILED");
  } finally {
    await pool.end();
  }
}
