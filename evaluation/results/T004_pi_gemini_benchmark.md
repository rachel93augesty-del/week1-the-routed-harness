T004: SWE-rebench Pi + Gemini Benchmark
1. Test Information
Test ID: T004
Date: 2026-12-09
Benchmark: SWE-rebench
Task: spulec__freezegun-582
Agent: Pi 1.8.0
Model: gemini-3.5-flash-lite
Provider: Google
Framework: Harbor 0.28.0
2. Objective
Evaluate whether Pi using Gemini 3.5 Flash Lite can solve a real SWE-rebench coding task.

3. Test Procedure
Selected the SWE-rebench task.
Configured Harbor's Pi adapter.
Passed the Gemini API credential securely.
Executed one benchmark trial.
Reviewed Harbor's results.
4. Expected Result
Pi executes without errors.
The agent attempts the coding task.
Harbor evaluates the solution.
Token usage, cost and runtime are recorded.
5. Actual Result
Completed trials: 1
Execution exceptions: 0
Reward: 0.0
Total runtime: 3 minutes 18 seconds
Input tokens: 83,361
Cached tokens: 30,715
Output tokens: 5,023
Reported cost: $0.02927275
Preliminary cache hit rate: 36.8%
6. Evidence
evaluation/results/T004_pi_gemini_retry/result.json
Trial logs and verifier output in the same directory.
7. Status
COMPLETED: Benchmark execution succeeded. TASK FAILED: Reward 0.0.

8. Limitations
Only one task was evaluated.
This is not Configuration A's baseline.
The reason for the failed verification has not yet been investigated.
Cost is Harbor-reported and has not been reconciled with provider billing.
Cache hit rate assumes cached tokens are included in total input tokens.
9. Next Action
Inspect the verifier report.
Test mid-run model switching.
Begin routing policy and engine implementation.
Evaluate additional models and tasks.