# PlanShift

A meetup moves while people are on their way. The organizer posts the new location in Telegram, and the message gets buried. PlanShift puts the latest location and time on Even G2. One tap tells the organizer you saw the update.

**Heads Up: Even Realities Hackathon 2026 · Messaging & News**

[30-second demo video](app/submission/PlanShift-demo-1080p.mp4) · [Project description](app/submission/project-description.md) · [Hackathon brief](https://dorahacks.io/hackathon/even-realities/detail#submission-and-rules)

## What the demo shows

1. An organizer sends a meetup change in a dedicated Telegram group.
2. The plan appears in the official Even Hub Simulator.
3. The wearer taps **Seen** and the bot edits the Telegram status from **0 confirmed** to **1 confirmed**.

We verified this loop using a real Telegram test group. Each new plan starts at zero, and a repeated tap leaves the confirmation count unchanged. The prototype supports one organizer, one group, and one viewer. PlanShift displays updates while it is open.

## Run the simulator without Telegram credentials

With Node.js 22.13 or newer, run these from the repository root:

```sh
cd app
npm ci
npm run build
npm run fixture
```

If port 5173 is already in use, run `curl -fsS http://127.0.0.1:5173/api/config`. If it reports `"fixture":true`, reuse the existing PlanShift fixture. Otherwise, start it with `PORT=5175 npm run fixture`, use port 5175 in the simulator URL, and pass `PORT=5175` before the fixture update command.

In another terminal, launch the official Even Hub desktop simulator:

```sh
cd app
npx evenhub-simulator http://127.0.0.1:5173
```

In a third terminal, send a fictional update through the relay:

```sh
cd app
node fixture-update.mjs 201 "Entrance B" 18:40
```

Tap once in the simulator. The display should say **Seen · local fixture confirmed**. To check the simulated Telegram status, run `curl -fsS http://127.0.0.1:5173/api/fixture/status`. A second update with message ID `202` should start at zero confirmations. The fixture uses an in-process Telegram stub. Keep this mode on loopback.

The [Even Hub developer portal](https://evenhub.evenrealities.com/) manages private and beta builds for physical glasses. The [official testing guide](https://hub.evenrealities.com/docs/test) describes the desktop simulator and portal workflows.

## Connect a live Telegram test group

1. Create a fresh bot with [BotFather](https://t.me/BotFather). Enable Serverless and add the bot to a dedicated test group as a regular member with permission to send messages. Keep its group privacy mode enabled. Get the ordinary Bot API token and the separate Serverless CLI access token.
2. Inside `app/`, copy `.env.example` to `.env`. Set the bot username, Bot API token, negative Bot API group ID and organizer's numeric Telegram user ID. Generate two separate values with `openssl rand -hex 32` for `RELAY_SECRET` and `VIEWER_SECRET`. Telegram Desktop can show peer IDs in profiles. Bot API group IDs use a minus sign for basic groups and start with `-100` for supergroups.
3. Run `npm run build` and `npm start` inside `app/`. This starts the live relay on loopback. Put it behind an HTTPS reverse proxy or tunnel. For a short test, use `cloudflared tunnel --url http://127.0.0.1:5173` or `ngrok http http://127.0.0.1:5173 --inspect=false`, using the port printed by the relay. Limit any public ingress to the authenticated Telegram publisher if the simulator will connect locally. Enter the public HTTPS origin in `.env` as `RELAY_URL`.
4. Run `npm run bot:configure`. This generates an ignored config module for deployment to the bot runtime. Run `npx tgcloud login` and enter the Serverless CLI token directly into its prompt. Run `npx tgcloud push`, then `npx tgcloud webhook`. If the webhook is out of sync, run `npx tgcloud webhook sync`.
5. Open the relay in the official simulator, for example `npx evenhub-simulator http://127.0.0.1:5173` from `app/`. Use the port printed by the relay. Enter `VIEWER_SECRET` into PlanShift's **Viewer code** field. From the organizer account in the test group, send `/move@YourBotUsername Entrance B | 18:40`. When the plan appears, tap once. The bot should edit its status message from **0 confirmed** to **1 confirmed**. Send a second plan to check that the count starts again at zero.

The first demo supports one organizer, one test group, one viewer and one relay process. The relay keeps its state under `app/.planshift/`. An ephemeral tunnel URL changes when restarted. Regenerate the bot config and redeploy if the URL changes. The bot token and CLI token stay out of the client bundle and Git.

## How it works

The Telegram Serverless handler accepts commands from the configured organizer and group. It publishes the plan to the Node relay over HTTPS. The Even Hub app reads the relay and sends the displayed plan version when the wearer taps **Seen**. The relay then edits the bot's group message through the Telegram Bot API.

- [Even Hub app](app/src/main.js)
- [Telegram Serverless handler](app/tgcloud/handlers/message.js)
- [Relay and Telegram status updates](app/relay.mjs)

## Checks

Run `npm --prefix app test` from the repository root. The test suite uses local HTTP sockets and simulated Bot API responses. The official simulator test is separate.
