import { Router, type IRouter } from "express";
import { db, casesTable, usersTable, followUpsTable } from "@workspace/db";
import { eq, and, ilike, or, sql } from "drizzle-orm";
import { authenticate, requireAdmin } from "../middlewares/auth";
import {
  CreateCaseBody,
  UpdateCaseBody,
  GetCaseParams,
  UpdateCaseParams,
  DeleteCaseParams,
  AssignCaseParams,
  AssignCaseBody,
  AddFollowUpParams,
  AddFollowUpBody,
  ListCasesQueryParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

async function getCaseWithDetails(caseId: number) {
  const [caseRow] = await db
    .select()
    .from(casesTable)
    .where(eq(casesTable.id, caseId));

  if (!caseRow) return null;

  let assignedAgent = null;
  if (caseRow.assignedTo) {
    const [agent] = await db
      .select({ id: usersTable.id, name: usersTable.name, email: usersTable.email })
      .from(usersTable)
      .where(eq(usersTable.id, caseRow.assignedTo));
    assignedAgent = agent ?? null;
  }

  const followUps = await db
    .select()
    .from(followUpsTable)
    .where(eq(followUpsTable.caseId, caseId))
    .orderBy(followUpsTable.createdAt);

  return {
    id: caseRow.id,
    clientName: caseRow.clientName,
    phone: caseRow.phone,
    email: caseRow.email,
    notes: caseRow.notes,
    status: caseRow.status,
    assignedTo: caseRow.assignedTo,
    assignedAgent,
    followUps: followUps.map((f) => ({
      id: f.id,
      caseId: f.caseId,
      followUpDate: f.followUpDate,
      remarks: f.remarks,
      createdAt: f.createdAt.toISOString(),
    })),
    createdAt: caseRow.createdAt.toISOString(),
    updatedAt: caseRow.updatedAt.toISOString(),
  };
}

router.get("/cases", authenticate, async (req, res): Promise<void> => {
  const queryParsed = ListCasesQueryParams.safeParse(req.query);
  const query = queryParsed.success ? queryParsed.data : {};

  const user = req.user!;
  const isAdmin = user.role === "admin";

  const conditions = [];

  if (!isAdmin) {
    conditions.push(eq(casesTable.assignedTo, user.userId));
  } else if (query.agentId != null) {
    conditions.push(eq(casesTable.assignedTo, query.agentId as number));
  }

  const statusVal = query.status && query.status !== "null" ? query.status : null;
  const searchVal = query.search && query.search !== "null" ? query.search : null;

  if (statusVal) {
    conditions.push(eq(casesTable.status, statusVal as any));
  }

  if (searchVal) {
    const searchTerm = `%${searchVal}%`;
    conditions.push(
      or(
        ilike(casesTable.clientName, searchTerm),
        ilike(casesTable.phone, searchTerm),
        ilike(casesTable.email, searchTerm)
      )
    );
  }

  const rows = await db
    .select()
    .from(casesTable)
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(casesTable.createdAt);

  const caseIds = rows.map((r) => r.id);
  let agentMap: Record<number, { id: number; name: string; email: string }> = {};
  let followUpMap: Record<number, any[]> = {};

  if (caseIds.length > 0) {
    const agentIds = [...new Set(rows.filter((r) => r.assignedTo).map((r) => r.assignedTo!))];
    if (agentIds.length > 0) {
      const agents = await db
        .select({ id: usersTable.id, name: usersTable.name, email: usersTable.email })
        .from(usersTable)
        .where(sql`${usersTable.id} = ANY(${agentIds})`);
      agentMap = Object.fromEntries(agents.map((a) => [a.id, a]));
    }

    const followUps = await db
      .select()
      .from(followUpsTable)
      .where(sql`${followUpsTable.caseId} = ANY(${caseIds})`);

    for (const f of followUps) {
      if (!followUpMap[f.caseId]) followUpMap[f.caseId] = [];
      followUpMap[f.caseId].push({
        id: f.id,
        caseId: f.caseId,
        followUpDate: f.followUpDate,
        remarks: f.remarks,
        createdAt: f.createdAt.toISOString(),
      });
    }
  }

  const result = rows.map((r) => ({
    id: r.id,
    clientName: r.clientName,
    phone: r.phone,
    email: r.email,
    notes: r.notes,
    status: r.status,
    assignedTo: r.assignedTo,
    assignedAgent: r.assignedTo ? (agentMap[r.assignedTo] ?? null) : null,
    followUps: followUpMap[r.id] ?? [],
    createdAt: r.createdAt.toISOString(),
    updatedAt: r.updatedAt.toISOString(),
  }));

  res.json(result);
});

router.post("/cases", authenticate, requireAdmin, async (req, res): Promise<void> => {
  const parsed = CreateCaseBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [newCase] = await db
    .insert(casesTable)
    .values({
      clientName: parsed.data.clientName,
      phone: parsed.data.phone,
      email: parsed.data.email,
      notes: parsed.data.notes,
    })
    .returning();

  const caseWithDetails = await getCaseWithDetails(newCase.id);
  res.status(201).json(caseWithDetails);
});

router.get("/cases/:id", authenticate, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = GetCaseParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: "Invalid case id" });
    return;
  }

  const caseWithDetails = await getCaseWithDetails(params.data.id);
  if (!caseWithDetails) {
    res.status(404).json({ error: "Case not found" });
    return;
  }

  const user = req.user!;
  if (user.role !== "admin" && caseWithDetails.assignedTo !== user.userId) {
    res.status(403).json({ error: "Access denied" });
    return;
  }

  res.json(caseWithDetails);
});

