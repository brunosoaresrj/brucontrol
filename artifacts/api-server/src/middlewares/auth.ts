import { type Request, type Response, type NextFunction } from "express";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET ?? "capcontrol-secret-key-2024";

export interface JwtPayload {
  userId: number;
  email: string;
  role: "admin" | "padrao" | "colaborador" | "suporte";
  holderId?: number | null;
  passwordChangeRequired?: boolean;
  impersonatedBy?: number;
}

declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload;
    }
  }
}

export function generateToken(payload: JwtPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: "7d" });
}

export function verifyToken(token: string): JwtPayload {
  return jwt.verify(token, JWT_SECRET) as JwtPayload;
}

export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    res.status(401).json({ error: "Token de autenticação ausente" });
    return;
  }

  const token = authHeader.slice(7);
  try {
    const payload = verifyToken(token);
    req.user = payload;
    next();
  } catch {
    res.status(401).json({ error: "Token inválido ou expirado" });
  }
}

export function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  if (!req.user || req.user.role !== "admin") {
    res.status(403).json({ error: "Acesso restrito a administradores" });
    return;
  }
  next();
}

export function requireAdminOrSupport(req: Request, res: Response, next: NextFunction): void {
  if (!req.user || (req.user.role !== "admin" && req.user.role !== "suporte")) {
    res.status(403).json({ error: "Acesso restrito a administradores e suporte" });
    return;
  }
  next();
}
