# Build guide

## Stack
Expo with React Native and TypeScript (strict). Vitest for `src/core`. No accounts, no analytics, no advert or crash-reporting SDK, no agent framework. The first release has no server.

- Create it with `npx create-expo-app@latest` and the `blank-typescript` template. On 25 December 2026 this gave Expo SDK 58. The project needs Node.js 22.13 or later, or 24.3 or later.
- Before choosing the SDK, check that the Expo Go app in the Play Store and App Store supports it. If not, use the newest SDK that Expo Go supports.
- Add native libraries with `npx expo install` so versions match: `react-native-svg` (village scene), `expo-sqlite` (saved data), `expo-speech` (read aloud), `expo-file-system`, `expo-sharing` and `expo-document-picker` (save file, report).
- Check current Expo docs before using an API. Expo changes with each SDK.

```
src/core/        pure TypeScript: no React Native, no Expo, no device APIs
  simulation.ts  port of reference/simulation.mjs
  board.ts       append-only event log
  engine.ts      state machine for the chapters
  model/         starter network, personal layer, training
  agents/        scout, director, crew, mirror (built-in versions)
  guard.ts       answer-leak and length checks
  brains.ts      Brain interface: BuiltInBrain and, later, LiveBrain
src/missions/ninety-dry-days/   seats, evidence, questions, three levels
src/screens/     one file per screen
src/ui/          village scene, buttons, charts
src/storage/     expo-sqlite: player profiles, history, personal layer
scripts/         pretrain.ts and simulated-student checks
server/          only in phase 9: the live crew function
```

## App design
- **Phone first:** portrait, works from a 5-inch screen upwards. One decision per screen. Evidence cards swipe sideways, with Next and Back buttons too.
- **The village is the main picture.** Water level, queues and people change as the 90 days run, in about 10 seconds. A "show each day" slider lets the student go back to the day it broke.
- **Touch targets** at least 48 dp. The keyboard must never cover the text box.
- **Explorers:** full-screen pictures, a read-aloud button on every line, no typing.
- **Interruptions:** a call or closing the app must not lose work. Save after every step and resume there.
- **Android back button** goes back one step and never loses an answer.
- **Speed:** train the model and run the simulation without freezing the screen. Target under 100 ms on a low-cost phone.

## Offline and private by construction
Release profile, in the app config:
```json
"android": {
  "allowBackup": false,
  "blockedPermissions": [
    "android.permission.INTERNET",
    "android.permission.SYSTEM_ALERT_WINDOW",
    "android.permission.READ_EXTERNAL_STORAGE",
    "android.permission.WRITE_EXTERNAL_STORAGE"
  ]
}
```
A trial with `expo prebuild` confirmed that this removes internet permission and turns backup off in the Android manifest. Development builds need internet to load code, so apply it only to the release profile (for example with a dynamic app config and an `env` value in `eas.json`), and check the final manifest of the release build. `expo-speech` uses the phone's own speech engine, so prefer an installed offline voice and hide the button if there is none.

## Building the app file
- **Try it during the build:** `npx expo start`, then scan the code with Expo Go. The phone and laptop need the same Wi-Fi.
- **Installable Android file:** Vishali signs in to a free Expo account. In `eas.json`, use a release profile with `"distribution": "internal"` and `"android": { "buildType": "apk" }`, then run `eas build -p android --profile <name>`. The free queue can be slow, and free builds are limited, so build only when a phase needs it.
- Keep the same Android package name and signing key for every version, or updates will not install over the old app and students will lose their data. Expo can store the signing key. Raise the version number each time.
- **Play Store later:** a personal account created after 13 November 2023 needs a closed test with 12 testers for 14 days, and an app for children must meet Google's Families rules.

## Board events
Every event has `id`, `time`, `chapter`, `type`. Types: `student_decision` (seat, decision, explanation), `sim_result`, `agent_draft`, `guard_verdict` (pass, retry, replaced, reason), `agent_message`, `seat_opened`, `seat_swapped`, `model_updated`. The "Behind the crew" panel is a readable view of this log.

## Engine
`opening → warmup → chapter1 → chapter2 → lead → closing → report`

Each chapter: `seat_offered → working → running → result → (revise: working) | done`. The student can swap seats in `seat_offered` or `working`. Explorers skip `lead`: they do two small jobs, then the closing picture question.

## Brain interface
```ts
interface Brain { respond(agent: 'scout'|'director'|'crew'|'mirror', input: AgentInput): Promise<AgentOutput> }
```
Validate every output against a schema. On any error, timeout (8 seconds), refusal or failed validation, use `BuiltInBrain`. Give each agent only what it needs: the Crew never see the personal model, and the Director never sees answers.

