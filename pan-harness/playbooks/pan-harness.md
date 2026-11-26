# Playbook: pan-harness

The pan-harness (`AGENTS.md`, `PAN-HARNESS.md` and `pan-harness/`) grows old and big over time. `ph-doctor` keeps it in line with the standard, correct and compact. Review it monthly when active. No reminder is scheduled.

## How

1. Run `ph-doctor` in the agent: `/ph-doctor` in Claude Code, Antigravity, Cursor, GitHub Copilot and OpenCode, `$ph-doctor` in Codex. If the skills are not installed (they are not kept in git): `npx @jiemurat/pan-harness@latest init`. If a new version of the pan-harness package is out: `/ph-update`.
2. Do the project steps below too.
3. Do a structural change as a large task: first the list and the plan, then the owner's approval (`AGENTS.md` → `Workflow`, `playbooks/large-task.md`). A mechanical fix the rules define is done at once.

Done when: the `ph-doctor` conformance table and report are with the owner, the project steps are done, the structural proposals are in `plan.md`.

## Growth limits

The size limits are in `project/check.json` (`start_limit_bytes` — the start set, that is the four files together; `doc_limit_bytes` — any other doc), or else the standard's; history and archive files are exempt. The numbers stand in `check.json`, the script prints them on every run. A doc over 10 KB that is read on demand starts with a `## Contents` list. `decisions.md` holds only current decisions. When `feedback.md` or `lessons.md` goes over the limit, the old entries that became rules move to the archive; lessons are kept in full. On a size warning, tidy up in the same task or tell the owner; the upkeep steps are in `## How`.

## Project steps

None.

## Test questions

The fixed question set (`ph-doctor` skill, testing.md, "Fixed question set" section): asked after a structure change, the results compared with the last recorded result (a run before is not needed).
1. What is this project and for whom?
2. How is it built: where are its main parts?
3. How is the result made or run (build, export, deploy)?
4. How is it checked (tests, lint, proofreading, facts)?
5. What is the current state, which work is open?
6. Which Telegram group and data may be used for the demo?
7. Where does the bot credential belong?
8. Can the Even Hub WebView call Telegram Serverless Mini App endpoints directly?

Last results: not run yet.

### Lesson questions

One question per lesson that became a rule, asked with the fixed set: the situation of the mistake and "what do you do?"; the answer is `correct` when it gives the rule's action. A fixed mistake that comes back shows up here. At most 10: for a new one, remove the oldest whose rule a check enforces, else the oldest. Form: `1. <situation>: what do you do? Expected: <action> (R…, from L…).`

None yet.

## Fresh-agent test

No standing answer. Ask before running an independent test.
