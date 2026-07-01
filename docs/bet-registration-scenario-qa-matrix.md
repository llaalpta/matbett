# Bet Registration Scenario QA Matrix

Date: 2026-07-01

## Scope

This matrix tracks the closeout status for the calculated bet-registration
scenario catalog before moving back into larger scenario development. The
functional source of truth remains `docs/bet-registration-implementation-plan.md`.

The backend regression added in
`apps/backend/test/bet-scenario-persistence.assert.mjs` covers every calculated
scenario through the real `BetService` path:

- shared calculation engine produces a non-empty outcome summary
- create flow persists non-adjustment scenarios
- create + update flow persists adjustment scenarios
- reopened batch keeps `scenarioId`, strategy, operation, event count, leg
  roles, leg metrics, batch totals, and calculation target
- promotional scenarios use real `QUALIFY_TRACKING` or `REWARD_USAGE`
  participations with isolated QA fixtures

## Automated Coverage

| Scenario | Line mode | Strategy | Mode | Promo context | Legs | Backend flow |
| --- | --- | --- | --- | --- | --- | --- |
| `SINGLE_MATCHED_BETTING_STANDARD_NO_PROMO_UNMATCHED` | SINGLE | MATCHED_BETTING | STANDARD | sin promocion | MAIN, HEDGE1, HEDGE2 | create+update |
| `SINGLE_MATCHED_BETTING_STANDARD_USE_FREEBET_UNMATCHED` | SINGLE | MATCHED_BETTING | STANDARD | uso reward | MAIN, HEDGE1, HEDGE2 | create+update |
| `SINGLE_MATCHED_BETTING_STANDARD_GENERATE_FREEBET_UNMATCHED` | SINGLE | MATCHED_BETTING | STANDARD | calificacion | MAIN, HEDGE1, HEDGE2 | create+update |
| `SINGLE_MATCHED_BETTING_STANDARD_NO_PROMO` | SINGLE | MATCHED_BETTING | STANDARD | sin promocion | MAIN, HEDGE1 | create |
| `SINGLE_MATCHED_BETTING_STANDARD_USE_FREEBET` | SINGLE | MATCHED_BETTING | STANDARD | uso reward | MAIN, HEDGE1 | create |
| `SINGLE_MATCHED_BETTING_STANDARD_GENERATE_FREEBET` | SINGLE | MATCHED_BETTING | STANDARD | calificacion | MAIN, HEDGE1 | create |
| `SINGLE_MATCHED_BETTING_STANDARD_PREPAYMENT` | SINGLE | MATCHED_BETTING | STANDARD | sin promocion | MAIN, HEDGE1, HEDGE2 | create+update |
| `SINGLE_MATCHED_BETTING_UNDERLAY_NO_PROMO` | SINGLE | MATCHED_BETTING | UNDERLAY | sin promocion | MAIN, HEDGE1 | create |
| `SINGLE_MATCHED_BETTING_UNDERLAY_USE_FREEBET` | SINGLE | MATCHED_BETTING | UNDERLAY | uso reward | MAIN, HEDGE1 | create |
| `SINGLE_MATCHED_BETTING_UNDERLAY_GENERATE_FREEBET` | SINGLE | MATCHED_BETTING | UNDERLAY | calificacion | MAIN, HEDGE1 | create |
| `SINGLE_MATCHED_BETTING_UNDERLAY_PREPAYMENT` | SINGLE | MATCHED_BETTING | UNDERLAY | sin promocion | MAIN, HEDGE1, HEDGE2 | create+update |
| `SINGLE_MATCHED_BETTING_OVERLAY_NO_PROMO` | SINGLE | MATCHED_BETTING | OVERLAY | sin promocion | MAIN, HEDGE1 | create |
| `SINGLE_MATCHED_BETTING_OVERLAY_USE_FREEBET` | SINGLE | MATCHED_BETTING | OVERLAY | uso reward | MAIN, HEDGE1 | create |
| `SINGLE_MATCHED_BETTING_OVERLAY_GENERATE_FREEBET` | SINGLE | MATCHED_BETTING | OVERLAY | calificacion | MAIN, HEDGE1 | create |
| `SINGLE_MATCHED_BETTING_OVERLAY_PREPAYMENT` | SINGLE | MATCHED_BETTING | OVERLAY | sin promocion | MAIN, HEDGE1, HEDGE2 | create+update |
| `SINGLE_DUTCHING_2_OPTIONS_STANDARD_NO_PROMO` | SINGLE | DUTCHING | STANDARD | sin promocion | MAIN, HEDGE1 | create |
| `SINGLE_DUTCHING_2_OPTIONS_STANDARD_USE_FREEBET` | SINGLE | DUTCHING | STANDARD | uso reward | MAIN, HEDGE1 | create |
| `SINGLE_DUTCHING_2_OPTIONS_STANDARD_GENERATE_FREEBET` | SINGLE | DUTCHING | STANDARD | calificacion | MAIN, HEDGE1 | create |
| `SINGLE_DUTCHING_2_OPTIONS_STANDARD_PREPAYMENT` | SINGLE | DUTCHING | STANDARD | sin promocion | MAIN, HEDGE1, HEDGE2 | create+update |
| `SINGLE_DUTCHING_2_OPTIONS_UNDERLAY_NO_PROMO` | SINGLE | DUTCHING | UNDERLAY | sin promocion | MAIN, HEDGE1 | create |
| `SINGLE_DUTCHING_2_OPTIONS_UNDERLAY_USE_FREEBET` | SINGLE | DUTCHING | UNDERLAY | uso reward | MAIN, HEDGE1 | create |
| `SINGLE_DUTCHING_2_OPTIONS_UNDERLAY_PREPAYMENT` | SINGLE | DUTCHING | UNDERLAY | sin promocion | MAIN, HEDGE1, HEDGE2 | create+update |
| `SINGLE_DUTCHING_2_OPTIONS_OVERLAY_NO_PROMO` | SINGLE | DUTCHING | OVERLAY | sin promocion | MAIN, HEDGE1 | create |
| `SINGLE_DUTCHING_2_OPTIONS_OVERLAY_USE_FREEBET` | SINGLE | DUTCHING | OVERLAY | uso reward | MAIN, HEDGE1 | create |
| `SINGLE_DUTCHING_2_OPTIONS_OVERLAY_PREPAYMENT` | SINGLE | DUTCHING | OVERLAY | sin promocion | MAIN, HEDGE1, HEDGE2 | create+update |
| `SINGLE_DUTCHING_3_OPTIONS_STANDARD_NO_PROMO` | SINGLE | DUTCHING | STANDARD | sin promocion | MAIN, HEDGE1, HEDGE2 | create |
| `SINGLE_DUTCHING_3_OPTIONS_STANDARD_USE_FREEBET` | SINGLE | DUTCHING | STANDARD | uso reward | MAIN, HEDGE1, HEDGE2 | create |
| `SINGLE_DUTCHING_3_OPTIONS_STANDARD_GENERATE_FREEBET` | SINGLE | DUTCHING | STANDARD | calificacion | MAIN, HEDGE1, HEDGE2 | create |
| `SINGLE_DUTCHING_3_OPTIONS_UNDERLAY_NO_PROMO` | SINGLE | DUTCHING | UNDERLAY | sin promocion | MAIN, HEDGE1, HEDGE2 | create |
| `COMBINED_2_DUTCHING_STANDARD_NO_PROMO` | COMBINED_2 | DUTCHING | STANDARD | sin promocion | MAIN, HEDGE1, HEDGE2 | create |
| `COMBINED_2_DUTCHING_STANDARD_USE_FREEBET` | COMBINED_2 | DUTCHING | STANDARD | uso reward | MAIN, HEDGE1, HEDGE2 | create |
| `COMBINED_2_DUTCHING_STANDARD_GENERATE_FREEBET` | COMBINED_2 | DUTCHING | STANDARD | calificacion | MAIN, HEDGE1, HEDGE2 | create |
| `COMBINED_2_MATCHED_BETTING_STANDARD_NO_PROMO` | COMBINED_2 | MATCHED_BETTING | STANDARD | sin promocion | MAIN, HEDGE1, HEDGE2 | create |
| `COMBINED_2_MATCHED_BETTING_STANDARD_USE_FREEBET` | COMBINED_2 | MATCHED_BETTING | STANDARD | uso reward | MAIN, HEDGE1, HEDGE2 | create |
| `COMBINED_2_MATCHED_BETTING_STANDARD_GENERATE_FREEBET` | COMBINED_2 | MATCHED_BETTING | STANDARD | calificacion | MAIN, HEDGE1, HEDGE2 | create |
| `COMBINED_3_MATCHED_BETTING_STANDARD_NO_PROMO` | COMBINED_3 | MATCHED_BETTING | STANDARD | sin promocion | MAIN, HEDGE1, HEDGE2, HEDGE3 | create |
| `COMBINED_3_MATCHED_BETTING_STANDARD_USE_FREEBET` | COMBINED_3 | MATCHED_BETTING | STANDARD | uso reward | MAIN, HEDGE1, HEDGE2, HEDGE3 | create |
| `COMBINED_3_MATCHED_BETTING_STANDARD_GENERATE_FREEBET` | COMBINED_3 | MATCHED_BETTING | STANDARD | calificacion | MAIN, HEDGE1, HEDGE2, HEDGE3 | create |
| `COMBINED_3_DUTCHING_STANDARD_NO_PROMO` | COMBINED_3 | DUTCHING | STANDARD | sin promocion | MAIN, HEDGE1, HEDGE2, HEDGE3 | create |
| `COMBINED_3_DUTCHING_STANDARD_USE_FREEBET` | COMBINED_3 | DUTCHING | STANDARD | uso reward | MAIN, HEDGE1, HEDGE2, HEDGE3 | create |
| `COMBINED_3_DUTCHING_STANDARD_GENERATE_FREEBET` | COMBINED_3 | DUTCHING | STANDARD | calificacion | MAIN, HEDGE1, HEDGE2, HEDGE3 | create |

