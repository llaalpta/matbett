/**
 * @matbett/api
 *
 * Paquete compartido que contiene la definición del router tRPC.
 * Consumido por:
 * - apps/frontend (para tipos e inferencia)
 * - apps/backend (para servir el router)
 */

// Re-exportar el router principal
export { appRouter } from "./root.js";
export type { AppRouter } from "./root.js";

// Re-exportar utilidades de tRPC
export {
  publicProcedure,
  router,
  middleware,
  loggerMiddleware,
} from "./trpc.js";

// Re-exportar tipos de contexto
export type {
  Context,
  IBookmakerAccountService,
  IBetService,
  IPromotionService,
  IDepositService,
  IRewardService,
  IQualifyConditionService,
} from "./context.js";
