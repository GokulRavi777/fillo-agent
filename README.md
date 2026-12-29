# Fillo Agent

**AI that makes you think, not just finish.** Many students use AI just to get assignments done, and the thinking gets skipped. Fillo Agent turns learning with AI into shared tasks: the student does the thinking, AI agents assist, and the AI's part depends on the student's.

**[Download the Android app](https://github.com/GokulRavi777/fillo-agent/releases/tag/v1.3.1)** (Android 7 or later, 64-bit ARM) · **[Read the write-up](docs/WRITE-UP.md)**

For students aged 6 to 18. It works offline, with no online account and no API key.

![Four Leaders screens: subjects, the learning path, finding the AI's mistake, and teaching the AI](docs/images/leaders.png)

## Three ways to learn with AI
1. **Homework Room: share the work.** A teacher gives a student a problem and a subject agent. The agent's steps stay locked until the student has answered and explained why.
2. **Lessons: teach the AI.** An AI buddy makes a mistake. The student finds it, fixes it and explains the idea.
3. **Team mission: fill the empty seat.** A crew of AI agents is missing one skill, and the student has to supply it.

## One lesson
1. **Learn** the idea in three short cards.
2. **Find the AI's mistake** in a worked problem, and fix it.
3. **Practise** with five questions. Hints ask a question and never give the answer.
4. **Teach the AI** in your own words. It asks about an idea you missed.

## What is in it
- **Homework Room:** a teacher gives a student a problem and a subject agent to share it with. The agent's steps stay locked until the student has done and explained theirs
- **36 lessons:** three in each subject for Explorers (6 to 9), Builders (10 to 13) and Leaders (14 to 18)
- **A learning path** that suggests the next lesson and says why
- **A progress page** in words and pictures, with no marks, ranks or streaks
- **Student login on the phone:** nickname, picture and optional PIN. Progress is saved for each student
- **A Guard** that checks every buddy hint and blocks answers
- **Extra team mission** for ages 10 and up, *Ninety Dry Days*, with a small personal model that trains on the phone
- **Optional:** a live crew for ages 14 and over, built with LangGraph and Claude, and MCP servers for teachers

![Four Explorers screens: welcome, finding the mistake, a picture question, and progress](docs/images/explorers.png)

*Screens from a browser preview of the app.*

## Status
Version 1.3.1 has **not yet been tested on a real phone**, and the live crew has not been tried with the real Claude service. The buddies follow written rules and do not use an online AI. They look for key words in explanations, so they can miss a good point. A teacher has not checked the lessons yet. All testing so far used software and simulated students. **It has not been shown to improve learning.** See [progress and decisions](PROGRESS.md).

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
| `.github/workflows/` | Checks that run on GitHub after every push |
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
