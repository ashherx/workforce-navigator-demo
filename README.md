# Next Stop: workforce navigator demo

A working demo by Outstep for the Charlotte Works and CELC request for proposals, "AI-Enabled Workforce & Ecosystem Navigator".

This is not an official Charlotte Works or CELC product. Every provider, wage, skill and referral count is made up. The only real services are the emergency numbers on the "Talk to a person now" page.

## What you can try

1. **Find my next steps.** Write what's going on, or choose from the list. Answer a few optional questions and get an ordered plan. Each stop says why it's there and what to do next.
2. **Compare jobs.** Pick a current or past job to see better-paid roles that use some of the same skills.
3. **Staff view.** Review out-of-date services, edit one, then build a new plan to see the change. Use "View as" to see what a single partner would see.

## How it works

Ordinary code picks the services, orders the plan and compares jobs (`lib/engine.ts`). AI has one optional job: turning a written message into a short list of known needs (`app/api/understand/route.ts`). It can't add a provider or a wage, and the app drops any value it doesn't recognize.

Without an AI key, or if the AI service fails, built-in rules read the message instead. Messages that suggest danger are caught before any AI call and go straight to emergency contacts. This check uses phrases, so it will miss some messages.

## Run it

Needs Node.js 20.9 or newer.

```sh
npm install
npm run dev
```

Open http://localhost:3000.

To turn on AI, copy `.env.example` to `.env.local` and fill in `AI_API_KEY` and `AI_MODEL`. When it's on, messages are sent to that AI provider.

## Put it online

Import the repository at https://vercel.com/new. No settings are needed. Add the two AI variables there if you want AI on, and set a spending limit with your AI provider first.

## Tests

```sh
npm test            # matching rules, safety checks and the API
npm run build
npm run test:e2e    # full journeys on desktop and phone sizes, needs Chrome
```

The browser tests include automated WCAG 2.1 A and AA checks. Those catch only some accessibility problems, so a full review still needs people using keyboards and screen readers.

## What a production version would add

- A PostgreSQL database. Staff edits here are saved only in your own browser.
- Staff sign-in, with permissions enforced on the server. "View as" is only a preview.
- Real directory and wage data, plus scheduled checks for changes. The flags here are samples.
- Delivery of requests to a coach. Nothing is sent from this demo.
- A shared rate limit. The one here is kept in each server's memory.
- Spanish and other languages.
# workforce-navigator-demo
