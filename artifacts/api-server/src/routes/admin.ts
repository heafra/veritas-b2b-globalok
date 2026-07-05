import { Router, type IRouter } from "express";
import { eq, ilike, or, desc, asc } from "drizzle-orm";
import { db, usersTable, chatMessagesTable, transactionsTable } from "@workspace/db";
import { requireAuth, requireAdmin } from "../middlewares/auth";
import { sql } from "drizzle-orm";

const router: IRouter = Router();

router.use(requireAuth, requireAdmin);

// ─── Users ────────────────────────────────────────────────────────────────────

router.get("/admin/users", async (req, res): Promise<void> => {
  const search = req.query.search as string | undefined;

  let users;
  if (search && search.trim()) {
    const q = `%${search.trim()}%`;
    users = await db
      .select()
      .from(usersTable)
      .where(or(ilike(usersTable.email, q), ilike(usersTable.businessName, q)))
      .orderBy(desc(usersTable.createdAt));
  } else {
    users = await db.select().from(usersTable).orderBy(desc(usersTable.createdAt));
  }

  const safeUsers = users.map((u) => ({
    id: u.id,
    email: u.email,
    businessName: u.businessName,
    balance: u.balance,
    isAdmin: u.isAdmin,
    createdAt: u.createdAt,
  }));

  res.json({ users: safeUsers });
});

router.patch("/admin/users/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  const { balance, isAdmin, email, businessName } = req.body;

  const [existing] = await db.select().from(usersTable).where(eq(usersTable.id, id));
  if (!existing) {
    res.status(404).json({ error: "User not found" });
    return;
  }

  const updates: Partial<typeof usersTable.$inferInsert> = {};
  if (balance !== undefined) updates.balance = balance;
  if (isAdmin !== undefined) updates.isAdmin = isAdmin;
  if (email !== undefined) updates.email = email;
  if (businessName !== undefined) updates.businessName = businessName;

  const [updated] = await db
    .update(usersTable)
    .set(updates)
    .where(eq(usersTable.id, id))
    .returning();

  if (balance !== undefined) {
    const prev = parseFloat(existing.balance ?? "0");
    const next = parseFloat(balance);
    if (!isNaN(prev) && !isNaN(next) && prev !== next) {
      const diff = Math.abs(next - prev);
      const txType = next > prev ? "admin_credit" : "admin_debit";
      await db.insert(transactionsTable).values({
        userId: id,
        type: txType,
        method: "admin_adjustment",
        amount: diff.toFixed(2),
        status: "completed",
      });
    }
  }

  res.json({
    id: updated.id,
    email: updated.email,
    businessName: updated.businessName,
    balance: updated.balance,
    isAdmin: updated.isAdmin,
    createdAt: updated.createdAt,
  });
});

router.delete("/admin/users/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  const [deleted] = await db.delete(usersTable).where(eq(usersTable.id, id)).returning();
  if (!deleted) {
    res.status(404).json({ error: "User not found" });
    return;
  }

  res.sendStatus(204);
});

// ─── Chat ─────────────────────────────────────────────────────────────────────

router.get("/admin/chat", async (_req, res): Promise<void> => {
  const sessions = await db.execute(sql`
    SELECT
      u.id::text as "userId",
      u.email,
      u.business_name as "businessName",
      m.content as "lastMessage",
      m.created_at as "lastMessageAt",
      (SELECT COUNT(*) FROM chat_messages cm WHERE cm.user_id = u.id::text AND cm.from_admin = false AND cm.read_by_admin = false)::int as "unreadCount"
    FROM users u
    INNER JOIN (
      SELECT DISTINCT ON (user_id) user_id, content, created_at
      FROM chat_messages
      ORDER BY user_id, created_at DESC
    ) m ON m.user_id = u.id::text
    ORDER BY m.created_at DESC
  `);

  res.json(sessions.rows);
});

router.get("/admin/chat/:userId", async (req, res): Promise<void> => {
  const userId = Array.isArray(req.params.userId) ? req.params.userId[0] : req.params.userId;

  await db
    .update(chatMessagesTable)
    .set({ readByAdmin: true })
    .where(eq(chatMessagesTable.userId, userId));

  const msgs = await db
    .select()
    .from(chatMessagesTable)
    .where(eq(chatMessagesTable.userId, userId))
    .orderBy(asc(chatMessagesTable.createdAt));

  res.json(msgs);
});

router.post("/admin/chat/:userId", async (req, res): Promise<void> => {
  const userId = Array.isArray(req.params.userId) ? req.params.userId[0] : req.params.userId;
  const { content, imageUrl } = req.body;

  if (content == null && imageUrl == null) {
    res.status(400).json({ error: "content or imageUrl required" });
    return;
  }

  const [msg] = await db
    .insert(chatMessagesTable)
    .values({
      userId,
      content: content ?? null,
      imageUrl: imageUrl ?? null,
      fromAdmin: true,
      readByAdmin: true,
    })
    .returning();

  res.status(201).json(msg);
});

export default router;
