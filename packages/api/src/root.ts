import { bookmakerAccountRouter } from "./routers/bookmaker-account.router.js";
import { betRouter } from "./routers/bet.router.js";
import { depositRouter } from "./routers/deposit.router.js";
import { promotionRouter } from "./routers/promotion.router.js";
import { qualifyConditionRouter } from "./routers/qualify-condition.router.js";
import { rewardRouter } from "./routers/reward.router.js";
import { router } from "./trpc.js";

export const appRouter = router({
  promotion: promotionRouter,
  deposit: depositRouter,
  bet: betRouter,
  bookmakerAccount: bookmakerAccountRouter,
  reward: rewardRouter,
  qualifyCondition: qualifyConditionRouter,
});

export type AppRouter = typeof appRouter;
