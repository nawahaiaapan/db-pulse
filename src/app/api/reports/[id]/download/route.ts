import { prisma } from "@/lib/prisma";
import { jsonError, requireUser } from "@/lib/api";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  if (!user) return jsonError("Authentication required.", 401, "UNAUTHORIZED");
  const { id } = await params;
  const report = await prisma.aIReport.findFirst({
    where: { id, userId: user.id },
    include: { connection: { select: { name: true } } },
  });
  if (!report) return jsonError("Report not found.", 404, "NOT_FOUND");
  const csvRows = [
    ["Field", "Value"],
    ["Title", report.title],
    ["Database", report.connection.name],
    ["Generated At", report.generatedAt.toISOString()],
    ["Summary", report.summary.replace(/\r?\n/g, " ")],
  ];
  const csv = csvRows.map((row) => row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(",")).join("\n");
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="dbpulse-report-${id}.csv"`,
    },
  });
}
