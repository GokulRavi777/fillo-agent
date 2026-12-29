# Fillo Agent 2.0: Homework Room

**Status: plan, waiting for approval.** Written 26 December 2026. No app code has been changed.

Two students and two AI agents work on one hard maths or science problem, each student on their own phone. The teacher sets the homework, chooses the agents and reviews how the group worked. Nobody can finish alone, because each student holds different information.

| Read | For |
|---|---|
| [1. Requirements](1-REQUIREMENTS.md) | Who it is for, what it must do, what is left out |
| [2. High-level design](2-HIGH-LEVEL-DESIGN.md) | The parts, the free services and how they fit |
| [3. Low-level design](3-LOW-LEVEL-DESIGN.md) | Data, API, room rules, agents and files |
| [4. Safety and privacy](4-SAFETY-PRIVACY.md) | What is stored, who sees it, what the agents may not do |
| [5. Build plan](5-BUILD-PLAN.md) | What is removed, build order, checks, risks |

## Decided by the project owner on 26 December
- Students are in grades 9 to 12, aged 14 or over.
- Subjects are maths and science.
- Teachers log in separately, choose the agents and give them instructions.
- Work is done and submitted inside the app.
- Only free services for now.
- The offline version and the fixed lessons are removed.

## Needs a decision
| # | Question | Recommendation |
|---|---|---|
| 1 | These project rules must change. Is that agreed? See the list below | Yes |
| 2 | Cloudflare's free plan for the server and the AI? | Yes. It needs a free account, opened by an adult |
| 3 | Keep LangGraph for the agents? | No. Plain TypeScript steps are easier to test and fit the free server's small processing limit |

### Rule changes in `CLAUDE.md`
| Rule today | New rule |
|---|---|
| Ages 6 to 18 | Grades 9 to 12, aged 14 or over |
| 5. History and explanations stay on the device | Homework, chat and explanations are stored on the server, and only that group and its teacher can read them. They are deleted on a schedule |
| 6. Explorers and Builders never call an AI | Those levels are removed. Nobody under 14 may join |
| 7. No accounts | Teacher and student logins with codes. No email or phone number. Still no scores, timers, streaks, leaderboards, adverts or tracking |
| 8. Works fully offline | Needs internet. Unsent typing is kept on the phone if the connection drops |
| 4. Fixed fallback mistakes | The agents never receive the students' information cards or the teacher's answer |

Rules 1, 2, 3, 9 and 10 stay as they are.
