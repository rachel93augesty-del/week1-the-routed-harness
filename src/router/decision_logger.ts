import { appendFileSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";

export interface DecisionRecord {
  timestamp: string;
  taskId: string;
  engine: string;

  engineInput: Record<string, unknown>;

  recommendation: {
    tier: string;
    model: string;
    effort: string;
    confidence: number;
    reason: string;
  };

  policyDecision: {
    allowed: boolean;
    rule: string;
    selectedModel: string | null;
  };

  costEstimate: {
    stayCostUsd: number;
    switchCostUsd: number;
    estimatedSavingsUsd: number;
    cacheWarm: boolean;
  };

  actualUsage: {
    inputTokens: number;
    cachedTokens: number;
    outputTokens: number;
    costUsd: number | null;
  } | null;

  outcome: string | null;
}

export function logDecision(
  record: DecisionRecord,
  filePath = "evaluation/traces/decisions.jsonl"
): void {
  mkdirSync(dirname(filePath), { recursive: true });

  appendFileSync(
    filePath,
    JSON.stringify(record) + "\n",
    "utf8"
  );
}