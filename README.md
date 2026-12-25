# Fillo Agent

A mobile app where a crew of AI agents cannot finish a mission until a student aged 6 to 18 fills the empty seat. Android first, and it works offline with no account, internet or API key.

AI tutors usually help the student, so the student can stay passive. Here a small model on the phone chooses which skill to **remove** from the crew, so the plan fails until the student does that thinking. Tested code decides what is true, and the village is run twice, with and without the student, to show what they added.

It has been tested with software and simulated students only. It has not been shown to improve learning.

## Run it
You need Node.js 22.13 or later, or 24.3 or later.

```
npm install
npm test              all tests
npm run typecheck
npm start             then scan the code with Expo Go, on the same Wi-Fi
```

## Build the Android app
`npm run release` builds `release/fillo-agent-<version>.apk` on this laptop. It needs Android Studio and the signing key in the `.fillo-agent` folder in your home folder. See [docs/RELEASING.md](docs/RELEASING.md).

## Where things are
| Folder | What it holds |
|---|---|
| `src/core/` | Simulation, board, engine, agents, Guard and personal model. Plain TypeScript with no device code. |
| `src/missions/` | Text, evidence, answers and pictures for each level |
| `src/screens/`, `src/ui/` | The app screens and drawings |
| `src/storage/` | Saved data, save files, sharing |
| `src/live/` | The app's side of the optional live crew. Not active in the offline release |
| `server/` | Optional: LangGraph live crew and two MCP servers. See [server/README.md](server/README.md) |
| `scripts/` | Pretraining, the text review file and the Android build |
| `.github/workflows/` | Checks that will run on GitHub once the project is uploaded |
| `reference/` | The original simulation and trials |

## Change it
| To change | Do this |
|---|---|
| Wording | Edit `src/missions/ninety-dry-days/`, then run `npm test` and `npm run text`. The Guard tests check every crew line. |
| The starter models | Edit `src/core/model/simulated-students.ts`, then run `npm run pretrain` and `npm test` |
| Saved data | Add a step to `migrate` in `src/storage/repo.ts`. Never drop a table: students would lose their work. |
| Missions | See [docs/NEW-MISSION.md](docs/NEW-MISSION.md) |

## Guides
[Teacher guide](docs/TEACHER-GUIDE.md) · [Privacy](docs/PRIVACY.md) · [Text review](docs/TEXT-REVIEW.md) · [Interview notes](docs/INTERVIEW.md) · [Google Play plan](docs/PLAY-PLAN.md) · [Feedback form](docs/FEEDBACK-FORM.md) · [Progress](PROGRESS.md)

Built with help from Claude Code. The idea, plan and decisions are Vishali's.
