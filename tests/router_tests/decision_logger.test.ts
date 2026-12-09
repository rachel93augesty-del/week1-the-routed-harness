import assert from "node:assert/strict";
import { test } from "node:test";
import {
  mkdtempSync,
  readFileSync,
  rmSync
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import {
  logDecision,
  type DecisionRecord
} from "../../src/router/decision_logger.ts";

test("T010: Decision logger writes valid JSONL", () => {
  const directory = mkdtempSync(
    join(tmpdir(), "trp2-router-")
  );

  try {
    const filePath = join(directory, "decisions.jsonl");

    const record: DecisionRecord = {
      timestamp: new Date().toISOString(),
      taskId: "test-task",
      engine: "rules",
      engineInput: {
        failedTests: 1
      },
      recommendation: {
        tier: "high",
        model: "claude-sonnet-4-6",
        effort: "high",
        confidence: 0.9,
        reason: "Failing tests detected"
      },
      policyDecision: {
        allowed: false,
        rule: "high_tier_unavailable",
        selectedModel: null
      },
      costEstimate: {
        stayCostUsd: 0.03,
        switchCostUsd: 0.15,
        estimatedSavingsUsd: -0.12,
        cacheWarm: true
      },
      actualUsage: null,
      outcome: null
    };

    logDecision(record, filePath);

    const lines = readFileSync(filePath, "utf8")
      .trim()
      .split("\n");

    assert.equal(lines.length, 1);

    const saved = JSON.parse(lines[0]);

    assert.equal(saved.taskId, "test-task");
    assert.equal(saved.engine, "rules");
    assert.equal(saved.policyDecision.allowed, false);
  } finally {
    rmSync(directory, {
      recursive: true,
      force: true
    });
  }
});