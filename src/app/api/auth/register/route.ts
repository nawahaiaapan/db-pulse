import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { jsonError, jsonSuccess } from "@/lib/api";
import { registerSchema } from "@/lib/validations";

export async function POST(request: Request) {
  try {
    const parsed = registerSchema.safeParse(await request.json());
    if (!parsed.success) return jsonError("Please check all registration fields.", 422, "VALIDATION_ERROR");

    const existing = await prisma.user.findUnique({ where: { email: parsed.data.email } });
    if (existing) return jsonError("An account with this email already exists.", 409, "EMAIL_EXISTS");

    const user = await prisma.user.create({
      data: {
        name: parsed.data.name,
        email: parsed.data.email,
        passwordHash: await bcrypt.hash(parsed.data.password, 12),
      },
      select: { id: true, name: true, email: true },
    });
    return jsonSuccess({ user }, 201);
  } catch (error) {
    console.error("Registration failed", error);
    return jsonError("Account registration is unavailable.", 503, "SERVICE_UNAVAILABLE");
  }
}
