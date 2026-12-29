# 2. High-level design

## The whole system
```mermaid
flowchart LR
  S1[Student A's phone] <-->|live| R
  S2[Student B's phone] <-->|live| R
  T[Teacher's phone] --> API
  S1 --> API
  S2 --> API
  subgraph Cloudflare free plan
    API[API Worker] --> D[(Directory<br/>people, classes, homework)]
    API --> R[(Room<br/>one per group)]
    R --> C[Agent steps]
    C --> AI[Workers AI<br/>open model]
    C --> G[Guard]
    G --> R
  end
```

| Part | Job |
|---|---|
| **App** | One Expo Android app. The code used to log in decides whether teacher or student screens open |
| **API Worker** | Checks who is asking, then passes the request on |
| **Directory** | One small database: teachers, classes, students, homework, daily AI allowance |
| **Room** | One small database per group: messages, answer steps, submissions. It keeps both phones up to date |
| **Agent steps** | Code decides *when* an agent speaks and *which* one. The AI only writes the words |
| **Guard** | Checks every agent message before anyone sees it |

## One agent message
```mermaid
sequenceDiagram
  participant S as Student
  participant R as Room
  participant M as AI model
  participant G as Guard
  participant All as Both students
  S->>R: message
  R->>R: distress check
  R->>All: student's message
  R->>R: should an agent speak? which one?
  R->>M: role, question, shared work, recent chat
  M->>G: draft
  alt passes
    G->>All: agent message
  else fails
    G->>M: reason, one more try
    M->>G: second draft
    G-->>All: message only if it passes, otherwise stay quiet
  end
```
The agents never receive the students' cards or the accepted answers. The Guard has the answers so that it can block them.

## Homework from start to finish
```mermaid
stateDiagram-v2
  [*] --> Draft: teacher writes it
  Draft --> Open: teacher assigns two students
  Open --> Explaining: answer steps are filled in
  Explaining --> Open: students change the work
  Explaining --> Submitted: both explained and both ready
  Submitted --> Reviewed: teacher writes feedback
  Submitted --> Open: teacher asks for changes
  Reviewed --> [*]
```

## Free services
Limits were read on Cloudflare's own pages on 26 December 2026. They can change.

| Need | Choice | Free limit |
|---|---|---|
| Server | [Workers](https://developers.cloudflare.com/workers/platform/limits/) | 100,000 requests a day, 10 ms of processing per web request |
| Live rooms and data | [Durable Objects](https://developers.cloudflare.com/durable-objects/platform/pricing/) with SQLite | 100,000 requests and 100,000 rows written a day, 5 GB in total |
| AI | [Workers AI](https://developers.cloudflare.com/workers-ai/platform/pricing/) | 10,000 units ("neurons") a day |
| App | Built on this laptop, installed as a file | Free |

On the free plan, going over a limit stops the service until 00:00 UTC (5:30 AM IST). It does not create a bill.

### How far the AI allowance goes
Assumes 1,500 tokens in and 500 out for each agent message. This is an estimate, to be measured in milestone 3.

| Model | Units per message | Messages a day | Rooms a day at 30 messages each |
|---|---|---|---|
| `gpt-oss-120b`, the largest of the three | about 82 | about 120 | 4 |
| `gpt-oss-20b` | about 41 | about 240 | 8 |
| `qwen3-30b-a3b` | about 22 | about 450 | 15 |

Blocked drafts also use units, so real numbers will be lower. **This is enough for a demo and a small pilot, not a whole school.** Milestone 3 compares the models on real problems before one is chosen.

### Other options checked
| Option | Why not first |
|---|---|
| [Groq](https://console.groq.com/docs/rate-limits) free plan | 100 requests a day for each model. Its terms say users of its service must be 18 or over, and leave the app owner responsible for apps used by minors. Possible backup after a careful read |
| Gemini API | Its terms do not allow apps likely to be used by under-18s, as noted in the first plan |
| Claude | Needs an account with paid credit (see `server/README.md`). The model sits behind one small file, so it can be added if there is a budget |
| A small model on this laptop | Free and private, but the laptop has 4 GB of graphics memory, must stay on, and small models are weaker at hard problems. Useful for development |
| [Supabase](https://supabase.com/pricing) | Free projects pause after a week without use, and the AI would still need another service |

## Main choices
| Choice | Reason |
|---|---|
| One app for teachers and students | One thing to build, install and test |
| Codes instead of passwords | No email or phone number needed, nothing weak to guess, and little processing |
| Code decides who speaks | Saves the allowance and stops agents flooding the chat |
| Agents stay quiet when the AI is unavailable | No fixed line may pretend to be AI |
| Teacher supplies the accepted answers | The AI can be wrong, so it never decides what is correct |
