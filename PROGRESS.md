# Progress

Updated 28 December 2026. On that day Vishali asked for the whole app to be built without stopping at the checkpoints, and will review it afterwards. Pushing, publishing and spending still need approval.

## Phases

| Phase | Done when | Status |
|---|---|---|
| 1. Expo project, simulation | Opens on a phone in Expo Go, and all 9 reference tests pass | Tests pass. **Not yet opened on a phone** |
| 2. Board, engine, agents, Guard | A scripted student finishes with no screens; every leak test is blocked | **Done** |
| 3. Personal model, Director | Personal beats starter after 20 decisions; Director beats random | **Done**, on simulated students |
| 4. Leaders screens | Vishali plays start to finish in airplane mode | Played start to finish by a script in a browser preview. Needs phone testing |
| 5. Saving, report, delete | Nothing lost on closing; delete removes everything; save file restores | Tested on a real database here. Needs phone testing |
| 6. Accessibility, icon, release | Installs, no internet permission, works in airplane mode, with TalkBack and large text | App file builds, is signed, asks for no internet permission and has backup off. **Not yet installed or tested on a phone** |
| 7. Builders and Explorers | Each plays start to finish; no typing in Explorers; update keeps data | Both played start to finish by a script in a browser preview. Needs phone testing |
| 8. Guides and write-up | Vishali approves | Drafts ready |
| 9. Live crew | Works with a key, falls back without one, cannot be used by younger levels | Code and tests written with a stand-in for Claude. **Not tried with the real service.** Needs an account, a spending limit and a host |

## Version 1.3.1: Homework Room on one phone
Changed in 1.3.1: when a student's part is accepted, the agent does the next part straight away. The Share button always works and says what is missing.

Asked for on 28 December as the main hackathon feature: teacher login, assigning a subject agent to a student, and an agent that works with the student instead of handing over answers.

Built: teacher login, giving homework, ten shared problems, locked agent steps, the agent's notebook, asking the teacher for help, and the teacher's view of how they worked. Checked: on an Android emulator in airplane mode, a script signed up a teacher and a student, gave homework and played the first two steps. The laptop then ran out of memory, so the rest was played by a script in a browser copy with a real SQLite database, at 360 x 740 and 277 x 570: closing in the middle, asking the teacher for help, handing in, the teacher's view, the agent's memory and the distress check. **Not yet played on a real phone.**

The plan for two students on two phones with live AI is in `docs/v2/` and has not been started.

## Version 1.2.0: subject lessons
Asked for by Vishali on 25 December: a focus on maths, science, humanities and social sciences, a learning path, progress analytics, student login, saved progress and a friendlier design. The water mission was hard to understand, so it is now an extra.

Checked: all 36 lessons were finished by automatic tests, and again by a script in a browser preview at 360 x 740. One lesson each from Leaders and Explorers also passed at 277 x 570. The Guard test found one hint that gave away an answer and 24 that broke other rules. All were rewritten.

Still to do: play it on a phone, have a teacher check the lessons, and try it with students.

## Checked in a browser preview, 25 December
A throwaway browser copy, with saving replaced by a stand-in, was played by a script at 360 x 740. Leaders was also played at 277 x 570 to imitate large text. It checked for page errors, cut-off text, small touch targets and missing labels. It cannot show how the phone handles the keyboard, back button, saving, sharing, speech or TalkBack.

Found and fixed: the Explorers picture and Zoya disagreed when too many buckets went out; the heading said the village "ran short" when the water was unsafe; the page title was cut off; Quick job results opened out of sight; the usable pond in Quick jobs was always the cloudy one.

## Decision log

| Decision | Why |
|---|---|
| Name "Fillo Agent", package `org.filloagent.app` | Chosen by Vishali. The package name can still change until the first release is shared |
| Estimator closes once Builder's evidence is seen | That evidence shows its answer |
| Blocked drafts stay hidden until both jobs are done | They could give away an answer |
| Over-budget plans add no days | The village cannot build them |
| The simulation decides what works, not the listed answers | Correct reasoning must never fail |
| Students can move on after two tries | Nobody gets stuck |
| A repeated mistake brings the hint, not the same question | Asking again rarely helps |
| "Strong Builders" means both plans held | The plan did not define it. The lead chapter can be skipped |
| Built on this laptop, not Expo's cloud | Android Studio is already here, and nothing leaves the laptop |
| Heading "The water was not safe yet" for unsafe water | `CONTENT.md` has one line for every failure, and "ran short" was not true here. Vishali to approve |
| Homework Room runs on one phone first | It breaks no project rule and needs no server or account. The two-phone version needs the decisions in `docs/v2/README.md` |
| The agent's steps wait for the student's answer and reason | So the student cannot be passive |
| The agent asks for a missing idea once, then accepts the reason | A word check can miss a good reason, and nobody should get stuck |
| Buttons for asking the agent, not a free chat box | Written rules cannot understand free chat, and it would be dishonest to look as if they can |
| "Learning" means keeping the student's own reasons and using them next time | True, simple to explain, and it stays on the phone |
| Homework is for ages 10 and up | It needs typing |
| Login is on the phone, with a nickname and an optional PIN | Chosen by Vishali. It keeps the rules: no online accounts, and children's data stays on the phone |
| Progress is shown as Started, Growing and Strong | `CLAUDE.md` says no scores, streaks or leaderboards |
| The buddies use written rules, not a language model | It must work offline, and under-14s never reach an AI service |
| LangGraph, LangChain tools and MCP servers, in a separate `server/` folder | Asked for by Vishali on 25 December. `BUILD.md` says "no agent framework", which still holds for the app itself |
| Anthropic's own SDK makes the model calls, not LangChain's Claude class | `BUILD.md` asks for it, and frameworks can send settings that the newest models refuse |
| The crew cannot use the teacher MCP server | It can show answers |
| The live crew needs a class code and turns off when the app closes | Off by default, and strangers cannot spend the money |
| Quick jobs added early (planned for 1.1) | One mission gives the personal model too few decisions |
| A multiplication question guards the grown-up page | Young children could delete everything |

## Needs Vishali
- Back up the `.fillo-agent` folder in your home folder (the signing key).
- Play 1.3.1 on the OPPO A78 in airplane mode.
- Have a teacher check the ten homework problems in `docs/TEXT-REVIEW.md`.
- Check the wording in `docs/TEXT-REVIEW.md`. An adult should check the distress message and helpline numbers.
- Fill in the [brackets] in `docs/WRITE-UP.md`, `docs/INTERVIEW.md` and `docs/FEEDBACK-FORM.md`.
- Decide on a GitHub repository and on sharing the app.
- For the live crew: create the account, set a spending limit and choose where to host it. See `server/README.md` for the cost.

## Later
- Tamil or Hindi text, a second mission, class mode.
- Add learning speed to the personal model.
- A privacy policy web page, needed for Google Play.
