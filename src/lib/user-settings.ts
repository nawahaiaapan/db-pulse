import { prisma } from "@/lib/prisma";
import { normalizeUserSettings, type UserSettings } from "@/lib/settings";

export async function getUserSettings(userId: string): Promise<UserSettings> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { settings: true },
  });
  return normalizeUserSettings(user?.settings);
}
