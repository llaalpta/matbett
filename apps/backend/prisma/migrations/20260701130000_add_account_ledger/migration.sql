-- Account ledger for auditable bookmaker balance movements.
CREATE TABLE "bookmaker_account_ledger_entries" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "bookmakerAccountId" TEXT NOT NULL,
    "wallet" TEXT NOT NULL,
    "amount" DOUBLE PRECISION NOT NULL,
    "sourceType" TEXT NOT NULL,
    "sourceId" TEXT NOT NULL,
    "occurredAt" TIMESTAMP(3) NOT NULL,
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "bookmaker_account_ledger_entries_pkey" PRIMARY KEY ("id")
);

ALTER TABLE "bookmaker_account_ledger_entries"
  ADD CONSTRAINT "bookmaker_account_ledger_entries_userId_fkey"
  FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "bookmaker_account_ledger_entries"
  ADD CONSTRAINT "bookmaker_account_ledger_entries_bookmakerAccountId_fkey"
  FOREIGN KEY ("bookmakerAccountId") REFERENCES "bookmaker_accounts"("id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE INDEX "bookmaker_account_ledger_entries_userId_occurredAt_idx"
  ON "bookmaker_account_ledger_entries"("userId", "occurredAt");

CREATE INDEX "bookmaker_account_ledger_entries_bookmakerAccountId_occurredAt_idx"
  ON "bookmaker_account_ledger_entries"("bookmakerAccountId", "occurredAt");

CREATE INDEX "bookmaker_account_ledger_entries_sourceType_sourceId_idx"
  ON "bookmaker_account_ledger_entries"("sourceType", "sourceId");

ALTER TABLE "bets" ADD COLUMN "stakeAllocation" JSONB;
ALTER TABLE "bets" ADD COLUMN "actualProfit" DOUBLE PRECISION;

INSERT INTO "bookmaker_account_ledger_entries" (
  "id",
  "userId",
  "bookmakerAccountId",
  "wallet",
  "amount",
  "sourceType",
  "sourceId",
  "occurredAt",
  "metadata",
  "createdAt",
  "updatedAt"
)
SELECT
  'opening_' || "id" || '_' || "wallet",
  "userId",
  "id",
  "wallet",
  "amount",
  'OPENING',
  "id",
  "createdAt",
  jsonb_build_object('reason', 'Snapshot inicial de saldo previo al ledger'),
  CURRENT_TIMESTAMP,
  CURRENT_TIMESTAMP
FROM (
  SELECT "id", "userId", "createdAt", 'REAL' AS "wallet", "realBalance" AS "amount"
  FROM "bookmaker_accounts"
  WHERE "realBalance" <> 0
  UNION ALL
  SELECT "id", "userId", "createdAt", 'BONUS' AS "wallet", "bonusBalance" AS "amount"
  FROM "bookmaker_accounts"
  WHERE "bonusBalance" <> 0
  UNION ALL
  SELECT "id", "userId", "createdAt", 'FREEBET' AS "wallet", "freebetBalance" AS "amount"
  FROM "bookmaker_accounts"
  WHERE "freebetBalance" <> 0
) AS "opening_entries";
