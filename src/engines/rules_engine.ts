export type ModelTier = "low" | "high";

export interface SessionSignals {
  failedCommands: number;
  failedTests: number;
  noProgressTurns: number;
  successfulTurns: number;
  sensitiveWork: boolean;
}

export interface EngineRecommendation {
  tier: ModelTier;
  effort: "low" | "medium" | "high";
  confidence: number;
  reason: string;
}

export function recommendModel(
  signals: SessionSignals
): EngineRecommendation {

  // Sensitive work requires stronger capability.
  if (signals.sensitiveWork) {
    return {
      tier: "high",
      effort: "high",
      confidence: 1.0,
      reason: "Sensitive code requires stronger model capability."
    };
  }

  // Escalate when tests fail.
  if (signals.failedTests >= 1) {
    return {
      tier: "high",
      effort: "high",
      confidence: 0.9,
      reason: "Failing tests indicate increased task difficulty."
    };
  }

  // Escalate after repeated command failures.
  if (signals.failedCommands >= 2) {
    return {
      tier: "high",
      effort: "medium",
      confidence: 0.85,
      reason: "Repeated command failures suggest the task needs more reasoning."
    };
  }

  // Escalate when progress stalls.
  if (signals.noProgressTurns >= 3) {
    return {
      tier: "high",
      effort: "high",
      confidence: 0.8,
      reason: "Several turns without progress indicate difficulty."
    };
  }

  // Step down after sustained success.
  if (signals.successfulTurns >= 3) {
    return {
      tier: "low",
      effort: "low",
      confidence: 0.85,
      reason: "Recent successful turns suggest lower reasoning effort is sufficient."
    };
  }

  // Default to the lower-cost model.
  return {
    tier: "low",
    effort: "medium",
    confidence: 0.7,
    reason: "No escalation signals detected."
  };
}