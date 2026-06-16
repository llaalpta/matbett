-- Add optional per-leg adjustment metadata for update-only betting adjustments.
ALTER TABLE "bets" ADD COLUMN "adjustment" JSONB;
