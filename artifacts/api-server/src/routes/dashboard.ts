import { Router, type IRouter } from "express";
import { db, casesTable, usersTable } from "@workspace/db";
import { eq, count } from "drizzle-orm";
import { authenticate } from "../middlewares/auth";

const router: IRouter = Router();

router.get("/dashboard/summary", authenticate, async (_req, res): Promise<void> => {
  const [totalCasesResult] = await db.select({ count: count() }).from(casesTable);
  const [newCasesResult] = await db.select({ count: count() }).from(casesTable).where(eq(casesTable.status, "new"));
  const [interestedResult] = await db.select({ count: count() }).from(casesTable).where(eq(casesTable.status, "interested"));
  const [convertedResult] = await db.select({ count: count() }).from(casesTable).where(eq(casesTable.status, "converted"));
  const [notInterestedResult] = await db.select({ count: count() }).from(casesTable).where(eq(casesTable.status, "not_interested"));
  const [notPickingResult] = await db.select({ count: count() }).from(casesTable).where(eq(casesTable.status, "not_picking"));
  const [agentsResult] = await db.select({ count: count() }).from(usersTable).where(eq(usersTable.role, "agent"));

  res.json({
    totalCases: Number(totalCasesResult.count),
    newCases: Number(newCasesResult.count),
    interestedCases: Number(interestedResult.count),
    convertedCases: Number(convertedResult.count),
    notInterestedCases: Number(notInterestedResult.count),
    notPickingCases: Number(notPickingResult.count),
    totalAgents: Number(agentsResult.count),
  });
});

export default router;
