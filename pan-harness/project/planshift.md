# PlanShift demo

## Goal

Help people coordinating in person see and acknowledge a changed meetup plan while they are on their way. The owner approved this concept and the test boundaries in the initialization chat. See D3 and F3 for the decision and its source.

## Demo criteria

1. An organizer submits a fictional location and time through the bot in the dedicated Telegram test group. Observe the latest plan on one screen while PlanShift is open in the official Even Hub simulator or on G2.
2. From that screen, tap **Seen** once. Observe the Telegram group confirmation count increase once. Repeat the same action and check that the count stays unchanged.
3. Send a second fictional update. Observe that it has its own confirmation count and a tap for the earlier version does not count toward the new one.

Use explicit commands addressed to a privacy-enabled bot. Keep the bot credential and the separate Telegram Serverless CLI credential outside the G2 client and Git. Use the dedicated group and fictional plan details for recordings and external tests.

## Telegram Serverless

Use BotFather's Telegram Serverless runtime for incoming bot updates. Telegram documents that its Serverless Mini App endpoints require verified Telegram Mini App init data and that handlers can make outbound HTTP calls. The Even Hub WebView needs its own authenticated HTTPS API for reading plan state and sending an acknowledgment.

The first implementation uses a single-process Node relay served through an HTTPS proxy or tunnel. The Telegram Serverless handler publishes each plan version to it over authenticated HTTPS. Even Hub reads the plan and confirms the version with a scoped session. The relay can use the ordinary Telegram Bot API credential from server-side storage to update the test group's status. Prove that this credential can update the group while the incoming bot webhook remains managed by Telegram Serverless. On 2026-11-26, Telegram Serverless delivered a fresh dedicated-group command through the authenticated ngrok ingress. The official simulator displayed the plan and its Seen tap updated the Telegram status. The temporary ingress only routes the publisher endpoint. The simulator viewer connects over loopback.

Source: [Telegram Serverless](https://core.telegram.org/bots/serverless#endpoints), [Telegram Bot API](https://core.telegram.org/bots/api), and [Even Hub documentation](https://hub.evenrealities.com/docs/getting-started/overview).

## Submission

Use the Messaging & News track. Deliver a public repository with setup instructions, a short project description, and a video up to three minutes captured on G2 or in the official simulator. Check the deadline in the project plan. An Even Hub package is optional.

Source: [DoraHacks submission and rules](https://dorahacks.io/hackathon/even-realities/detail#submission-and-rules).
