import { Router, type IRouter } from "express";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import { eq } from "drizzle-orm";
import { db, usersTable } from "@workspace/db";
import { LoginBody, ForgotPasswordBody, ChangePasswordBody } from "@workspace/api-zod";
import { generateToken, requireAuth, requireAdmin } from "../middlewares/auth";
import { sendPasswordResetEmail } from "../services/email";

const router: IRouter = Router();

function formatUser(user: typeof usersTable.$inferSelect) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    holderId: user.holderId ?? null,
    passwordChangeRequired: user.passwordChangeRequired ?? false,
    createdAt: user.createdAt.toISOString(),
  };
}

router.post("/auth/login", async (req, res): Promise<void> => {
  const parsed = LoginBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { email, password } = parsed.data;

  const [user] = await db.select().from(usersTable).where(eq(usersTable.email, email));
  if (!user) {
    res.status(401).json({ error: "Email ou senha inválidos" });
    return;
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    res.status(401).json({ error: "Email ou senha inválidos" });
    return;
  }

  const token = generateToken({
    userId: user.id,
    email: user.email,
    role: user.role as "admin" | "padrao" | "colaborador" | "suporte",
    holderId: user.holderId ?? null,
    passwordChangeRequired: user.passwordChangeRequired ?? false,
  });

  res.json({ token, user: formatUser(user) });
});

router.get("/auth/me", requireAuth, async (req, res): Promise<void> => {
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, req.user!.userId));
  if (!user) {
    res.status(401).json({ error: "Usuário não encontrado" });
    return;
  }
  res.json(formatUser(user));
});

router.post("/auth/impersonate/:id", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const targetId = parseInt(String(req.params.id), 10);
  if (isNaN(targetId)) {
    res.status(400).json({ error: "ID inválido" });
    return;
  }

  const [target] = await db.select().from(usersTable).where(eq(usersTable.id, targetId));
  if (!target) {
    res.status(404).json({ error: "Usuário não encontrado" });
    return;
  }

  const token = generateToken({
    userId: target.id,
    email: target.email,
    role: target.role as "admin" | "padrao" | "colaborador" | "suporte",
    holderId: target.holderId ?? null,
    passwordChangeRequired: target.passwordChangeRequired ?? false,
    impersonatedBy: req.user!.userId,
  });

  res.json({ token, user: formatUser(target) });
});

router.post("/auth/forgot-password", async (req, res): Promise<void> => {
  const parsed = ForgotPasswordBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { email } = parsed.data;
  const [user] = await db.select().from(usersTable).where(eq(usersTable.email, email));

  if (!user) {
    res.json({ message: "Se o e-mail existir, você receberá as instruções de redefinição." });
    return;
  }

  const tempPassword = crypto.randomBytes(4).toString("hex").toUpperCase();
  const passwordHash = await bcrypt.hash(tempPassword, 10);
  const resetToken = crypto.randomBytes(32).toString("hex");
  const resetTokenExpiry = new Date(Date.now() + 1000 * 60 * 60);

  await db.update(usersTable)
    .set({ passwordHash, passwordChangeRequired: true, resetToken, resetTokenExpiry })
    .where(eq(usersTable.id, user.id));

  await sendPasswordResetEmail(user.email, user.name, tempPassword);

  res.json({
    message: "Senha temporária gerada. Verifique seu e-mail.",
    ...(process.env.NODE_ENV !== "production" ? { tempPassword } : {}),
  });
});

router.post("/auth/change-password", requireAuth, async (req, res): Promise<void> => {
  const parsed = ChangePasswordBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { currentPassword, newPassword } = parsed.data;

  if (newPassword.length < 8) {
    res.status(400).json({ error: "A nova senha deve ter pelo menos 8 caracteres." });
    return;
  }

  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, req.user!.userId));
  if (!user) {
    res.status(401).json({ error: "Usuário não encontrado" });
    return;
  }

  const valid = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!valid) {
    res.status(400).json({ error: "Senha atual incorreta." });
    return;
  }

  const passwordHash = await bcrypt.hash(newPassword, 10);
  await db.update(usersTable)
    .set({ passwordHash, passwordChangeRequired: false, resetToken: null, resetTokenExpiry: null })
    .where(eq(usersTable.id, user.id));

  res.json({ message: "Senha alterada com sucesso." });
});

export default router;
