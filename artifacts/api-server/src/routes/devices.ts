import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, devicesTable, holdersTable, linesTable } from "@workspace/db";
import {
  CreateDeviceBody,
  UpdateDeviceBody,
  UpdateDeviceParams,
  GetDeviceParams,
  DeleteDeviceParams,
  ListDevicesQueryParams,
} from "@workspace/api-zod";
import { requireAuth, requireAdmin } from "../middlewares/auth";

const router: IRouter = Router();

async function formatDevice(d: typeof devicesTable.$inferSelect) {
  let holderName: string | null = null;
  let lineNumber: string | null = null;

  if (d.holderId) {
    const [holder] = await db.select().from(holdersTable).where(eq(holdersTable.id, d.holderId));
    holderName = holder?.name ?? null;
  }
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
    holderName,
    lineId: d.lineId ?? null,
    lineNumber,
    createdAt: d.createdAt.toISOString(),
  };
}

router.get("/devices", requireAuth, async (req, res): Promise<void> => {
  const queryParams = ListDevicesQueryParams.safeParse(req.query);
  if (!queryParams.success) {
    res.status(400).json({ error: queryParams.error.message });
    return;
  }

  const { type } = queryParams.data;

  const devices = type
    ? await db.select().from(devicesTable).where(eq(devicesTable.type, type)).orderBy(devicesTable.brand)
    : await db.select().from(devicesTable).orderBy(devicesTable.brand);

  const formatted = await Promise.all(devices.map(formatDevice));
  res.json(formatted);
});

router.post("/devices", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const parsed = CreateDeviceBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [device] = await db.insert(devicesTable).values(parsed.data).returning();
  res.status(201).json(await formatDevice(device));
});

router.get("/devices/:id", requireAuth, async (req, res): Promise<void> => {
  const params = GetDeviceParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [device] = await db.select().from(devicesTable).where(eq(devicesTable.id, params.data.id));
  if (!device) {
    res.status(404).json({ error: "Dispositivo não encontrado" });
    return;
  }
  res.json(await formatDevice(device));
});

router.patch("/devices/:id", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const params = UpdateDeviceParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateDeviceBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [device] = await db
    .update(devicesTable)
    .set(parsed.data)
    .where(eq(devicesTable.id, params.data.id))
    .returning();
  if (!device) {
    res.status(404).json({ error: "Dispositivo não encontrado" });
    return;
  }
  res.json(await formatDevice(device));
});

router.delete("/devices/:id", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const params = DeleteDeviceParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [device] = await db.delete(devicesTable).where(eq(devicesTable.id, params.data.id)).returning();
  if (!device) {
    res.status(404).json({ error: "Dispositivo não encontrado" });
    return;
  }
  res.sendStatus(204);
});

export default router;
