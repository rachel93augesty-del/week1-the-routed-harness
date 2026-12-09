export interface ModelPricing {
  input: number;
  output: number;
  cacheRead: number;
  cacheWrite: number;
}

export interface CostEstimateInput {
  prefixTokens: number;
  expectedOutputTokens: number;
  cacheWarm: boolean;
  currentModel: ModelPricing;
  candidateModel: ModelPricing;
}

export interface CostComparison {
  stayCostUsd: number;
  switchCostUsd: number;
  estimatedSavingsUsd: number;
  switchEconomicallyBeneficial: boolean;
}

const MILLION = 1_000_000;

export function estimateSwitchCost(
  input: CostEstimateInput
): CostComparison {
  const {
    prefixTokens,
    expectedOutputTokens,
    cacheWarm,
    currentModel,
    candidateModel
  } = input;

  // Staying can reuse the warm cache.
  const stayInputRate = cacheWarm
    ? currentModel.cacheRead
    : currentModel.cacheWrite;

  // Switching requires a new cache prefix.
  const switchInputRate = candidateModel.cacheWrite;

  const stayCostUsd =
    (prefixTokens * stayInputRate +
      expectedOutputTokens * currentModel.output) /
    MILLION;

  const switchCostUsd =
    (prefixTokens * switchInputRate +
      expectedOutputTokens * candidateModel.output) /
    MILLION;

  const estimatedSavingsUsd = stayCostUsd - switchCostUsd;

  return {
    stayCostUsd,
    switchCostUsd,
    estimatedSavingsUsd,
    switchEconomicallyBeneficial: estimatedSavingsUsd > 0
  };
}