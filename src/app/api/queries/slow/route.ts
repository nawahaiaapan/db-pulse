import { prisma } from "@/lib/prisma";
import { jsonError, jsonSuccess, requireUser } from "@/lib/api";

export async function GET(request: Request) {
  const user = await requireUser();
  if (!user) return jsonError("Authentication required.", 401, "UNAUTHORIZED");
  const connectionId = new URL(request.url).searchParams.get("connectionId");
  const logs = await prisma.queryLog.findMany({
    where: {
      userId: user.id,
      executionTimeMs: { gte: 1000 },
      ...(connectionId ? { connectionId } : {}),
    },
    orderBy: { executionTimeMs: "desc" },
    take: 100,
  });
  return jsonSuccess(logs);
}
