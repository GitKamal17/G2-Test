# PlanShift

**Tagline:** See the new meetup plan. Confirm it with one tap.

**Track:** Messaging & News

A last-minute change can disappear in a busy Telegram group. People already on their way miss the new location, and the organizer has to ask who saw it. PlanShift is for event crews and other groups meeting in person.

An organizer sends a location and time to the PlanShift bot. The new plan appears on Even G2 while PlanShift is open. The wearer taps **Seen**, and the bot updates the original status in Telegram so the organizer can see the confirmation. Each new plan starts with a fresh count.

We verified the full loop in a real Telegram test group using BotFather Serverless, an authenticated HTTPS relay, and the official Even Hub Simulator. The prototype supports one organizer, one group, and one viewer.
