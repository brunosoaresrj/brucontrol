import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, holdersTable } from "@workspace/db";
import {
  CreateHolderBody,
  UpdateHolderBody,
  UpdateHolderParams,
  GetHolderParams,
  DeleteHolderParams,
} from "@workspace/api-zod";
import { requireAuth, requireAdmin } from "../middlewares/auth";

const router: IRouter = Router();

function formatHolder(h: typeof holdersTable.$inferSelect) {
  return {
    id: h.id,
    name: h.name,
    category: h.category,
    cargo: h.cargo ?? null,
    email: h.email ?? null,
    area: h.area ?? null,
    celular: h.celular ?? null,
    createdAt: h.createdAt.toISOString(),
  };
}

router.get("/holders", requireAuth, async (_req, res): Promise<void> => {
  const holders = await db.select().from(holdersTable).orderBy(holdersTable.name);
  res.json(holders.map(formatHolder));
});

router.post("/holders", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const parsed = CreateHolderBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [holder] = await db.insert(holdersTable).values(parsed.data).returning();
  res.status(201).json(formatHolder(holder));
});

router.get("/holders/:id", requireAuth, async (req, res): Promise<void> => {
  const params = GetHolderParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [holder] = await db.select().from(holdersTable).where(eq(holdersTable.id, params.data.id));
  if (!holder) {
    res.status(404).json({ error: "Colaborador não encontrado" });
    return;
  }
  res.json(formatHolder(holder));
});

router.patch("/holders/:id", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const params = UpdateHolderParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateHolderBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [holder] = await db
    .update(holdersTable)
    .set(parsed.data)
    .where(eq(holdersTable.id, params.data.id))
    .returning();
  if (!holder) {
    res.status(404).json({ error: "Colaborador não encontrado" });
    return;
  }
  res.json(formatHolder(holder));
});

router.delete("/holders/:id", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const params = DeleteHolderParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [holder] = await db.delete(holdersTable).where(eq(holdersTable.id, params.data.id)).returning();
  if (!holder) {
    res.status(404).json({ error: "Colaborador não encontrado" });
    return;
  }
  res.sendStatus(204);
});

export default router;
