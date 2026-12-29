# Fillo Agent: write-up for ConstructED 2026

**AI that makes you think, not just finish.** Students do the thinking, AI agents assist, and collaborative tasks make sure of it.

## Why I built this
Many students now use AI just to get their assignments finished. The work gets done, but the thinking does not. Used blindly like this, AI can leave students less able to work things out for themselves.

I don't think the answer is to ban AI. Students should learn with it: they put in the thinking the work needs, and AI agents assist them.

## The problem
Research points the same way. In a [field experiment with nearly 1,000 high school maths students](https://ideas.repec.org/a/nas/journl/v122y2025pe2422633122.html), a standard chat assistant raised practice grades by 48%. When it was taken away, those students scored 17% worse than students who never had it. A tutor with safeguards largely avoided that harm, so the design matters.

Many AI learning tools share a weakness: a student can be passive and the work still gets done.

## The idea: collaborative tasks
Asking students to "use AI responsibly" is easy to ignore, so here the task itself needs their thinking. The AI's part depends on the student's part. The app does this in three ways:

1. **Homework Room: share the work.** A teacher gives a student a problem and an AI agent that is an expert in maths, science, humanities or social sciences. The steps are split between them. The agent's steps stay locked until the student has answered and explained why.
2. **Lessons: teach the AI.** In 36 short lessons for ages 6 to 18, an AI buddy makes a mistake. The student finds it, fixes it and explains the idea.
3. **Team mission: fill the empty seat.** A crew of AI agents plans water for a village, but one skill is missing. The student has to supply it. A small model on the phone chooses which skill, so that the gap fits the student.

## How Homework Room works
1. **The teacher logs in** with a PIN, picks a student, an agent and a problem, and can add a note.
2. **They meet.** The agent says what it knows. If they have worked together before, it repeats something the student taught it.
3. **They take turns.** The student answers and gives a reason. Then the agent's next step unlocks, and it builds on that idea.
4. **A right answer is not enough.** If the reason does not show the idea, the agent asks for it once.
5. **"Just tell me the answer" never works.** The agent asks what the student already knows. The student can also ask where to start, or for a similar example.
6. **The agent learns.** It keeps the student's own reasons in a notebook and uses them next time.
7. **The teacher sees the process:** each answer, reason, question and request for the answer. There are no marks. If the student is stuck, they can ask the teacher, who can write back.

There are ten problems so far, for ages 10 and up.

## Keeping it honest and safe
- **Code decides facts.** Agents cannot invent a result.
- **A Guard checks every agent message** and blocks answers, however the number is written, and wording that gives away the missing step.
- **Private by design.** No online account, advert or tracking. Logins are nicknames and PINs kept on the phone. The Android release has no internet permission, and the personal model stays on the phone.
- **The agents in this version are built in.** They follow written rules and prepared questions. They look for key words in a reason, so they can miss a good one, and they cannot understand free writing the way a large language model can. What they "learn" is the student's own words, kept and used again. An optional live crew for ages 14 and up is built with LangGraph and Claude, but has not been tried with the real service yet.

## Tools for teachers
Two MCP servers let an AI app such as Claude Desktop use the same tested code. One gives students practice jobs and never returns an answer. The other helps teachers run "what if" plans, make worksheets with new numbers and plan a lesson.

## What I tested
| Check | Result |
|---|---|
| Team mission: personal model against the starter model, decisions 21 to 40, on 400 simulated Leaders | 70.2% predicted correctly, against 64.7% |
| Team mission: Director picks a good fit (true chance 55% to 85%), on 300 simulated Leaders | 69.4%, against 50.3% for the starter model and 41.3% for random choice |
| Leak attempts written for the tests | All blocked |
| Every hint, example and agent step in the ten homework problems, checked for answers that are still open | None gives one away |

The simulated students follow rules that suit this method, so these results show that the software works. **They do not show that students learn.** No real student has used it yet.

## What I learned
Telling students not to depend on AI is not enough, and neither is an AI that only refuses to give answers. The task has to be designed so that the student's thinking is a part the work cannot continue without. Then AI becomes a partner in learning, not a shortcut around it.

## What comes next
1. Homework Room for two students on two phones, with live AI agents. The design is ready. For now, the teacher and student share one phone.
2. A pilot with 6 to 10 students, with permission from a parent or guardian.
3. A classroom study with two similar groups, where people mark the explanations without knowing the group.

## How AI was used
I set the idea, the rules and the decisions. Claude helped write the plan, and Claude Code wrote most of the code, tests and first-draft text from it. The app itself does not call an online AI service.
