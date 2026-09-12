/**
 * tRPC Initialization
 * Configura tRPC y exporta helpers para crear routers y procedures
 */

import { initTRPC, TRPCError } from "@trpc/server";
import type { TRPC_ERROR_CODE_KEY } from "@trpc/server/rpc";
import { ZodError } from "zod";
import superjson from "superjson";

import { Context } from "./context.js";

const appStatusToTrpcCode = (statusCode: number): TRPC_ERROR_CODE_KEY => {
  if (statusCode === 400) {
    return "BAD_REQUEST";
  }

  if (statusCode === 401) {
    return "UNAUTHORIZED";
  }

  if (statusCode === 403) {
    return "FORBIDDEN";
  }

  if (statusCode === 404) {
    return "NOT_FOUND";
  }

  return "INTERNAL_SERVER_ERROR";
};

const isOperationalAppError = (
  error: unknown,
): error is Error & { statusCode: number; isOperational?: boolean } => {
  if (!(error instanceof Error) || !("statusCode" in error)) {
    return false;
  }

  if (typeof error.statusCode !== "number") {
    return false;
  }

  return !("isOperational" in error && error.isOperational === false);
};

/**
 * Inicializa tRPC con el contexto
 *
 * Usamos superjson como transformer para preservar tipos no-serializables
 * en JSON (Date, Map, Set, undefined, BigInt, etc.)
 */
const t = initTRPC.context<Context>().create({
  transformer: superjson,
  errorFormatter({ shape, error }) {
    return {
      ...shape,
      data: {
        ...shape.data,
        zodError:
          error.cause instanceof ZodError ? error.cause.flatten() : null,
      },
    };
  },
});

/**
 * Exporta helpers para crear routers y procedures
 */
export const router = t.router;
export const middleware = t.middleware;

const appErrorMiddleware = middleware(async (opts) => {
  const result = await opts.next();
  const cause = result.ok ? null : result.error.cause;

  if (isOperationalAppError(cause)) {
    throw new TRPCError({
      code: appStatusToTrpcCode(cause.statusCode),
      message: cause.message,
      cause,
    });
  }

  return result;
});

export const publicProcedure = t.procedure.use(appErrorMiddleware);

/**
 * Middleware para logging (opcional)
 */
export const loggerMiddleware = middleware(async (opts) => {
  const start = Date.now();

  const result = await opts.next();

  const durationMs = Date.now() - start;
  const meta = { path: opts.path, type: opts.type, durationMs };

  if (result.ok) {
    // eslint-disable-next-line no-console
    console.log("✅ tRPC OK", meta);
  } else {
    console.error("❌ tRPC ERROR", meta, result.error);
  }

  return result;
});
