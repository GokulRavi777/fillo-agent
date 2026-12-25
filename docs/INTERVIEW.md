# Interview notes

Use your own words. Everything here describes what was really built. Update it after the pilot.

## 30 seconds
"Most AI tutors help the student, so the student can stay passive. I turned that round. A crew of AI agents has a real mission and one empty seat, and the plan fails without the student's reasoning. A small model on the phone chooses which skill the crew gives up. Tested code decides what is true, and the village runs with and without the student to show what their thinking was worth."

## The agent design
| Part | Kind | Can see | Cannot see |
|---|---|---|---|
| Scout | Agent | Warm-up answers | Results |
| Director | Agent, with the seat chosen by code | Personal model's estimates | Answers |
| Crew | Agent | Results, the student's explanation | The missing seat's evidence, the answer, the personal model |
| Mirror | Agent | First and last explanations | The personal model |
| Guard | Code | Every draft | |
| Simulation | Code | The plan | |

- On the phone, the order of turns is fixed, so the engine is a state machine with a shared log and no agent library.
- In the offline app the agents are **built in**: written rules and prepared questions. Say so.
- An optional server adds a **live crew for ages 14 and up**. It is a LangGraph graph: screen for distress, choose a teaching move, let Claude write one line, check it with the Guard, then retry once or use the prepared line.
- Two **MCP servers** share the same tested code. The practice server never returns an answer. The teacher server runs "what if" plans and makes worksheets. The crew is never connected to it, because it could look up the answer.
- A test records everything sent to the crew and checks that no evidence or answer is in it.

## The personal model
- **Starter:** 129 numbers, a small neural network pretrained on 120,000 simulated decisions for each level.
- **Personal layer:** 6 numbers, retrained on the phone after every decision, with a penalty that stops it jumping to conclusions.
- **Why so small?** One student makes a few dozen decisions. Retraining a whole network on that would learn noise.
- **Use:** the Director looks for a job with about a 70% chance of success.

| On simulated students, decisions 21 to 40 | Leaders | Builders | Explorers |
|---|---|---|---|
| Predicted correctly: starter / personal | 64.7% / 70.2% | 64.9% / 69.0% | 64.8% / 69.5% |
| Good-fit job: random / starter / personal | 41.3 / 50.3 / 69.4% | 40.1 / 47.7 / 68.3% | 39.0 / 50.0 / 69.4% |

These students were simulated with rules that suit the method. The numbers show that the software works, not that anyone learns.

## Trade-offs
- **Offline built-in crew, not a live AI:** free, private and safe for young children. The cost is that it cannot really understand what a student writes.
- **Rules for the Guard, not another AI:** predictable and testable. The cost is that a new wording could slip through, so the list of leak attempts must keep growing.
- **No internet permission:** the strongest privacy promise possible. The cost is no crash reports and no automatic updates outside the Play Store.
- **Students can move on after two tries:** nobody gets stuck. The cost is that someone can leave a plan broken.

## What went wrong, and what changed
- **The plan leaked its own answer.** The Builder's evidence shows the daily need, which is the Estimator's answer. Once a student has seen it, the Estimator seat is now closed, and the app says why.
- **The "Behind the crew" panel could have leaked too.** Blocked drafts are hidden until both jobs are finished.
- **A plan over budget still counted as "33 days added".** It now adds none.
- **The money was rounded,** so a tank just over budget would have read "costs ₹20 lakh, the village has ₹20 lakh".
- **The documents listed narrower answers than the simulation accepts,** such as 145,000 litres when 140,250 works. The simulation decides, so good reasoning is never marked wrong.
- **The distress check stopped the game for "it hit me that the average hides the end".** Tests caught it.
- **One mission gives too few decisions** for a personal model to learn much. Quick jobs were added for that reason.

## Honest limits
- The live crew has been tested with a stand-in, not with the real Claude service. Update this once it has.
- No real student has used it yet.
- The Mirror and the distress check match words. Both miss things.
- Difficulty values and the simulated students are guesses.
- The village, its costs and its test results are invented. The 55 litres and the water limits are real Indian standards.
- Say "we have not found this elsewhere", never "we are the first".

## Likely questions
**Where is the machine learning?** In the personal model that trains on the phone. The offline app has no large language model.
**Why LangGraph?** The server needs branches, a retry and a fallback, and a graph shows them clearly. The app does not need it, so it stays small and offline.
**Isn't this learning styles?** No. The Scout only picks a comfortable first seat. The second job moves to a weaker area.
**How do you know students learn?** I don't yet. The first and last puzzles share a hidden idea, and a classroom study is planned.
**How was AI used to build it?** Claude Code wrote most of the code and tests from my plan and rules. [Vishali: say what you decided, checked and changed.]
