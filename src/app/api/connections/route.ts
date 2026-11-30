import { prisma } from "@/lib/prisma";
import { jsonError, jsonSuccess, requireUser } from "@/lib/api";
import { connectionSchema } from "@/lib/validations";
import { encryptJson } from "@/lib/encryption";
import { createPostgresPool } from "@/lib/postgres";

export async function GET() {
  const user = await requireUser();
  if (!user) return jsonError("Authentication required.", 401, "UNAUTHORIZED");

  const connections = await prisma.databaseConnection.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
  });
  return jsonSuccess(connections.map(({ encryptedCredentials, connectionError, ...rest }) => ({
    ...rest,
    connectionError: rest.status === "OFFLINE" ? connectionError : undefined,
  })));
}

export async function POST(request: Request) {
  const user = await requireUser();
  if (!user) return jsonError("Authentication required.", 401, "UNAUTHORIZED");

  try {
    const parsed = connectionSchema.safeParse(await request.json());
    if (!parsed.success) return jsonError("Please check the database connection fields.", 422, "VALIDATION_ERROR");

    const { password, ...config } = parsed.data;
    const connection = await prisma.databaseConnection.create({
      data: {
        userId: user.id,
        name: config.name,
        host: config.host,
        port: config.port,
        databaseName: config.databaseName,
        username: config.username,
        sslMode: config.sslMode,
        isEnabled: config.isEnabled,
        thresholdConfig: config.thresholdConfig,
        encryptedCredentials: encryptJson({ password }),
      },
    });

    const pool = createPostgresPool(connection);
    try {
      await pool.query("SELECT 1");
      await prisma.databaseConnection.update({
        where: { id: connection.id },
        data: { status: "HEALTHY", lastCheckedAt: new Date(), connectionError: null },
      });
    } catch (error) {
      await prisma.databaseConnection.update({
        where: { id: connection.id },
        data: {
          status: "OFFLINE",
          lastCheckedAt: new Date(),
          connectionError: error instanceof Error ? error.message : "Connection failed",
        },
      });
    } finally {
      await pool.end();
    }

    const { encryptedCredentials, ...safeConnection } =
      await prisma.databaseConnection.findUniqueOrThrow({ where: { id: connection.id } });
    return jsonSuccess(safeConnection, 201);
  } catch (error) {
    console.error("Create database connection failed", error);
    return jsonError("Database connection could not be created.", 503, "SERVICE_UNAVAILABLE");
  }
}
