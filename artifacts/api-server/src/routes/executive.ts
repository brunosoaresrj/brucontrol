import { Router, type IRouter } from "express";
import { eq, inArray } from "drizzle-orm";
import { db, holdersTable, notebooksTable, devicesTable, linesTable } from "@workspace/db";
import { requireAuth } from "../middlewares/auth";

const router: IRouter = Router();

router.get("/executive", requireAuth, async (_req, res): Promise<void> => {
  const executives = await db
    .select()
    .from(holdersTable)
    .where(inArray(holdersTable.category, ["Executivo", "Diretor"]))
    .orderBy(holdersTable.category, holdersTable.name);

  const results = await Promise.all(
    executives.map(async (holder) => {
      const [notebooks, devices, lines] = await Promise.all([
        db.select().from(notebooksTable).where(eq(notebooksTable.holderId, holder.id)),
        db.select().from(devicesTable).where(eq(devicesTable.holderId, holder.id)),
        db.select().from(linesTable).where(eq(linesTable.holderId, holder.id)),
      ]);

      // Enrich lines for devices
      const enrichedDevices = await Promise.all(
        devices.map(async (d) => {
          let lineNumber: string | null = null;
          if (d.lineId) {
            const [line] = await db.select().from(linesTable).where(eq(linesTable.id, d.lineId));
            lineNumber = line?.phoneNumber ?? null;
          }
          return {
            id: d.id,
            type: d.type,
            brand: d.brand,
            model: d.model,
            capacity: d.capacity,
            serialNumber: d.serialNumber,
            status: d.status,
            holderId: d.holderId ?? null,
            holderName: holder.name,
            lineId: d.lineId ?? null,
            lineNumber,
            createdAt: d.createdAt.toISOString(),
          };
        })
      );

      return {
        holder: {
          id: holder.id,
          name: holder.name,
          category: holder.category,
          createdAt: holder.createdAt.toISOString(),
        },
        notebooks: notebooks.map(n => ({
          id: n.id,
          brand: n.brand,
          model: n.model,
          serialNumber: n.serialNumber,
          patrimony: n.patrimony,
          status: n.status,
          deliveryDate: n.deliveryDate ?? null,
          holderId: n.holderId ?? null,
          holderName: holder.name,
          createdAt: n.createdAt.toISOString(),
        })),
        devices: enrichedDevices,
        lines: lines.map(l => ({
          id: l.id,
          phoneNumber: l.phoneNumber,
          iccid: l.iccid,
          simType: l.simType,
          carrier: l.carrier,
          status: l.status,
          holderId: l.holderId ?? null,
          holderName: holder.name,
          createdAt: l.createdAt.toISOString(),
        })),
      };
    })
  );

  res.json(results);
});

export default router;
