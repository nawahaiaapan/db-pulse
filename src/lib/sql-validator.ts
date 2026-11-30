const BLOCKED = /\b(INSERT|UPDATE|DELETE|ALTER|DROP|TRUNCATE|CREATE|GRANT|REVOKE|COPY|CALL|VACUUM|REINDEX|CLUSTER|MERGE)\b/i;

export function validateReadOnlySql(sql: string) {
  const trimmed = sql.trim().replace(/;+$/, "").trim();
  if (!trimmed) return "SQL statement is required.";
  if (trimmed.includes(";")) return "Only one SQL statement may be executed.";
  if (BLOCKED.test(trimmed)) return "Only read-only SQL statements are permitted.";

  const allowed = /^(\s*)(SELECT\b|WITH\b|TABLE\b|SHOW\b|VALUES\b|EXPLAIN\b)/i.test(trimmed);
  if (!allowed) return "SQL must begin with SELECT, WITH, TABLE, SHOW, VALUES, or EXPLAIN.";

  if (/^\s*(WITH|SELECT|TABLE|VALUES)/i.test(trimmed)) {
    return null;
  }
  if (/^\s*EXPLAIN\b/i.test(trimmed) && !/\bANALYZE\b/i.test(trimmed)) return null;
  return "EXPLAIN ANALYZE is disabled; use EXPLAIN for a safe execution plan.";
}
