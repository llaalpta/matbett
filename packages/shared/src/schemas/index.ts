/**
 * Schemas Index
 * Exporta todos los schemas y tipos inferidos
 */

// =============================================
// ENUMS
// =============================================

export * from "./bet-conditions.schema.js";
export * from "./bet.schema.js";
export * from "./bookmaker-account.schema.js";
export * from "./account-ledger.schema.js";
export * from "./deposit.schema.js";
export * from "./enums.js";
export * from "./pagination.schema.js";
export * from "./phase.schema.js";
export * from "./promotion.schema.js";
export * from "./qualify-condition.schema.js";
export * from "./qualify-tracking.schema.js";
export * from "./reward-related-tracking.schema.js";
export * from "./reward.schema.js";
export * from "./type-specific-fields.schema.js";
export * from "./usage-conditions.schema.js";
export * from "./usage-tracking.schema.js";
export * from "./utils.js";
export {
  scenarioIds,
  scenarioPromoActions,
  scenarioCatalog,
  getAvailableScenarioOptions,
  getCompatibleScenarios,
  getScenarioId,
  getScenarioDescriptor,
  isScenarioSupported,
  validateLegShapeByScenario,
} from "./bet-scenarios.js";
export type {
  ScenarioAvailability,
  ScenarioAvailabilityInput,
  ScenarioAvailabilityOperation,
  ScenarioDescriptor,
  ScenarioHedgeAdjustmentType,
  ScenarioLegRole,
  ScenarioLineMode,
  ScenarioMode,
  ScenarioPromoAction,
  ScenarioStrategyType,
} from "./bet-scenarios.js";

// Timeframe exports (explicit to avoid conflicts with enums like AnchorEvent)
export {
  AnchorRefTypeSchema,
  TimeframeAnchorRefSchema,
  BoundedAbsoluteTimeframeSchema,
  AbsoluteTimeframeSchema,
  RelativeTimeframeSchema,
  TimeframeSchema,
  BoundedTimeframeSchema,
  AnchorCatalogSchema,
  AnchorOccurrencesSchema,
  AnchorCatalogEventSchema,
  AnchorCatalogEntitySchema,
  AnchorCatalogByTypeSchema,
  AnchorOccurrenceSchema,
} from "./timeframe.schema.js";

export type {
  AnchorRefType,
  TimeframeAnchorRef,
  BoundedAbsoluteTimeframe,
  AbsoluteTimeframe,
  RelativeTimeframe,
  Timeframe,
  BoundedTimeframe,
  AnchorCatalog,
  AnchorOccurrences,
  AnchorCatalogEvent,
  AnchorCatalogEntity,
  AnchorCatalogByType,
  AnchorOccurrence,
} from "./timeframe.schema.js";
