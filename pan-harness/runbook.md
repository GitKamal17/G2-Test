# Runbook

Frequently used commands and the rules for writing the harness. For a command the project's README or Makefile already has, give a link.

## 1. Environment and access

Local Markdown and JSON, Git and Node.js. Use Asia/Tashkent for project dates.

## 2. Status checks

None.

## 3. Scripts

| Script | Runs on | Purpose |
|---|---|---|
| `pan-harness/scripts/pan-harness-check.mjs` | local | Pan-harness check: structure, IDs, fields, paths, sizes and terms |
| `pan-harness/scripts/secret-check.mjs` | local | Search for lines that look like secrets; no value is printed |

## 4. Writing the harness

Write the harness text (`AGENTS.md`, `PAN-HARNESS.md`, `CLAUDE.md`, `pan-harness/`) with all the rules of this section; a `Quote:` in `feedback.md` keeps the owner's words. Write any other text an agent reads (the context files of other agents: `CLAUDE.local.md`, `GEMINI.md`, `.github/copilot-instructions.md`, `.cursor/rules/`, `CONTEXT.md`, `AGENTS.md` in subfolders; skill, command and subagent files; the prompts in the product; the files of other systems' agents) with the rules `Command form`, `Context pointer`, `Progressive disclosure and co-location`, `Completion criterion`, `Positive form`, `Leading word`, `Single source`, `Source` and `No-op`; its language and the text people read: `Language of other texts` below. The detailed method and examples are in the `ph-writing-for-agents` skill (when installed); the project's rules win over it. A strong and a small model must read the text the same way and follow it with the same process every time. Apply the rules to new and changed text, and fit old text to them when you touch it.

- **Language:** English, the harness is always in English. Code comments in English.
- **Terms:** one term per concept, with no gloss in brackets (for example: structure, copy, move, migration, state, status, check, verification, test, limit, boundary, estimate, assumption, project, artifact, project-folder, artifact-folder).
- Field names, headings and table columns stay as the pan-harness standard has them. Commands, paths, IDs and settings keys go in backticks.
- **Command form:** the doer and the condition are clear, one idea per item: "update `state.md`".
- **Context pointer:** a map line and a link say first what is there (keywords at the start), then when it is read; one trigger per situation.
- **Progressive disclosure and co-location:** what every task needs is in `AGENTS.md`, what one domain needs is in that domain's playbook. A concept's rule, reason and exception stand in one place, a file's entry format at the top of that file.
- **Completion criterion:** each step and ⏳ item ends with a full condition one can check: "the `Where:` field of each D is checked".
- **Positive form:** a rule and a `Rule:` say what to do. A ban only for a hard rule (`AGENTS.md` → `Boundaries` → `Never`), with what to do next to it.
- **Leading word:** each concept is written with one term everywhere.
- **Single source:** each fact is kept in one place (`PAN-HARNESS.md` → `Map`): the current state in `state.md`, future work and dates in `plan.md`, the structure in `system-map.md`. Link to what is in the repo.
- **Source:** each fact is written with its source: the owner's message, the repo or the result of a command that ran. Ask the owner before writing a reason, criterion, role or date without a source; each result in `Checks:` has the command or evidence that gave it next to it.
- **No-op:** each sentence changes the agent's behaviour: delete a sentence that says what the model would do anyway.
- **Date and time:** dates as `YYYY-MM-DD`, time by Asia/Tashkent.
- **Commit message** (the commit rule in `AGENTS.md` → `Rules`): the first line says what changed in up to 72 characters, after an empty line a short list and the D and L IDs concerned. Language: that of the code comments. The signature of the agent's tool (for example, `Co-Authored-By`) is in the tool's own rule.
- In the documents the owner is called "the owner". "I" in a `feedback.md` entry is the agent that wrote the entry.
- **Plain words:** an entry says what it is about in plain words, in place of a tool's internal number (an item, a stage).
- **Language of other texts** (R19):
  - Write another text an agent reads in the language the owner asked for, else in the existing file's language; a new file in English. The harness language and terms stay in the harness files.
  - For a text people read (README, project documents, a letter, a guide, a report file), choose the language and the style separately, in this order: (1) the owner's instruction, given in the chat or written in the harness (for example, `Commit message` above); (2) the document's own language and style; (3) in a new document, those of the project's documents with the same purpose; (4) otherwise, the chat language and a style that fits the document type: tell the owner the choice in the plan or the final message, and change it if the owner names another. Add a source, file path or ID line to a text for people only when the owner asks.
- **Topic tags:** `[docs]` `[harness]` `[workflow]` `[config]` `[security]` `[upgrade]` `[app]` `[integration]`. Each journal entry has at least one tag in its heading. Add a new tag to this line when one is needed. An entry tagged only `[harness]` or `[upgrade]` changed no project state: the `state.md` date rule skips it.

## 5. Accepted warnings

None.
