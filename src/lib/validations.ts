import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.email().transform((value) => value.toLowerCase()),
  password: z.string().min(8).max(128),
});

export const connectionSchema = z.object({
  name: z.string().trim().min(2).max(80),
  host: z.string().trim().min(1).max(255),
  port: z.coerce.number().int().min(1).max(65535).default(5432),
  databaseName: z.string().trim().min(1).max(128),
  username: z.string().trim().min(1).max(128),
  password: z.string().min(1).max(512),
  sslMode: z.enum(["DISABLE", "PREFER", "REQUIRE", "VERIFY_CA", "VERIFY_FULL"]).default("PREFER"),
  isEnabled: z.boolean().default(true),
  thresholdConfig: z.record(z.string(), z.union([z.number(), z.boolean(), z.string()])).optional(),
});

export const sqlExecutionSchema = z.object({
  connectionId: z.string().min(1),
  sql: z.string().trim().min(1).max(10000),
  timeoutMs: z.number().int().min(100).max(30000).default(5000),
});