router.patch("/cases/:id", authenticate, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = UpdateCaseParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: "Invalid case id" });
    return;
  }

  const parsed = UpdateCaseBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [existing] = await db
    .select()
    .from(casesTable)
    .where(eq(casesTable.id, params.data.id));

  if (!existing) {
    res.status(404).json({ error: "Case not found" });
    return;
  }

  const user = req.user!;
  if (user.role !== "admin" && existing.assignedTo !== user.userId) {
    res.status(403).json({ error: "Access denied" });
    return;
  }

  const updateData: any = { updatedAt: new Date() };
  if (parsed.data.clientName != null) updateData.clientName = parsed.data.clientName;
  if (parsed.data.phone != null) updateData.phone = parsed.data.phone;
  if (parsed.data.email != null) updateData.email = parsed.data.email;
  if (parsed.data.notes != null) updateData.notes = parsed.data.notes;
  if (parsed.data.status != null) updateData.status = parsed.data.status;

  await db
    .update(casesTable)
    .set(updateData)
    .where(eq(casesTable.id, params.data.id));

  const caseWithDetails = await getCaseWithDetails(params.data.id);
  res.json(caseWithDetails);
});

router.delete("/cases/:id", authenticate, requireAdmin, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = DeleteCaseParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: "Invalid case id" });
    return;
  }

  const [deleted] = await db
    .delete(casesTable)
    .where(eq(casesTable.id, params.data.id))
    .returning();

  if (!deleted) {
    res.status(404).json({ error: "Case not found" });
    return;
  }

  res.sendStatus(204);
});

router.patch("/cases/:id/assign", authenticate, requireAdmin, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = AssignCaseParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: "Invalid case id" });
    return;
  }

  const parsed = AssignCaseBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [existing] = await db
    .select()
    .from(casesTable)
    .where(eq(casesTable.id, params.data.id));

  if (!existing) {
    res.status(404).json({ error: "Case not found" });
    return;
  }

  await db
    .update(casesTable)
    .set({ assignedTo: parsed.data.agentId, updatedAt: new Date() })
    .where(eq(casesTable.id, params.data.id));

  const caseWithDetails = await getCaseWithDetails(params.data.id);
  res.json(caseWithDetails);
});

router.post("/cases/:id/followups", authenticate, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = AddFollowUpParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: "Invalid case id" });
    return;
  }

  const parsed = AddFollowUpBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [existing] = await db
    .select()
    .from(casesTable)
    .where(eq(casesTable.id, params.data.id));

  if (!existing) {
    res.status(404).json({ error: "Case not found" });
    return;
  }

  const user = req.user!;
  if (user.role !== "admin" && existing.assignedTo !== user.userId) {
    res.status(403).json({ error: "Access denied" });
    return;
  }

  await db.insert(followUpsTable).values({
    caseId: params.data.id,
    followUpDate: parsed.data.followUpDate,
    remarks: parsed.data.remarks,
  });

  await db
    .update(casesTable)
    .set({ updatedAt: new Date() })
    .where(eq(casesTable.id, params.data.id));

  const caseWithDetails = await getCaseWithDetails(params.data.id);
  res.status(201).json(caseWithDetails);
});

export default router;
