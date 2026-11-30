import { prisma } from "@/lib/prisma";
import { jsonError, jsonSuccess, requireUser } from "@/lib/api";
import { connectionSchema } from "@/lib/validations";
import { encryptJson } from "@/lib/encryption";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  if (!user) return jsonError("Authentication required.", 401, "UNAUTHORIZED");
  const { id } = await params;
  const connection = await prisma.databaseConnection.findFirst({
    where: { id, userId: user.id },
  });
  if (!connection) return jsonError("Connection not found.", 404, "NOT_FOUND");
  const { encryptedCredentials, ...safe } = connection;
  return jsonSuccess(safe);
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  if (!user) return jsonError("Authentication required.", 401, "UNAUTHORIZED");
  const { id } = await params;
  const existing = await prisma.databaseConnection.findFirst({ where: { id, userId: user.id } });
  if (!existing) return jsonError("Connection not found.", 404, "NOT_FOUND");

  const parsed = connectionSchema.partial().safeParse(await request.json());
  if (!parsed.success) return jsonError("Invalid connection update.", 422, "VALIDATION_ERROR");
  const { password, ...fields } = parsed.data;

  const updated = await prisma.databaseConnection.update({
    where: { id },
    data: {
      ...fields,
      ...(password ? { encryptedCredentials: encryptJson({ password }) } : {}),
    },
  });
  const { encryptedCredentials, ...safe } = updated;
  return jsonSuccess(safe);
}

export async function DELETE(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  if (!user) return jsonError("Authentication required.", 401, "UNAUTHORIZED");
  const { id } = await params;
  const result = await prisma.databaseConnection.deleteMany({ where: { id, userId: user.id } });
  if (!result.count) return jsonError("Connection not found.", 404, "NOT_FOUND");
  return jsonSuccess({ id });
}
