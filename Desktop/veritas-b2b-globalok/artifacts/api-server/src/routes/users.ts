import { Router, type IRouter } from "express";
import { requireAuth } from "../middlewares/auth";

const router: IRouter = Router();

router.get("/users/me", requireAuth, async (req, res): Promise<void> => {
  const user = (req as any).user;
  res.json({
    id: user.id,
    clerkId: user.clerkId,
    email: user.email,
    businessName: user.businessName,
    balance: user.balance,
    isAdmin: user.isAdmin,
    createdAt: user.createdAt,
  });
});

export default router;