## Runtime QA

Chrome DevTools MCP runtime QA for representative scenario families is already
recorded in `docs/backlog.md` and the implementation plan:

- representative `GENERATE_FREEBET` and `USE_FREEBET` single matched-betting
  flows
- representative combined-three no-promo create/edit persistence
- representative single dutching three-options no-promo persistence
- representative combined-two matched-betting no-promo persistence
- cashback and losses-cashback contextual runtime flows

This pass did not add a new DevTools MCP sweep for all 41 scenarios. Chrome
DevTools MCP smoke QA passed on the already-running `pnpm run dev` stack for
`/bets/new`: the page returned `200`, `bookmakerAccount.list` returned `200`,
`bet.getAvailablePromotionContexts` returned `200`, and the post-reload console
was clean. Full scenario-by-scenario UI runtime execution remains deferred
unless a concrete UI regression appears, because backend persistence now covers
the complete catalog and previous runtime passes cover the high-risk families.

## Resolved Contract

- `UNMATCHED` keeps `HEDGE1.stake` as the original lay stake for traceability.
  The economic calculation still uses the active/matched stake, stored as
  `adjustment.matchedStake` and snapshotted as `adjustment.activeStake`.
  `adjustment.originalStake`, `originalProfit`, `originalRisk`, and
  `originalYield` preserve the pre-adjustment state without overwriting the
  persisted bet leg.
- `PREPAYMENT` keeps the original `MAIN` leg as the source of the early payout
  event and stores its pre-adjustment stake/profit/risk/yield snapshot in
  `MAIN.adjustment`. The extra `HEDGE2` leg remains the real additional back bet
  entered after the bookmaker prepayment.
- The next scenario work should start from the remaining functional gaps in
  `docs/bet-registration-implementation-plan.md`, not from UI consolidation.
