import { prisma } from "@/lib/prisma";
import { jsonError, jsonSuccess, requireUser } from "@/lib/api";

export async function GET(request: Request) {
  const user = await requireUser();
  if (!user) return jsonError("Authentication required.", 401, "UNAUTHORIZED");
  const status = new URL(request.url).searchParams.get("status");
  const alerts = await prisma.alert.findMany({
    where: {
      userId: user.id,
      ...(status && ["OPEN", "ACKNOWLEDGED", "RESOLVED"].includes(status)
        ? { status: status as "OPEN" | "ACKNOWLEDGED" | "RESOLVED" }
        : {}),
    },
    include: { connection: { select: { id: true, name: true } } },
    orderBy: { createdAt: "desc" },
    take: 200,
  });
  return jsonSuccess(alerts);
}
