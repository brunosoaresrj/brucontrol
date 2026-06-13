import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, holdersTable, notebooksTable, devicesTable, linesTable, ticketsTable, ticketMessagesTable } from "@workspace/db";
import { requireAuth } from "../middlewares/auth";

const router: IRouter = Router();

router.get("/portal/my-equipment", requireAuth, async (req, res): Promise<void> => {
  const holderId = req.user!.holderId;

  if (!holderId) {
    res.status(403).json({ error: "Sua conta não está vinculada a um colaborador." });
    return;
  }

  const [holder] = await db.select().from(holdersTable).where(eq(holdersTable.id, holderId));
  if (!holder) {
    res.status(404).json({ error: "Colaborador não encontrado" });
    return;
  }

  const notebooks = await db.select().from(notebooksTable).where(eq(notebooksTable.holderId, holderId));
  const devices = await db.select().from(devicesTable).where(eq(devicesTable.holderId, holderId));
  const lines = await db.select().from(linesTable).where(eq(linesTable.holderId, holderId));

  res.json({
    holder: {
      id: holder.id,
      name: holder.name,
      category: holder.category,
      cargo: holder.cargo ?? null,
      email: holder.email ?? null,
      area: holder.area ?? null,
      celular: holder.celular ?? null,
      createdAt: holder.createdAt.toISOString(),
    },
    notebooks: notebooks.map((n) => ({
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
    devices: devices.map((d) => ({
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
      lineNumber: null,
      createdAt: d.createdAt.toISOString(),
    })),
    lines: lines.map((l) => ({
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
  });
});

router.get("/portal/my-tickets", requireAuth, async (req, res): Promise<void> => {
  const holderId = req.user!.holderId;

  if (!holderId) {
    res.status(403).json({ error: "Sua conta não está vinculada a um colaborador." });
    return;
  }

  const tickets = await db
    .select()
    .from(ticketsTable)
    .where(eq(ticketsTable.holderId, holderId))
    .orderBy(ticketsTable.createdAt);

  const result = await Promise.all(
    tickets.map(async (ticket) => {
      const messages = await db
        .select()
        .from(ticketMessagesTable)
        .where(eq(ticketMessagesTable.ticketId, ticket.id))
        .orderBy(ticketMessagesTable.createdAt);

      return {
        id: ticket.id,
        holderId: ticket.holderId,
        holderName: null,
        title: ticket.title,
        description: ticket.description,
        status: ticket.status,
        equipmentType: ticket.equipmentType ?? null,
        equipmentId: ticket.equipmentId ?? null,
        messages: messages.map((m) => ({
          id: m.id,
          ticketId: m.ticketId,
          fromSupport: m.fromSupport,
          senderName: m.senderName,
          message: m.message,
          createdAt: m.createdAt.toISOString(),
        })),
        photos: [],
        createdAt: ticket.createdAt.toISOString(),
        updatedAt: ticket.updatedAt.toISOString(),
      };
    })
  );

  res.json(result);
});

export default router;
