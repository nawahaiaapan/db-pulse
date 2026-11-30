import { prisma } from "@/lib/prisma";
import { jsonError, jsonSuccess, requireUser } from "@/lib/api";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  if (!user) return jsonError("Authentication required.", 401, "UNAUTHORIZED");
  const { id } = await params;
  const alert = await prisma.alert.findFirst({ where: { id, userId: user.id } });
  if (!alert) return jsonError("Alert not found.", 404, "NOT_FOUND");

  const { status } = await request.json();
  if (!["ACKNOWLEDGED", "RESOLVED", "OPEN"].includes(status)) {
    return jsonError("Invalid alert status.", 422, "VALIDATION_ERROR");
  }
  const updated = await prisma.alert.update({
    where: { id },
    data: {
      status,
      acknowledgedAt: status === "ACKNOWLEDGED" ? new Date() : alert.acknowledgedAt,
      resolvedAt: status === "RESOLVED" ? new Date() : null,
    },
  });
  return jsonSuccess(updated);
}
