import { prisma } from "@/lib/prisma";
import type { CollectedMetrics } from "@/lib/monitoring/collector";
import type { UserSettings } from "@/lib/settings";

export async function evaluateMetrics(
  connectionId: string,
  userId: string,
  metrics: CollectedMetrics,
  settings: UserSettings,
) {
  const alerts: Array<{
    title: string;
    message: string;
    severity: "INFO" | "WARNING" | "CRITICAL";
    metricKey: string;
    metricValue: number;
    thresholdValue: number;
  }> = [];

  const connectionUsage = (metrics.activeConnections / metrics.maxConnections) * 100;
  if (connectionUsage >= settings.connectionUsageWarningPercent) {
    const critical = connectionUsage >= settings.connectionUsageCriticalPercent;
    alerts.push({
      title: "High connection usage",
      message: `Active connections are at ${connectionUsage.toFixed(1)}% of the configured maximum.`,
      severity: critical ? "CRITICAL" : "WARNING",
      metricKey: "connectionUsage",
      metricValue: connectionUsage,
      thresholdValue: critical
        ? settings.connectionUsageCriticalPercent
        : settings.connectionUsageWarningPercent,
    });
  }
  if (metrics.cacheHitRatio < settings.cacheHitWarningPercent) {
    const critical = metrics.cacheHitRatio < settings.cacheHitCriticalPercent;
    alerts.push({
      title: "Low cache hit ratio",
      message: `Cache hit ratio is ${metrics.cacheHitRatio.toFixed(2)}%, below the ${settings.cacheHitWarningPercent}% target.`,
      severity: critical ? "CRITICAL" : "WARNING",
      metricKey: "cacheHitRatio",
      metricValue: metrics.cacheHitRatio,
      thresholdValue: critical
        ? settings.cacheHitCriticalPercent
        : settings.cacheHitWarningPercent,
    });
  }
  if (metrics.longRunningQueries > 0) {
    alerts.push({
      title: "Long-running queries detected",
      message: `${metrics.longRunningQueries} active query(s) have run for more than 30 seconds.`,
      severity: "WARNING",
      metricKey: "longRunningQueries",
      metricValue: metrics.longRunningQueries,
      thresholdValue: 1,
    });
  }

  const activeMetricKeys = new Set(alerts.map((alert) => alert.metricKey));
  const monitoredMetricKeys = ["connectionUsage", "cacheHitRatio", "longRunningQueries"];
  for (const metricKey of monitoredMetricKeys) {
    if (activeMetricKeys.has(metricKey)) continue;
    await prisma.alert.updateMany({
      where: {
        connectionId,
        metricKey,
        status: { in: ["OPEN", "ACKNOWLEDGED"] },
      },
      data: { status: "RESOLVED", resolvedAt: new Date() },
    });
  }

  const cooldownStartedAt = new Date(Date.now() - settings.alertCooldownMinutes * 60 * 1000);
  for (const alert of alerts) {
    const activeCooldown = await prisma.alert.findFirst({
      where: {
        connectionId,
        metricKey: alert.metricKey,
        status: { in: ["OPEN", "ACKNOWLEDGED"] },
        createdAt: { gt: cooldownStartedAt },
      },
    });
    if (activeCooldown) continue;

    await prisma.alert.create({
      data: {
        userId,
        connectionId,
        title: alert.title,
        message: alert.message,
        severity: alert.severity,
        metricKey: alert.metricKey,
        metricValue: alert.metricValue,
        thresholdValue: alert.thresholdValue,
        cooldownUntil: new Date(Date.now() + settings.alertCooldownMinutes * 60 * 1000),
      },
    });
  }
}

export async function recordConnectionFailure(
  connectionId: string,
  userId: string,
  message: string,
  settings: UserSettings,
) {
  const cooldownStartedAt = new Date(Date.now() - settings.alertCooldownMinutes * 60 * 1000);
  const activeAlert = await prisma.alert.findFirst({
    where: {
      connectionId,
      metricKey: "availability",
      status: { in: ["OPEN", "ACKNOWLEDGED"] },
      createdAt: { gt: cooldownStartedAt },
    },
  });
  if (activeAlert) return;

  await prisma.alert.create({
    data: {
      userId,
      connectionId,
      title: "Database disconnected",
      message,
      severity: "CRITICAL",
      metricKey: "availability",
      metricValue: 0,
      thresholdValue: 1,
      cooldownUntil: new Date(Date.now() + settings.alertCooldownMinutes * 60 * 1000),
    },
  });
}
