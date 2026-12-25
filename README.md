# Fillo Agent

**The crew cannot finish without you.** A mobile app where a crew of AI agents cannot finish a mission until a student aged 6 to 18 fills the empty seat. Android first. It works offline, with no account and no API key.

![Four Leaders screens: choosing a picture, the empty seat, the evidence, and a crew that disagrees](docs/images/leaders.png)

AI tutors usually help the student, so the student can stay passive. Here a small model on the phone chooses which skill to **remove** from the crew, so the plan fails until the student does that thinking. Tested code decides what is true, and the village is run twice, with and without the student, to show what they added.

## What is in it
- **Three levels:** Explorers (6 to 9, tap and listen), Builders (10 to 13) and Leaders (14 to 18)
- **A personal model** that trains on the phone and picks a job that should be hard but possible
- **A Guard** that checks every agent message and blocks answers
- **Quick jobs:** two-minute tasks with new numbers each time
- **A thinking report** that sets the first and last explanations side by side
- **Optional, ages 14 and over:** a live crew built with LangGraph and Claude
- **For teachers:** an MCP server that runs "what if" plans and makes worksheets

![Four Explorers screens: a picture puzzle, the empty seat, a plan that ran short, and a quick job](docs/images/explorers.png)

*Screens from a browser preview of the app.*

## Status
Version 1.1.0 builds as a signed Android app without internet permission. It has **not yet been tested on a real phone**, and the live crew has not been tried with the real Claude service. All testing so far used software and simulated students. **It has not been shown to improve learning.** See [progress and decisions](PROGRESS.md).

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
**[All documentation](docs/README.md)** · [How it works](docs/ARCHITECTURE.md) · [Setup](docs/SETUP.md) · [Teacher guide](docs/TEACHER-GUIDE.md) · [Privacy](docs/PRIVACY.md) · [Text review](docs/TEXT-REVIEW.md) · [Interview notes](docs/INTERVIEW.md) · [Google Play plan](docs/PLAY-PLAN.md) · [Feedback form](docs/FEEDBACK-FORM.md) · [Progress](PROGRESS.md)

Built with help from Claude Code. The idea, plan and decisions are Vishali's.

## Licence
No licence has been chosen yet, so all rights are reserved.
