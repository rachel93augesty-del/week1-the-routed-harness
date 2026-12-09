import type {
  EngineRecommendation,
  ModelTier,
  SessionSignals
} from "../engines/rules_engine.ts";

export interface ModelConfig {
  provider: string;
  modelId: string;
  enabled: boolean;
}

export interface RoutingPolicy {
  routingEnabled: boolean;
  models: Record<ModelTier, ModelConfig>;

  limits: {
    maxCostUsdPerTask: number;
    targetLatencyMs: number;
  };

  sensitivePaths: string[];
  minimumTierForSensitiveWork: ModelTier;

  switching: {
    avoidWarmCacheSwitch: boolean;
    minimumEstimatedSavingsUsd: number;
    minimumConfidence: number;
  };
}

export interface PolicyDecision {
  allowed: boolean;
  tier: ModelTier | null;
  provider: string | null;
  modelId: string | null;
  effort: "low" | "medium" | "high" | null;
  reason: string;
}

export function evaluatePolicy(
  recommendation: EngineRecommendation,
  signals: SessionSignals,
  policy: RoutingPolicy
): PolicyDecision {

  // Stop routing when disabled.
  if (!policy.routingEnabled) {
    return {
      allowed: false,
      tier: null,
      provider: null,
      modelId: null,
      effort: null,
      reason: "Routing is disabled."
    };
  }

  let tier = recommendation.tier;

  // Enforce the sensitive-work minimum.
  if (
    signals.sensitiveWork &&
    policy.minimumTierForSensitiveWork === "high"
  ) {
    tier = "high";
  }

  const selectedModel = policy.models[tier];

  // Never select an unavailable model.
  if (!selectedModel?.enabled) {
    return {
      allowed: false,
      tier: null,
      provider: null,
      modelId: null,
      effort: null,
      reason: `Required ${tier} tier is unavailable.`
    };
  }

  // Reject recommendations below the confidence threshold.
  if (
    recommendation.confidence <
    policy.switching.minimumConfidence
  ) {
    return {
      allowed: false,
      tier: null,
      provider: null,
      modelId: null,
      effort: null,
      reason: "Recommendation confidence is too low."
    };
  }

  return {
    allowed: true,
    tier,
    provider: selectedModel.provider,
    modelId: selectedModel.modelId,
    effort: recommendation.effort,
    reason: recommendation.reason
  };
}