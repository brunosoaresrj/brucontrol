import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, notebooksTable, holdersTable } from "@workspace/db";
import {
  CreateNotebookBody,
  UpdateNotebookBody,
  UpdateNotebookParams,
  GetNotebookParams,
  DeleteNotebookParams,
} from "@workspace/api-zod";
import { requireAuth, requireAdmin } from "../middlewares/auth";

const router: IRouter = Router();

async function formatNotebook(n: typeof notebooksTable.$inferSelect) {
  let holderName: string | null = null;
  if (n.holderId) {
    const [holder] = await db.select().from(holdersTable).where(eq(holdersTable.id, n.holderId));
    holderName = holder?.name ?? null;
  }
  return {
    id: n.id,
    brand: n.brand,
    model: n.model,
    serialNumber: n.serialNumber,
    patrimony: n.patrimony,
    status: n.status,
    deliveryDate: n.deliveryDate ?? null,
    holderId: n.holderId ?? null,
    holderName,
    createdAt: n.createdAt.toISOString(),
  };
}

router.get("/notebooks", requireAuth, async (_req, res): Promise<void> => {
  const notebooks = await db.select().from(notebooksTable).orderBy(notebooksTable.brand);
  const formatted = await Promise.all(notebooks.map(formatNotebook));
  res.json(formatted);
});

router.post("/notebooks", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const parsed = CreateNotebookBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [notebook] = await db.insert(notebooksTable).values(parsed.data).returning();
  res.status(201).json(await formatNotebook(notebook));
});

router.get("/notebooks/:id", requireAuth, async (req, res): Promise<void> => {
  const params = GetNotebookParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [notebook] = await db.select().from(notebooksTable).where(eq(notebooksTable.id, params.data.id));
  if (!notebook) {
    res.status(404).json({ error: "Notebook não encontrado" });
    return;
  }
  res.json(await formatNotebook(notebook));
});

router.patch("/notebooks/:id", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const params = UpdateNotebookParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateNotebookBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [notebook] = await db
    .update(notebooksTable)
    .set(parsed.data)
    .where(eq(notebooksTable.id, params.data.id))
    .returning();
  if (!notebook) {
    res.status(404).json({ error: "Notebook não encontrado" });
    return;
  }
  res.json(await formatNotebook(notebook));
});

router.delete("/notebooks/:id", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const params = DeleteNotebookParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [notebook] = await db.delete(notebooksTable).where(eq(notebooksTable.id, params.data.id)).returning();
  if (!notebook) {
    res.status(404).json({ error: "Notebook não encontrado" });
    return;
  }
  res.sendStatus(204);
});

export default router;
