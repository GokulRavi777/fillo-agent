# The Missing Agent

A mobile app (Android first, then iPhone) where a crew of AI agents cannot finish a mission until a student (age 6 to 18) fills the empty seat. Built for real use by students. It is not a website.

Read before coding: `docs/PLAN.md` (why and what), `docs/BUILD.md` (technical spec and phases), `docs/CONTENT.md` (mission text). If they disagree, BUILD wins on technical detail and PLAN wins on purpose. Ask Vishali about anything else.

**Timing:** no fixed deadline. Release the first level as soon as it passes its checks. ConstructED 2026 closes on 29 December 2026 at 11:15 AM IST if Vishali enters.

## Rules that must not break
1. Code decides facts. Agents never calculate or announce a result that is not on the board.
2. No agent message reaches the student without passing the Guard.
3. The crew never gives the answer. It asks one question at a time.
4. A removed skill is really removed: withhold that seat's evidence and answer from the agents' input. The crew then uses the fallback mistake in `reference/simulation.mjs`.
5. The personal model, its history and the student's explanations stay on the device. Never send the personal model or history to a server. Only the current explanation goes to the live crew, for ages 14+ with permission.
6. Explorers (6-9) and Builders (10-13) never call an AI provider. Enforce this in code and test it.
7. No scores, timers, streaks, leaderboards, accounts, adverts or tracking.
8. The app must work fully offline: no internet, no API key, no account. The offline release is built without internet permission and with Android backup off.
9. Never put an API key in the app code, the repo or a chat. Anything inside an app file can be extracted. Keys belong only on the server.
10. Be honest: trials used simulated students. Never write that learning gains are proven or that the project is "the first".

## How to work
- Build the phases of `docs/BUILD.md` in order. A phase is done only when its check passes, with real output shown. Stop only at the checkpoints in `docs/PROMPT.md`.
- Port `reference/simulation.mjs` to TypeScript with its tests. Do not change its numbers without asking.
- Keep `src/core` free of React Native, Expo and device APIs so it can be tested alone.
- Ask before creating a GitHub repo, pushing, starting a cloud build, publishing, or spending money.
- Design for a small, low-cost Android phone held upright. Large touch targets, short text. Plain words in the interface. Explorers text: short sentences a 6-year-old can follow when read aloud.
