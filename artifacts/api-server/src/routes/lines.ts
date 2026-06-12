import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, linesTable, holdersTable } from "@workspace/db";
import {
  CreateLineBody,
  UpdateLineBody,
  UpdateLineParams,
  GetLineParams,
  DeleteLineParams,
} from "@workspace/api-zod";
import { requireAuth, requireAdmin } from "../middlewares/auth";

const router: IRouter = Router();

async function formatLine(l: typeof linesTable.$inferSelect) {
  let holderName: string | null = null;
  if (l.holderId) {
    const [holder] = await db.select().from(holdersTable).where(eq(holdersTable.id, l.holderId));
    holderName = holder?.name ?? null;
  }
  return {
    id: l.id,
    phoneNumber: l.phoneNumber,
    iccid: l.iccid,
    simType: l.simType,
    carrier: l.carrier,
    status: l.status,
    holderId: l.holderId ?? null,
    holderName,
    createdAt: l.createdAt.toISOString(),
  };
}

router.get("/lines", requireAuth, async (_req, res): Promise<void> => {
  const lines = await db.select().from(linesTable).orderBy(linesTable.phoneNumber);
  const formatted = await Promise.all(lines.map(formatLine));
  res.json(formatted);
});

router.post("/lines", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const parsed = CreateLineBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [line] = await db.insert(linesTable).values(parsed.data).returning();
  res.status(201).json(await formatLine(line));
});

router.get("/lines/:id", requireAuth, async (req, res): Promise<void> => {
  const params = GetLineParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [line] = await db.select().from(linesTable).where(eq(linesTable.id, params.data.id));
  if (!line) {
    res.status(404).json({ error: "Linha não encontrada" });
    return;
  }
  res.json(await formatLine(line));
});

router.patch("/lines/:id", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const params = UpdateLineParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateLineBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [line] = await db
    .update(linesTable)
    .set(parsed.data)
    .where(eq(linesTable.id, params.data.id))
    .returning();
  if (!line) {
    res.status(404).json({ error: "Linha não encontrada" });
    return;
  }
  res.json(await formatLine(line));
});

router.delete("/lines/:id", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const params = DeleteLineParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [line] = await db.delete(linesTable).where(eq(linesTable.id, params.data.id)).returning();
  if (!line) {
    res.status(404).json({ error: "Linha não encontrada" });
    return;
  }
  res.sendStatus(204);
});

export default router;
