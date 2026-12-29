# How Fillo Agent works

## The whole system
```mermaid
flowchart LR
  subgraph Phone["The app (offline)"]
    UI[Screens] --> Engine[Engine]
    Engine --> Agents[Built-in agents]
    Agents --> Guard[Guard]
    Guard --> Board[(Board)]
    Engine --> Sim[Simulation]
    Sim --> Board
    Engine --> Model[Personal model]
    Model --> Director[Director]
    Board --> UI
    Board --> DB[(SQLite)]
    Model --> DB
  end
  subgraph Server["Optional server (ages 14+)"]
    Graph[LangGraph crew] --> Practice[Practice MCP server]
    Graph --> Claude[Claude]
    Graph --> Guard2[Same Guard]
  end
  Agents -. "only in a live build,<br/>only when turned on" .-> Graph
  Teacher[Teacher's AI app] --> TeacherMCP[Teacher MCP server]
```

The offline release has no internet permission, so the dotted line cannot be used there.

## Main parts
| Part | File | Job |
|---|---|---|
| Homework Room | `src/core/room.ts`, `src/homework/` | Turn-taking between a student and an agent, the agent's notebook, and ten problems as plain data |
| Lessons | `src/core/lesson.ts`, `src/lessons/` | The lesson steps, and 36 lessons as plain data |
| Learning path | `src/core/pathway.ts` | Chooses the next lesson and sums up progress |
| Simulation | `src/core/simulation.ts` | Works out what happens each day. The only source of facts |
| Board | `src/core/board.ts` | A log that is only added to. Agents and screens read from it |
| Engine | `src/core/engine.ts` | `step(session, action, deps)`: decides what may happen next |
| Agents | `src/core/agents/` | Scout, Director, Crew and Mirror. Each gets only what it needs |
| Guard | `src/core/guard.ts` | Rules that every agent message must pass |
| Personal model | `src/core/model/` | 129 starting numbers and 6 personal ones, trained on the phone |
| Quick jobs | `src/core/quick.ts`, `src/missions/quick-jobs.ts` | Short jobs rebuilt from a number seed |
| Mission | `src/missions/ninety-dry-days/` | Text, evidence, answers and pictures for three levels |
| Storage | `src/storage/` | SQLite, data upgrades and save files |
| Live crew | `src/live/`, `server/` | Optional. See [server/README.md](../server/README.md) |

`src/core` and `src/missions` contain no React Native, Expo or device code. `tsconfig.core.json` checks this.

## One lesson
```mermaid
flowchart LR
  Learn[Learn: 3 cards] --> Spot[Find the AI's mistake] --> Fix[Fix it] --> Practise[5 questions] --> Teach[Teach the AI] --> Done[Finished]
  Practise -. wrong .-> Hint[Hint, checked by the Guard] -.-> Practise
  Teach -. idea missing .-> Ask[One question] -.-> Teach
```

## The extra team mission
```mermaid
stateDiagram-v2
  [*] --> Opening: first puzzle
  Opening --> WarmUp: Scout, 4 situations
  WarmUp --> Job1: Director picks a seat
  Job1 --> Job2: plan holds, or 2 tries
  Job2 --> Lead: Leaders, and strong Builders
  Job2 --> Closing: everyone else
  Lead --> Closing
  Closing --> Report: Mirror compares both puzzles
  Report --> [*]
```

## One agent message
```mermaid
sequenceDiagram
  participant E as Engine
  participant A as Agent
  participant G as Guard
  participant S as Student
  E->>A: only the input this agent needs
  A->>G: draft
  alt passes
    G->>S: message
  else fails once
    G->>A: reason
    A->>G: second draft
  else fails twice
    G->>S: prepared line
  end
```

The Guard blocks answers in many number formats (such as `150,000`, `1.5 lakh` and "one hundred and fifty thousand"), wording that names the choice or the missing step, labels, more than one question, long messages, and numbers that are not on the board.

## How the empty seat is chosen
1. The personal model estimates the student's chance of success for 12 options: four seats, each with three levels of help.
2. The first job starts from a comfortable seat. The second moves to a weaker one.
3. The Director picks the option closest to a 70% chance.
4. That seat's evidence and answer are withheld from the crew, which falls back on a tempting mistake.

## Rules the code enforces
| Rule | Where it is tested |
|---|---|
| The answer never reaches the student from the crew | `guard.test.ts`, `spelling.test.ts`, `stress-*.test.ts` |
| Under-14s never reach an AI service | `live-brain.test.ts`, `server/test/crew.test.ts` |
| Deleting really removes the data | `storage.test.ts` |
| Updates keep saved work | `storage.test.ts` |
| No internet permission, no backup | `scripts/check-manifest.mjs` |
| The practice MCP server never returns an answer | `server/test/mcp.test.ts` |

## Limits
- The Mirror, the distress check and the Guard match words and patterns. None of them understands language.
- The personal model was tuned on simulated students. It has not been shown to improve learning.
