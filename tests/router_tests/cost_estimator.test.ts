import assert from "node:assert/strict";
import { test } from "node:test";

import {
  estimateSwitchCost,
  type ModelPricing
} from "../../src/router/cost_estimator.ts";

const frontier: ModelPricing = {
  input: 10,
  output: 30,
  cacheRead: 0.5,
  cacheWrite: 12.5
};

const cheaper: ModelPricing = {
  input: 2,
  output: 6,
  cacheRead: 0.1,
  cacheWrite: 2.5
};

test("T008: Warm-cache switching can be expensive", () => {
  const result = estimateSwitchCost({
    prefixTokens: 60000,
    expectedOutputTokens: 0,
    cacheWarm: true,
    currentModel: frontier,
    candidateModel: cheaper
  });

  assert.equal(result.stayCostUsd, 0.03);
  assert.equal(result.switchCostUsd, 0.15);

  assert.equal(
    result.switchEconomicallyBeneficial,
    false
  );
});

test("T009: Switching to a cheaper model can save money", () => {
  const result = estimateSwitchCost({
    prefixTokens: 1000,
    expectedOutputTokens: 1000,
    cacheWarm: false,
    currentModel: frontier,
    candidateModel: cheaper
  });

  assert.ok(
    result.switchCostUsd < result.stayCostUsd
  );
});