## Guard
Runs on every message, from both brains. Reject if the message:
- contains the seat's correct value or an accepted equivalent (36,000 / 36000 / 36 thousand / thirty-six thousand; also lakh and "k" forms), unless the student has already stated it
- names the correct source, treatment or tap layout as a recommendation
- states the missing step outright ("divide by 0.8", "you forgot the leaks", "store the early water")
- has more than one question, or is over 45 words (20 for Explorers)
- uses a number that is not on the board

First failure: retry once with the reason. Second failure: use the prepared question from CONTENT.md. The Guard is a set of rules, so also keep a growing test file of leak attempts.

## Personal model
**Input to the starter network (6 numbers):** four one-hot seat values, difficulty (about -2 to 2), help level (0, 0.5 or 1).
**Starter network:** 6 → 16 tanh → 1, 129 numbers. One set of weights per level, pretrained by `scripts/pretrain.ts` on simulated students and saved as JSON.
**Personal layer (6 numbers):** four seat adjustments, help response, general level. All start at 0.

`p(success) = sigmoid( starter(x) + personal · [seat1, seat2, seat3, seat4, help, 1] )`

**Training label:** 1 if the seat's first decision at that difficulty and help level held in the simulation, otherwise 0. Record later attempts as new rows with help set one level higher.
**Training:** after each decision, refit only the personal layer on the whole history: logistic loss plus an L2 penalty of 1.2, full-batch gradient descent, 120 steps. Working code is in `reference/personal-model-trial.js`.
**Warm-up:** each answer adds +0.3 to the chosen seat's starting value. Limit each value to 0.6 so four answers cannot dominate.
**Student page:** "What my crew has learned about me", in plain words. Below 10 decisions, say "still getting to know you". Include correct, reset, delete, export and import.

## Director: choosing the gap
List 12 candidates: four seats × three help levels, using the difficulty in CONTENT.md. Predict success for each. Choose the closest to 0.70, with these rules:
- Chapter 1: choose among the student's two highest seats.
- Chapter 2: choose among the two lowest seats, and not the Chapter 1 seat.
- Quick jobs (version 1.1): no seat more than twice in a row.

Log all 12 predictions to the board. `reference/director-trial.js` shows the method.

## Contribution
Run the simulation twice: with the student's decision, and with the crew's fallback mistake for that seat (`contribution()` in the reference). Show days of enough safe water added. If the student's plan adds nothing, say what happened without blame and let the crew ask a question.

## Live crew (phase 9, Leaders only, optional)
- A small server function (for example on Vercel) uses the official `@anthropic-ai/sdk`, with the model name in an environment variable, default `claude-opus-5-6`. Check the current Claude API docs before writing it.
- The app sends the agent name, level, board facts and the student's latest text. The server builds the prompt. Never accept a prompt from the app, and never put a key in the app.
- This version needs internet permission. Update the privacy text and tell existing users before they turn it on. It stays off by default.
- Use structured output and low effort. Check `stop_reason` before reading the reply; anything unexpected, or no connection, falls back to the built-in crew.
- Refuse any level except Leaders on the server too. Limit input to 1,000 characters, and add rate and daily limits. In-memory limits do not hold across serverless instances, so also set a hard spend limit in the provider's console.
- Before it starts, show that the crew is AI, that text goes to an AI provider which may keep it for a limited time, and that no personal details should be typed.
- Before calling the model, check for signs of distress. If found, stop the game and show a kind message to talk to a trusted adult, with local help. The built-in crew needs the same check from the first release.

## Phases and checks

| Phase | Build | Done when |
|---|---|---|
| 1 | Expo project, simulation port | The app opens on a phone in Expo Go, and all 9 reference tests pass in Vitest |
| 2 | Board, engine, built-in agents, Guard | A scripted student finishes all chapters with no screens; every leak test is blocked |
| 3 | Starter model, personal layer, Director | On simulated students, the personal model beats the starter after 20 decisions, and the Director's good-fit rate beats random |
| 4 | Leaders screens and village scene | Vishali plays start to finish on a phone in airplane mode, after it has loaded |
| 5 | Saving, profiles, report, grown-up page, delete | Closing the app mid-mission loses nothing; delete removes everything; the save file restores on another phone |
| 6 | Accessibility, app icon, first release | The app file installs on a real Android phone, has no internet permission, works in airplane mode and with TalkBack and large text |
| 7 | Builders and Explorers | Each plays start to finish; Explorers needs no typing; the new version installs over the old one and keeps its data |
| 8 | Teacher guide, README, new-mission guide, interview notes, write-up, demo script | Vishali approves them |
| 9 | Optional live crew | Works with a key, falls back cleanly without one, and cannot be used by younger levels |

The first release is phase 6: Leaders works, and Builders and Explorers say "coming soon".
