# System map

The project's structure and what is where. Link to what the code, the folder structure and the README already say. The `Limits` column holds a price, a quota or a term.

## Overview

The first implementation runs locally. See `project/planshift.md` for the planned G2 and Telegram components and their integration status.

## Components

| Component | Purpose | Location | Details |
|---|---|---|---|
| PlanShift app and demo | Live Telegram and official simulator verified | `app/` | `project/planshift.md` |

## External services

| Service | Purpose | Limits | Secret name |
|---|---|---|---|
| Telegram Serverless | Deployed bot runtime for the dedicated test group | Mini App endpoints require Telegram context. See `project/planshift.md`. | `TGCLOUD_TOKEN` |
| Even Hub | G2 WebView and simulator | Active-app display | None |

## Secrets

Names only; values are never written. Store deployment credentials in the server-side secret store or local Telegram CLI credential store. The app WebView receives only scoped app data and its own scoped access credentials.

## Repo map

The main folders and entry points, one line each.

| Path | Contents |
|---|---|
| `AGENTS.md`, `PAN-HARNESS.md`, `pan-harness/` | The entry for agents and the project's knowledge (pan-harness) |
| `app/` | App and submission artifacts |
| `pan-harness/` | Agent rules and project knowledge |
