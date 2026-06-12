import { Router, type IRouter } from "express";
import { count, eq } from "drizzle-orm";
import { db, notebooksTable, devicesTable, linesTable } from "@workspace/db";
import { requireAuth } from "../middlewares/auth";

const router: IRouter = Router();

router.get("/dashboard/stats", requireAuth, async (_req, res): Promise<void> => {
  const [notebookStats] = await db
    .select({ total: count() })
    .from(notebooksTable);

  const [notebookEmEstoque] = await db
    .select({ total: count() })
    .from(notebooksTable)
    .where(eq(notebooksTable.status, "em_estoque"));

  const [notebookEmUso] = await db
    .select({ total: count() })
    .from(notebooksTable)
    .where(eq(notebooksTable.status, "em_uso"));

  const [notebookDanificados] = await db
    .select({ total: count() })
    .from(notebooksTable)
    .where(eq(notebooksTable.status, "danificado"));

  const [deviceStats] = await db.select({ total: count() }).from(devicesTable);

  const [smartphones] = await db
    .select({ total: count() })
    .from(devicesTable)
    .where(eq(devicesTable.type, "smartphone"));

  const [tablets] = await db
    .select({ total: count() })
    .from(devicesTable)
    .where(eq(devicesTable.type, "tablet"));

  const [deviceEmEstoque] = await db
    .select({ total: count() })
    .from(devicesTable)
    .where(eq(devicesTable.status, "em_estoque"));

  const [deviceEmUso] = await db
    .select({ total: count() })
    .from(devicesTable)
    .where(eq(devicesTable.status, "em_uso"));

  const [deviceDanificados] = await db
    .select({ total: count() })
    .from(devicesTable)
    .where(eq(devicesTable.status, "danificado"));

  const [lineStats] = await db.select({ total: count() }).from(linesTable);

  const [lineAtivas] = await db
    .select({ total: count() })
    .from(linesTable)
    .where(eq(linesTable.status, "em_utilizacao"));

  const [lineVagas] = await db
    .select({ total: count() })
    .from(linesTable)
    .where(eq(linesTable.status, "vago"));

  res.json({
    notebooks: {
      total: Number(notebookStats.total),
      emEstoque: Number(notebookEmEstoque.total),
      emUso: Number(notebookEmUso.total),
      danificados: Number(notebookDanificados.total),
    },
    devices: {
      total: Number(deviceStats.total),
      smartphones: Number(smartphones.total),
      tablets: Number(tablets.total),
      emEstoque: Number(deviceEmEstoque.total),
      emUso: Number(deviceEmUso.total),
      danificados: Number(deviceDanificados.total),
    },
    lines: {
      total: Number(lineStats.total),
      ativas: Number(lineAtivas.total),
      vagas: Number(lineVagas.total),
    },
  });
});

export default router;
