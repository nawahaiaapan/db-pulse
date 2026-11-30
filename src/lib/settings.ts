import { z } from "zod";

export const userSettingsSchema = z.object({
  monitoringIntervalSeconds: z.union([z.literal(10), z.literal(30), z.literal(60)]),
  alertCooldownMinutes: z.union([z.literal(5), z.literal(15), z.literal(30), z.literal(60)]),
  connectionUsageWarningPercent: z.number().int().min(1).max(99),
  connectionUsageCriticalPercent: z.number().int().min(2).max(100),
  cacheHitWarningPercent: z.number().int().min(1).max(99),
  cacheHitCriticalPercent: z.number().int().min(0).max(98),
}).superRefine((settings, context) => {
  if (settings.connectionUsageCriticalPercent <= settings.connectionUsageWarningPercent) {
    context.addIssue({
      code: "custom",
      path: ["connectionUsageCriticalPercent"],
      message: "Critical connection usage must be higher than the warning threshold.",
    });
  }
  if (settings.cacheHitCriticalPercent >= settings.cacheHitWarningPercent) {
    context.addIssue({
      code: "custom",
      path: ["cacheHitCriticalPercent"],
      message: "Critical cache hit ratio must be lower than the warning threshold.",
    });
  }
});

export type UserSettings = z.infer<typeof userSettingsSchema>;

export const DEFAULT_USER_SETTINGS: UserSettings = {
  monitoringIntervalSeconds: 10,
  alertCooldownMinutes: 15,
  connectionUsageWarningPercent: 85,
  connectionUsageCriticalPercent: 95,
  cacheHitWarningPercent: 90,
  cacheHitCriticalPercent: 75,
};

export function normalizeUserSettings(value: unknown): UserSettings {
  const parsed = userSettingsSchema.safeParse(value);
  return parsed.success ? parsed.data : DEFAULT_USER_SETTINGS;
}
