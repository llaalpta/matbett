import { prisma } from '../src/lib/prisma.ts';

try {
  await import('./account-ledger.assert.mjs');
  await import('./reward-usage-lifecycle.assert.mjs');
  await import('./bet-registration-lifecycle.assert.mjs');
  await import('./bet-registration-integrity.assert.mjs');
  await import('./bet-scenario-persistence.assert.mjs');
  await import('./promotional-read-models.assert.mjs');
} finally {
  await prisma.$disconnect();
}
