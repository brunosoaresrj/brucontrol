import nodemailer from "nodemailer";
import { logger } from "../lib/logger";

function createTransport() {
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT ?? 587);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!host || !user || !pass) {
    return null;
  }

  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });
}

export async function sendPasswordResetEmail(to: string, name: string, tempPassword: string): Promise<void> {
  const from = process.env.SMTP_FROM ?? "noreply@brucontrol.ti";
  const subject = "BRUCONTROL — Redefinição de Senha";
  const html = `
    <div style="font-family:Arial,sans-serif;max-width:520px;margin:0 auto;">
      <h2 style="color:#1e2d3d;">Redefinição de Senha</h2>
      <p>Olá, <strong>${name}</strong>.</p>
      <p>Recebemos uma solicitação de redefinição de senha para sua conta no BRUCONTROL.</p>
      <p>Sua senha temporária é:</p>
      <div style="background:#f0f4f8;border-left:4px solid #2d3e50;padding:12px 16px;margin:16px 0;font-size:18px;letter-spacing:2px;font-weight:bold;">
        ${tempPassword}
      </div>
      <p>Ao fazer login com esta senha temporária, você será solicitado a definir uma nova senha.</p>
      <p style="color:#888;font-size:12px;">Se você não solicitou a redefinição, ignore este e-mail.</p>
    </div>
  `;

  const transport = createTransport();

  if (!transport) {
    logger.info({ to, tempPassword }, "SMTP não configurado — senha temporária (log dev)");
    return;
  }

  await transport.sendMail({ from, to, subject, html });
}
