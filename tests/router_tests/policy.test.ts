import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";

import {
  recommendModel,
  type SessionSignals
} from "../../src/engines/rules_engine.ts";

import {
  evaluatePolicy,
  type RoutingPolicy
} from "../../src/router/policy.ts";

const policy = JSON.parse(
  readFileSync("config/routing-policy.json", "utf8")
) as RoutingPolicy;

function makeSignals(
  overrides: Partial<SessionSignals> = {}
): SessionSignals {
  return {
    failedCommands: 0,
    failedTests: 0,
    noProgressTurns: 0,
    successfulTurns: 0,
    sensitiveWork: false,
    ...overrides
  };
}

test("T005: Normal task allows Gemini", () => {
  const signals = makeSignals();

  const recommendation = recommendModel(signals);

  const decision = evaluatePolicy(
    recommendation,
    signals,
    policy
  );

  assert.equal(decision.allowed, true);
  assert.equal(decision.provider, "google");
  assert.equal(decision.modelId, "gemini-3.5-flash-lite");
});

test("T006: Sensitive work cannot use Gemini", () => {
  const signals = makeSignals({
    sensitiveWork: true
  });

  const recommendation = recommendModel(signals);

  const decision = evaluatePolicy(
    recommendation,
    signals,
    policy
  );

  assert.equal(recommendation.tier, "high");
  assert.equal(decision.allowed, false);
  assert.equal(decision.modelId, null);
});

test("T007: Failed tests trigger escalation", () => {
  const signals = makeSignals({
    failedTests: 2
  });

  const recommendation = recommendModel(signals);

  const decision = evaluatePolicy(
    recommendation,
    signals,
    policy
  );

  assert.equal(recommendation.tier, "high");
  assert.equal(decision.allowed, false);
});