/**
 * Express Server with tRPC
 * Servidor HTTP principal con API REST y tRPC
 */

import 'dotenv/config'; // Load env vars
import express from 'express';
import cors from 'cors';
import * as trpcExpress from '@trpc/server/adapters/express';

import { appRouter } from '@matbett/api';
import { createContext } from './trpc/context.js';

const app = express();
const PORT = process.env.PORT || 3001;
const logInfo = (message: string) => process.stdout.write(`${message}\n`);
const logError = (message: string, details?: unknown) => {
  process.stderr.write(`${message}\n`);

  if (details !== undefined) {
    process.stderr.write(`${JSON.stringify(details, null, 2)}\n`);
  }
};

// =============================================
// MIDDLEWARE
// =============================================

// CORS - permitir requests del frontend
app.use(
  cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true,
  })
);

// Body parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logger simple
app.use((req, _res, next) => {
  logInfo(`${req.method} ${req.path}`);
  next();
});

// =============================================
// ROUTES
// =============================================

app.get('/health', (_req, res) => {
  res.status(200).json({ ok: true });
});

// tRPC endpoint (principal)
app.use(
  '/trpc',
  trpcExpress.createExpressMiddleware({
    router: appRouter,
    createContext,
    onError({ error, path, type }) {
      logError('tRPC request failed', {
        path,
        type,
        code: error.code,
        message: error.message,
        cause:
          error.cause instanceof Error
            ? {
                name: error.cause.name,
                message: error.cause.message,
              }
            : undefined,
      });
    },
  })
);

// =============================================
// START SERVER
// =============================================

app.listen(PORT, () => {
  logInfo(`Server running on http://localhost:${PORT}`);
  logInfo(`tRPC available at http://localhost:${PORT}/trpc`);
});
