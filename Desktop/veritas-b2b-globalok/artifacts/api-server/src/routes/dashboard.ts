import { Router, type IRouter } from "express";
import { eq, and, sql } from "drizzle-orm";
import { db, transactionsTable } from "@workspace/db";
import { requireAuth } from "../middlewares/auth";

const router: IRouter = Router();

router.get("/dashboard/summary", requireAuth, async (req, res): Promise<void> => {
  const user = (req as any).user;

  const [stats] = await db
    .select({
      totalDeposits: sql<string>`coalesce(sum(case when type = 'deposit' and status = 'completed' then amount else 0 end), 0)::text`,
      totalWithdrawals: sql<string>`coalesce(sum(case when type = 'withdrawal' and status = 'completed' then amount else 0 end), 0)::text`,
    })
    .from(transactionsTable)
    .where(eq(transactionsTable.userId, user.id));

  res.json({
    balance: user.balance,
    totalDeposits: stats?.totalDeposits ?? "0.00",
    totalWithdrawals: stats?.totalWithdrawals ?? "0.00",
  });
});

export default router;

