import { Router, type IRouter } from "express";
import { eq, desc } from "drizzle-orm";
import { db, transactionsTable } from "@workspace/db";
import { requireAuth } from "../middlewares/auth";

const router: IRouter = Router();

router.get("/transactions", requireAuth, async (req, res): Promise<void> => {
  const user = (req as any).user;
  const txns = await db
    .select()
    .from(transactionsTable)
    .where(eq(transactionsTable.userId, user.id))
    .orderBy(desc(transactionsTable.createdAt));

  res.json(txns);
});

router.post("/transactions", requireAuth, async (req, res): Promise<void> => {
  const user = (req as any).user;
  const { type, method, amount } = req.body;

  if (!type || !amount) {
    res.status(400).json({ error: "type and amount are required" });
    return;
  }

  const parsed = parseFloat(amount);
  if (isNaN(parsed) || parsed <= 0) {
    res.status(400).json({ error: "Invalid amount" });
    return;
  }

  const [txn] = await db
    .insert(transactionsTable)
    .values({
      userId: user.id,
      type,
      method: method ?? null,
      amount: parsed.toFixed(2),
      status: "pending",
    })
    .returning();

  res.status(201).json(txn);
});

export default router;

