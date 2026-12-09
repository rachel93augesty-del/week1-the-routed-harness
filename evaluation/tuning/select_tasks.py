import csv
from pathlib import Path
from datasets import load_dataset

OUTPUT = Path("evaluation/tuning")
OUTPUT.mkdir(parents=True, exist_ok=True)

CANDIDATES = [
    "spulec__freezegun-582",
    "copier-org__copier-2646",
    "tobymao__sqlglot-4696",
    "pypa__twine-1309",
    "psf__black-4676",
    "omni-us__jsonargparse-707",
    "koxudaxi__datamodel-code-generator-3071",
    "sdv-dev__SDMetrics-723",
    "VRSEN__agency-swarm-468",
    "facelessuser__pymdown-extensions-2576",
    "Colin-b__httpx_auth-105",
    "collective__icalendar-880",
    "dpkp__kafka-python-2548",
    "statsmodels__statsmodels-9468",
    "vprusso__toqito-1538",
    "marshmallow-code__marshmallow-sqlalchemy-645",
    "jsonpickle__jsonpickle-587",
    "gitpython-developers__GitPython-2075",
    "getsentry__sentry-python-4231",
    "tox-dev__tox-3846",
]

# The assignment reserves the newest window for held-out evaluation.
# Confirm this cutoff against the official TenX draw instructions.
HELDOUT_CUTOFF = "2026-05-15"

print("Loading official SWE-rebench metadata...")

dataset = load_dataset(
    "nebius/SWE-rebench-leaderboard",
    split="test",
)

records = []

for candidate in CANDIDATES:
    matches = [
        row for row in dataset
        if row["instance_id"] == candidate
    ]

    if not matches:
        print(f"Not found: {candidate}")
        continue

    row = matches[0]

    created_at = row["created_at"]
    created_date = created_at[:10]
    window = created_date[:7].replace("-", "_")

    eligible = created_date < HELDOUT_CUTOFF

    records.append({
        "task_id": candidate,
        "repository": row["repo"],
        "created_at": created_at,
        "window": window,
        "eligible": eligible,
    })

    print(
        candidate,
        window,
        "ELIGIBLE" if eligible else "EXCLUDED"
    )

csv_path = OUTPUT / "candidate_tasks.csv"

with open(csv_path, "w", newline="") as file:
    writer = csv.DictWriter(
        file,
        fieldnames=[
            "task_id",
            "repository",
            "created_at",
            "window",
            "eligible",
        ],
    )
    writer.writeheader()
    writer.writerows(records)

md_path = OUTPUT / "TUNING_TASKS.md"

with open(md_path, "w") as file:
    file.write("# SWE-rebench Tuning Tasks\n\n")
    file.write(
        "Candidates selected from older benchmark windows.\n\n"
    )
    file.write(
        "| Task ID | Repository | Window | Eligible |\n"
    )
    file.write("|---|---|---|---|\n")

    for record in records:
        file.write(
            f"| {record['task_id']} | "
            f"{record['repository']} | "
            f"{record['window']} | "
            f"{record['eligible']} |\n"
        )

print("\nReports generated successfully.")
print(csv_path)
print(md_path)