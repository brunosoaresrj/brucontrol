import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, ticketsTable, ticketMessagesTable, holdersTable } from "@workspace/db";
import {
  CreateTicketBody,
  GetTicketParams,
  ListTicketsQueryParams,
  UpdateTicketStatusParams,
  UpdateTicketStatusBody,
  AddTicketMessageParams,
  AddTicketMessageBody,
} from "@workspace/api-zod";
import { requireAuth, requireAdminOrSupport } from "../middlewares/auth";

const router: IRouter = Router();

function formatTicket(t: typeof ticketsTable.$inferSelect, holderName?: string | null) {
  return {
    id: t.id,
    holderId: t.holderId,
    holderName: holderName ?? null,
    title: t.title,
    description: t.description,
    status: t.status,
    equipmentType: t.equipmentType ?? null,
    equipmentId: t.equipmentId ?? null,
    createdAt: t.createdAt.toISOString(),
    updatedAt: t.updatedAt.toISOString(),
  };
}

router.get("/tickets", requireAuth, requireAdminOrSupport, async (req, res): Promise<void> => {
  const qp = ListTicketsQueryParams.safeParse(req.query);
  const statusFilter = qp.success && qp.data.status ? qp.data.status : null;

  const tickets = await db
    .select({
      ticket: ticketsTable,
      holderName: holdersTable.name,
    })
    .from(ticketsTable)
    .leftJoin(holdersTable, eq(ticketsTable.holderId, holdersTable.id))
    .orderBy(ticketsTable.createdAt);

  const filtered = statusFilter
    ? tickets.filter((r) => r.ticket.status === statusFilter)
    : tickets;

  res.json(filtered.map((r) => formatTicket(r.ticket, r.holderName)));
});

router.post("/tickets", requireAuth, async (req, res): Promise<void> => {
  const parsed = CreateTicketBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const holderId = req.user!.role === "colaborador"
    ? req.user!.holderId
    : (parsed.data as any).holderId ?? req.user!.holderId;

  if (!holderId) {
    res.status(400).json({ error: "holderId é obrigatório para criar um ticket." });
    return;
  }

  const [ticket] = await db
    .insert(ticketsTable)
    .values({
      holderId,
      title: parsed.data.title,
      description: parsed.data.description,
      equipmentType: parsed.data.equipmentType ?? null,
      equipmentId: parsed.data.equipmentId ?? null,
    })
    .returning();

  res.status(201).json(formatTicket(ticket));
});

router.get("/tickets/:id", requireAuth, async (req, res): Promise<void> => {
  const params = GetTicketParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [row] = await db
    .select({ ticket: ticketsTable, holderName: holdersTable.name })
    .from(ticketsTable)
    .leftJoin(holdersTable, eq(ticketsTable.holderId, holdersTable.id))
    .where(eq(ticketsTable.id, params.data.id));

  if (!row) {
    res.status(404).json({ error: "Ticket não encontrado" });
    return;
  }

  const { ticket } = row;

  if (
    req.user!.role === "colaborador" &&
    ticket.holderId !== req.user!.holderId
  ) {
    res.status(403).json({ error: "Acesso negado" });
    return;
  }

  const messages = await db
    .select()
    .from(ticketMessagesTable)
    .where(eq(ticketMessagesTable.ticketId, ticket.id))
    .orderBy(ticketMessagesTable.createdAt);

  res.json({
    ...formatTicket(ticket, row.holderName),
    messages: messages.map((m) => ({
      id: m.id,
      ticketId: m.ticketId,
      fromSupport: m.fromSupport,
      senderName: m.senderName,
      message: m.message,
      createdAt: m.createdAt.toISOString(),
    })),
    photos: [],
  });
});

router.patch("/tickets/:id", requireAuth, requireAdminOrSupport, async (req, res): Promise<void> => {
  const params = UpdateTicketStatusParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateTicketStatusBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [ticket] = await db
    .update(ticketsTable)
    .set({ status: parsed.data.status, updatedAt: new Date() })
    .where(eq(ticketsTable.id, params.data.id))
    .returning();

  if (!ticket) {
    res.status(404).json({ error: "Ticket não encontrado" });
    return;
  }

  res.json(formatTicket(ticket));
});

router.post("/tickets/:id/messages", requireAuth, async (req, res): Promise<void> => {
  const params = AddTicketMessageParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = AddTicketMessageBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [ticket] = await db
    .select()
    .from(ticketsTable)
    .where(eq(ticketsTable.id, params.data.id));

  if (!ticket) {
    res.status(404).json({ error: "Ticket não encontrado" });
    return;
  }

  if (
    req.user!.role === "colaborador" &&
    ticket.holderId !== req.user!.holderId
  ) {
    res.status(403).json({ error: "Acesso negado" });
    return;
  }

  const fromSupport = req.user!.role === "admin" || req.user!.role === "suporte";

  const [msg] = await db
    .insert(ticketMessagesTable)
    .values({
      ticketId: ticket.id,
      fromSupport,
      senderName: req.user!.email,
      message: parsed.data.message,
    })
    .returning();

  await db
    .update(ticketsTable)
    .set({ updatedAt: new Date() })
    .where(eq(ticketsTable.id, ticket.id));

  res.status(201).json({
    id: msg.id,
    ticketId: msg.ticketId,
    fromSupport: msg.fromSupport,
    senderName: msg.senderName,
    message: msg.message,
    createdAt: msg.createdAt.toISOString(),
  });
});

export default router;
