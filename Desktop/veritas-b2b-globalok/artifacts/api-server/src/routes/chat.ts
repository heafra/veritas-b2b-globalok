import { Router, type IRouter } from "express";
import { eq, and, asc, sql } from "drizzle-orm";
import { db, chatMessagesTable } from "@workspace/db";
import { requireAuth } from "../middlewares/auth";

const router: IRouter = Router();

router.get("/chat/messages", requireAuth, async (req, res): Promise<void> => {
  const user = (req as any).user;
  const userId = String(user.id);

  const msgs = await db
    .select()
    .from(chatMessagesTable)
    .where(eq(chatMessagesTable.userId, userId))
    .orderBy(asc(chatMessagesTable.createdAt));

  await db
    .update(chatMessagesTable)
    .set({ readByUser: true })
    .where(
      and(
        eq(chatMessagesTable.userId, userId),
        eq(chatMessagesTable.fromAdmin, true),
        eq(chatMessagesTable.readByUser, false)
      )
    );

  res.json(msgs);
});

router.get("/chat/unread", requireAuth, async (req, res): Promise<void> => {
  const user = (req as any).user;
  const userId = String(user.id);

  const [row] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(chatMessagesTable)
    .where(
      and(
        eq(chatMessagesTable.userId, userId),
        eq(chatMessagesTable.fromAdmin, true),
        eq(chatMessagesTable.readByUser, false)
      )
    );

  res.json({ unread: row?.count ?? 0 });
});

router.post("/chat/messages", requireAuth, async (req, res): Promise<void> => {
  const user = (req as any).user;
  const userId = String(user.id);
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
      fromAdmin: false,
      readByAdmin: false,
      readByUser: true,
    })
    .returning();

  res.status(201).json(msg);
});

export default router;
