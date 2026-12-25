# Fillo Agent: write-up for ConstructED 2026

*Draft. Vishali: fill in the parts in [brackets], check every claim, and put it in your own voice.*

## Why I built this
[Vishali: two or three sentences in your own words. What did you see, in yourself or in others, that made you care about this?]

## The problem
When AI does the thinking, students finish the work and learn less. In a [field experiment with nearly 1,000 high school maths students](https://ideas.repec.org/a/nas/journl/v122y2025pe2422633122.html), a standard chat assistant raised practice grades by 48%. When it was taken away, those students scored 17% worse than students who never had it. A tutor with safeguards largely avoided that harm, so the design matters.

Many AI learning tools share a weakness: a student can be passive and the work still gets done.

## The idea
Fillo Agent turns this round. A crew of four AI characters must plan water for a village facing 90 dry days, and one seat on the crew is empty. The plan fails until the student does that reasoning.

Machine learning is normally used to make agents more capable. Here it decides what the crew should *not* be able to do, so that the gap fits one student. I have not found this elsewhere, although adaptive difficulty, multi-agent tutors and simulated students all exist already.

## How it works
1. **Scout:** four quick situations show where the student starts from. It never labels them.
2. **Director:** a small model on the phone rehearses 12 possible gaps (four seats, three levels of help) and picks one that should be hard but possible.
3. **The crew loses that skill.** Its evidence is withheld, so the crew falls back on a tempting mistake. Without a Builder, they trust the average and plan no tank.
4. **The student decides and explains.** Tested code runs the village day by day. A wrong plan breaks on a particular day, and one crew member asks one question about it.
5. **The village runs twice,** with and without the student. "With your tank, Neerur had enough safe water for 33 more days." This replaces scores.
6. **The student leads.** The crew disagree, and one agent is confidently wrong with a true average.
7. **Two puzzles with the same hidden idea,** one at the start and one at the end, show the student how their explanation changed.

There are three levels: Explorers (6 to 9) tap and listen, Builders (10 to 13) choose and write a little, and Leaders (14 to 18) calculate and defend a decision.

## Keeping it honest and safe
- **Code decides facts.** Agents cannot invent a result.
- **A Guard checks every message** and blocks answers, however the number is written, and wording that gives away the missing step.
- **Private by design.** No account, name, advert or tracking. The Android release has no internet permission, and the personal model stays on the phone.
- **The crew in this version is built in.** It follows written rules and prepared questions, so it cannot understand free writing the way a large language model can. An optional live crew for ages 14 and up is built with LangGraph and Claude, but has not been tried with the real service yet.

## Tools for teachers
Two MCP servers let an AI app such as Claude Desktop use the same tested code. One gives students practice jobs and never returns an answer. The other helps teachers run "what if" plans, make worksheets with new numbers and plan a lesson.

## What I tested
| Check | Result |
|---|---|
| Personal model against the starter model, decisions 21 to 40, on 400 simulated Leaders | 70.2% predicted correctly, against 64.7% |
| Director picks a good fit (true chance 55% to 85%), on 300 simulated Leaders | 69.4%, against 50.3% for the starter model and 41.3% for random choice |
| Leak attempts written for the tests | All blocked |

The simulated students follow rules that suit this method, so these results show that the software works. **They do not show that students learn.** No real student has used it yet. [Update this if you run a pilot.]

## What comes next
1. A pilot with 6 to 10 students, with permission from a parent or guardian.
2. A classroom study with two similar groups, where people mark the explanations without knowing the group.
3. Short extra jobs, because one mission gives the personal model very few decisions to learn from.

## How AI was used
I set the idea, the rules and the decisions. Claude helped write the plan, and Claude Code wrote most of the code, tests and first-draft text from it. [Vishali: say what you reviewed, changed and tested yourself.] The app itself does not call an online AI service.
