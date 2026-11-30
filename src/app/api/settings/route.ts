import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { jsonError, jsonSuccess, requireUser } from "@/lib/api";
import { DEFAULT_USER_SETTINGS, normalizeUserSettings, userSettingsSchema } from "@/lib/settings";

export async function GET() {
  const user = await requireUser();
  if (!user) return jsonError("Authentication required.", 401, "UNAUTHORIZED");

  const record = await prisma.user.findUnique({
    where: { id: user.id },
    select: { settings: true },
  });
  return jsonSuccess(normalizeUserSettings(record?.settings ?? DEFAULT_USER_SETTINGS));
}

export async function PUT(request: Request) {
  const user = await requireUser();
  if (!user) return jsonError("Authentication required.", 401, "UNAUTHORIZED");

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Request body must be valid JSON.", 400, "INVALID_JSON");
  }

  const parsed = userSettingsSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(parsed.error.issues[0]?.message ?? "Please check your settings.", 422, "VALIDATION_ERROR");
  }

  const updated = await prisma.user.update({
    where: { id: user.id },
    data: { settings: parsed.data as Prisma.InputJsonValue },
    select: { settings: true },
  });
  return jsonSuccess(normalizeUserSettings(updated.settings));
}
