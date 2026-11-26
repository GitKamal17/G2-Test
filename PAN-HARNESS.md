# PAN-HARNESS

Pan-harness (Panoramic Harness) is this project's harness: `AGENTS.md` (project, way of working, rules), this file (structure and upkeep) and `pan-harness/` (R14).

## Profile

Profile: live-system=no, code=yes, sensitive-data=secrets

The profile sets the parts of the standard the project needs; the reason: D1.

## Map

Each fact in one place, the other files link to it; all in `pan-harness/`:
- `state.md` — current state, `plan.md` — all open work and dates (both at session start); `handoff.md` — the active large task's state and next step (at session start, when `**Status:** active`).
- `planning/<task>.md` — a large task still in planning: its goal and criteria drafts, question rounds with the answers, research, next question (when the owner names that task).
- `playbooks/large-task.md` — planning and running a large task: questions, criteria, plan, `handoff.md`, budget, usage limit (before planning or resuming one).
- `playbooks/delegation.md` — when to hand work to a sub-agent, its model and effort, the brief and the check of its result (before starting a sub-agent).
- `playbooks/questions.md` — the form of a question to the owner (title, `a)`/`b)` options, one `➡️` recommendation with its reason, numbered blocks, a short question, bold in a long message) and the closing line of every message (before asking the owner a question or ending a message).
- `playbooks/end-of-task.md` — the end-of-task checklist and journal rules: history entry, `plan.md`, lessons, `.gitignore`, checks, commit, report (at the end of every task).
- `system-map.md` — components, outside services, secret names and repo map (on "where?" or "how is it built?").
- `runbook.md` — commands, scripts, rules for writing text an agent reads, topic tags, accepted warnings (when a command is needed, before writing such text).
- `playbooks/pan-harness.md` — upkeep with `ph-doctor`: the standard, growth limits, project steps, test questions (before upkeep, on a size warning, before a test).
- Journals: `decisions.md` (D…, "why is it so?"), `feedback.md` (F…, when the reason of a rule is needed), `lessons.md` (L…, before similar work), `history/` (past work by month: when past work is needed).
- `workers.md` — the main-agent and the worker-agents: name, status, task, branch, folder (with `ph-workers`, when a request names a worker-agent).
- `archive/` — superseded decisions, old journal parts (when a journal lacks it); `scripts/` — copies from the skill, run at the end of every task: `pan-harness-check.mjs` and `secret-check.mjs`.
- `project/` — the project's own files:
  - `project/planshift.md` — demo behavior, Telegram Serverless integration constraints and submission requirements. Read before planning or implementing PlanShift.

## Project checks

Run `node pan-harness/scripts/pan-harness-check.mjs` and `node pan-harness/scripts/secret-check.mjs` from the project root. Full check: `npm --prefix app run build` and `npm --prefix app test` (2026-11-26: build and 3 tests passed).

- **Fast check:** `npm --prefix app test` (2026-11-26: 3 passed; requires loopback sockets).
- **See the result:** Run the official simulator fixture flow in `README.md` (2026-11-26: two updates and two taps passed).
- **Logs:** Relay terminal and Even Hub simulator console.

Standard: pan-harness 3.21.12
Updated: 2026-11-26
