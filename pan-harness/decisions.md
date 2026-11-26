# Decisions

This file holds the current decisions about the system and the harness: what was chosen, why, which options were rejected and where the decision is carried out. The owner's instructions on the way of working are in `feedback.md`.
- **Format.** Each decision is one paragraph: `- **D<n>** (YYYY-MM-DD) [tag] Decision. Why: … Rejected: … Where: …`. `Decision` says what was chosen; the value and the details stand in the file or setting of `Where:` (single source). Check that place before relying on the decision.
- **Numbers** are unique and grow. Other files refer to a decision by this number.
- **A changed decision gets a new D.** The old one moves to `archive/decisions.md` with the mark `Archived (YYYY-MM-DD): superseded by D<n>.`; the text of a current D stays as it is. A one-off decision that is done is archived with `Archived (YYYY-MM-DD): done (one-off).`
- **A provisional decision** (an option taken by the recommendation on a question the owner did not answer) ends with the mark `(provisional: owner to confirm)`.
- **Search:** `grep -n '\[docs\]' pan-harness/decisions.md` returns a whole decision on one line.

---

- **D1** (2026-11-26) [harness] Use Panoramic Harness 3.21.12. Record the current stage as local setup with app code and deployment pending. Apply credential rules before the Telegram setup. Why: carry the approved project goal and boundaries across sessions. Rejected: keeping the decisions only in chat. Where: `PAN-HARNESS.md`.

- **D2** (2026-11-26) [workflow] Use English, Asia/Tashkent dates, local commits after checks and monthly harness review. Why: project setup uses the standard workflow and the owner chose English. Rejected: session-only state. Where: `AGENTS.md`, `runbook.md` and `playbooks/pan-harness.md`.
- **D3** (2026-11-26) [app] Build PlanShift under `app/` with a BotFather Telegram Serverless bot, a dedicated test group, fictional updates and server-side secrets. Why: the owner approved the meetup-change flow and these boundaries. Rejected: a general Telegram inbox. Where: `project/planshift.md`.
