import { Router, type IRouter } from "express";
import bcrypt from "bcryptjs";
import { db, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { signToken } from "../middlewares/auth";
import { logger } from "../lib/logger";

const router: IRouter = Router();

router.post("/auth/register", async (req, res): Promise<void> => {
  const { email, password, businessName } = req.body ?? {};

  if (!email || !password) {
    res.status(400).json({ error: "email and password are required" });
    return;
  }

  const emailLower = email.trim().toLowerCase();
  const [existing] = await db.select().from(usersTable).where(eq(usersTable.email, emailLower));
  if (existing) {
    res.status(409).json({ error: "Email already registered" });
    return;
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const [user] = await db
    .insert(usersTable)
    .values({
      clerkId: `jwt-${Date.now()}-${Math.random().toString(36).slice(2)}`,
      email: emailLower,
      businessName: businessName ?? null,
      passwordHash,
      balance: "0.00",
      isAdmin: false,
    })
    .returning();

  logger.info({ userId: user.id, email: user.email }, "User registered");

  const token = signToken({ userId: user.id, email: user.email, isAdmin: user.isAdmin });
  res.status(201).json({ token, user: { id: user.id, email: user.email, businessName: user.businessName, isAdmin: user.isAdmin } });
});

router.post("/auth/login", async (req, res): Promise<void> => {
  const { email, password } = req.body ?? {};

  if (!email || !password) {
    res.status(400).json({ error: "email and password are required" });
    return;
  }

  const emailLower = email.trim().toLowerCase();
  const [user] = await db.select().from(usersTable).where(eq(usersTable.email, emailLower));

  if (!user || !user.passwordHash) {
    res.status(401).json({ error: "Invalid email or password" });
    return;
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    res.status(401).json({ error: "Invalid email or password" });
    return;
  }

  logger.info({ userId: user.id, email: user.email }, "User logged in");

  const token = signToken({ userId: user.id, email: user.email, isAdmin: user.isAdmin });
  res.json({ token, user: { id: user.id, email: user.email, businessName: user.businessName, isAdmin: user.isAdmin } });
});

export default router;