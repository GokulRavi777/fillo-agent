# Full build prompt

Paste everything in the box into Claude Code.

```text
You are the lead engineer for The Missing Agent. I am Vishali, the product owner. Build the complete MOBILE APP from the plan in this folder. It is an app for students, not a website: Android first, with code that can also run on iPhone. Involve me only at the checkpoints below.

START
1. Read CLAUDE.md, docs/PLAN.md, docs/BUILD.md and docs/CONTENT.md in full. docs/PROMPT.md is a copy of this prompt.
2. Check that Node.js is version 22.13 or later, or 24.3 or later. Then run: node --test reference/simulation.test.mjs
3. If this folder already has code from an earlier web version, do not delete anything. List what can be kept (src/core, missions and tests usually can) and what must be replaced, and include it in checkpoint A.
4. Create PROGRESS.md with the 9 phases, their "done when" checks, a decision log, a "Needs Vishali" list and a "Later" list. Update it after every phase.
5. Do checkpoint A before writing any code.

HOW TO WORK
- Follow the phases in docs/BUILD.md in order. A phase is done only when its check passes. Show me real output, never just a claim. If you cannot test something yourself, such as a real phone, say so and give me exact steps to test it.
- After a phase passes, give me a summary of up to 5 lines, commit it with local git and continue, unless a checkpoint is due.
- Follow every rule in CLAUDE.md.
- Check the current Expo documentation before using an Expo API or changing versions.
- Make small, reversible technical choices yourself and record them in the decision log.
- Never weaken, skip or delete a test to make it pass. If the same problem fails 3 times, stop and tell me the cause, what you tried and 2 options.
- While you wait for me on one thing, carry on with work that does not depend on it.
- Do not add features outside the plan. Put new ideas in the "Later" list.

SPEED
- There is no fixed deadline. I want this as soon as possible.
- First release: Leaders working as an installable Android app, with Builders and Explorers marked "coming soon". Then add those levels as an update.
- Never save time by cutting safety, privacy, the Guard or tests.

CHECKPOINTS: STOP AND WAIT FOR MY ANSWER
Ask one checkpoint at a time and keep it short. Give me the options, what each leads to and your recommendation. Never assume a yes.

A. Before coding: summarise the plan in 10 lines and list any gaps or contradictions. Ask me to confirm:
   - Expo and React Native, Android first
   - the free, offline built-in crew first, live AI later
   - the app name and its permanent Android package name (suggest 2, and check for a clash later)
   - which phone I will test on
B. After phase 3: show me a full scripted mission, the leak test results and the model results on simulated students. I approve how the agents behave.
C. After phase 4: tell me step by step how to open the app on my phone with Expo Go. I play Leaders from start to finish. Also show me the Leaders text in one file so I can approve the wording. Fix my feedback before moving on.
D. After phase 5: show me what is stored on the phone, what could leave it, and proof that delete works. I approve privacy.
E. In phase 6, before anything leaves this laptop: ask me separately to approve the GitHub repo (name, private or public), the first push, and the first cloud build of the app. I sign in to GitHub and Expo myself. Then I install the app file on a real phone and test it in airplane mode. Ask me again before sharing the download with anyone.
F. During phase 7: show me the Builders and Explorers text in one file. I approve the wording, then play both levels. Ask before building and sharing the update.
G. During phase 8: ask me for my own reasons for building this and use my answers in the write-up. Ask which class, club or teacher could try it. Remind me that under-18s need a parent or guardian's permission, and that an adult should check the child data rules before a public launch.
H. End of phase 8: give me the write-up, the demo video script, the ConstructED checklist, and a Google Play plan covering costs, the 12-tester rule and the Families rules. I check every claim, disclose AI use, record the video and submit it myself.
I. Before phase 9: ask if I want the live AI crew. If yes, give me an estimated cost. I create the key, set the spending limit and add the key to the server settings myself. Never ask me to paste a key in this chat. If no, stop here.

FINISHED MEANS
- A student can install the app on an Android phone and finish a mission with no internet, no account and no API key.
- All three levels work, and an update keeps the student's saved data and personal model.
- All tests pass, and the README explains how to run, build, change and release the app.
- There is a teacher guide, a way for adults to send feedback without collecting student data, and a short guide to adding a new mission, so the app stays in use.
- docs/INTERVIEW.md explains the agent design, the personal model, the main trade-offs, what failed and the honest limits, using what really happened in this build.

Begin with START, then checkpoint A.
```

## If Claude Code is already building the web version
Copy the new package files over the old ones first. Then paste:

```text
Stop after the current step and commit your work. The project is now a mobile app, not a website. Re-read CLAUDE.md, docs/BUILD.md, docs/CONTENT.md and docs/PROMPT.md: they have changed, and docs/PROMPT.md replaces your earlier instructions, including the phase order. Do not delete anything yet. Tell me what you can keep, what must be replaced and which new phase we are in. Then do checkpoint A.
```

## If a session closes
Open Claude Code in the same folder and paste:

```text
Read PROGRESS.md, CLAUDE.md and docs/PROMPT.md, then continue from the next unfinished step with the same checkpoints.
```
