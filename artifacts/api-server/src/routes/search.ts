import { Router, type IRouter } from "express";
import { ilike, or } from "drizzle-orm";
import { db, notebooksTable, devicesTable, linesTable, holdersTable, usersTable } from "@workspace/db";
import { GlobalSearchQueryParams } from "@workspace/api-zod";
import { requireAuth } from "../middlewares/auth";

const router: IRouter = Router();

router.get("/search", requireAuth, async (req, res): Promise<void> => {
  const queryParams = GlobalSearchQueryParams.safeParse(req.query);
  if (!queryParams.success) {
    res.status(400).json({ error: queryParams.error.message });
    return;
  }

  const { q } = queryParams.data;
  if (!q || q.trim().length === 0) {
    res.json({ query: q, results: [] });
    return;
  }

  const term = `%${q.trim()}%`;

  const [notebooks, devices, lines, holders, users] = await Promise.all([
    db.select().from(notebooksTable).where(
      or(
        ilike(notebooksTable.brand, term),
        ilike(notebooksTable.model, term),
        ilike(notebooksTable.serialNumber, term),
        ilike(notebooksTable.patrimony, term),
      )
    ).limit(10),

    db.select().from(devicesTable).where(
      or(
        ilike(devicesTable.brand, term),
        ilike(devicesTable.model, term),
        ilike(devicesTable.serialNumber, term),
      )
    ).limit(10),

    db.select().from(linesTable).where(
      or(
        ilike(linesTable.phoneNumber, term),
        ilike(linesTable.iccid, term),
        ilike(linesTable.carrier, term),
      )
    ).limit(10),

    db.select().from(holdersTable).where(ilike(holdersTable.name, term)).limit(10),

    db.select().from(usersTable).where(
      or(
        ilike(usersTable.name, term),
        ilike(usersTable.email, term),
      )
    ).limit(5),
  ]);

  type SearchResult = {
    type: "notebook" | "smartphone" | "tablet" | "line" | "holder" | "user";
    id: number;
    label: string;
    sublabel: string;
    extra: string | null;
  };

  const results: SearchResult[] = [
    ...notebooks.map(n => ({
      type: "notebook" as const,
      id: n.id,
      label: `${n.brand} ${n.model}`,
      sublabel: `Serial: ${n.serialNumber} | Patrimônio: ${n.patrimony}`,
      extra: n.status,
    })),
    ...devices.map(d => ({
      type: d.type as "smartphone" | "tablet",
      id: d.id,
      label: `${d.brand} ${d.model}`,
      sublabel: `IMEI/Serial: ${d.serialNumber} | ${d.capacity}`,
      extra: d.status,
    })),
    ...lines.map(l => ({
      type: "line" as const,
      id: l.id,
      label: l.phoneNumber,
      sublabel: `ICCID: ${l.iccid} | ${l.carrier}`,
      extra: l.status,
    })),
    ...holders.map(h => ({
      type: "holder" as const,
      id: h.id,
      label: h.name,
      sublabel: `Categoria: ${h.category}`,
      extra: null,
    })),
    ...users.map(u => ({
      type: "user" as const,
      id: u.id,
      label: u.name,
      sublabel: u.email,
      extra: u.role,
    })),
  ];

  res.json({ query: q, results });
});

export default router;
