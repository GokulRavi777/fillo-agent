# The Missing Agent: complete project document

Dec 25, 2026 · Vishali · Live version with diagrams: https://claude.ai/artifact/FuDMKAG4rvh547faHewGX2

The Missing Agent is a mobile app where a team of AI agents cannot finish a real mission until a student fills the empty seat on the team. Version 1.0 is one complete mission for students aged 6 to 18, in three levels. It is built for Android first, works without internet, and is released as soon as the first level is ready.

## The problem

When AI does the thinking, students finish the work and learn less. In a [field experiment with nearly 1,000 high school maths students](https://ideas.repec.org/a/nas/journl/v122y2025pe2422633122.html), a standard chat assistant raised practice grades by 48%. Once it was taken away, those students scored 17% worse than students who never had it.

The same study found that a tutor with safeguards largely avoided the harm. How the AI is designed decides whether students learn.

Most AI learning tools share one weakness: the student can be passive and the work still gets done. The Missing Agent removes that option, because the mission stops without the student’s reasoning.

**Who it is for**

- **Students aged 6 to 18**, learning maths and science in three levels: Explorers (6 to 9), Builders (10 to 13) and Leaders (14 to 18).
- **Teachers** who want to see how a student reasons, not only whether the answer was right.
- **Clubs and home learners** who need an app that works offline with no account.

**The learning goal:** a student can explain why a plan works or fails, using evidence, and can change their mind when the evidence changes.

## What exists, and what is different here

Multi-agent learning systems already exist, so the project should not claim to be the first. A short search found no product or paper that leaves a team role empty for the student, matches it to their strength, and then moves it towards their weaker areas. That is not proof that none exists.

| Existing work | What it does | What The Missing Agent changes |
| --- | --- | --- |
| [Beyond the AI Tutor](https://arxiv.org/html/2604.02677v1) | A tutor agent plus peer agents that make mistakes. Unassisted test accuracy was about 65%, against 59% with a tutor alone and 42% with neither. | The agents need the student’s work, so the student is a teammate and not the person being helped. |
| [OnlineMate](https://arxiv.org/pdf/2509.14803) | Teacher and classmate agents that infer a student’s state. Tested with simulated students. | What the student decides changes a working simulation, not only the conversation. |
| [AI peers for middle school maths](https://arxiv.org/html/2601.17962) | 24 students in grades 6 to 8 helped design AI peers. They wanted hints before answers and control over the AI. | Both wishes are rules here: the crew never gives the answer, and the student can always swap seats. |

**The original idea in one line:** AI teams usually add an agent to help the student. This one learns which skill to remove from the team so that it needs this particular student.

## How a student plays it

This is the full Leaders version, designed to take 20 to 30 minutes. The younger levels are shorter and simpler. It has three chapters, and the student’s seat changes in each.

1. **Opening question.** The student explains a short puzzle in their own words. The app keeps the answer for the end and gives no mark.
2. **Meet the Scout.** Four quick situations ask “What would you look at first, and why?” There are no wrong choices. The Scout notes where the student naturally starts.
3. **Chapter 1, the strength seat.** The Director leaves empty the seat that fits the student best and says why. The student can take it or choose another.
4. **The student does the job.** They read the evidence, make a decision and explain it to the crew.
5. **The plan runs.** The village lives through 90 days in front of them. If the reasoning has a gap, the plan breaks on a particular day.
6. **The crew asks.** The agent whose work was damaged asks a question about what happened. It never gives the answer. The student revises as often as they like.
7. **Chapter 2, the growth seat.** The empty seat moves to the area where the student showed the least so far. More support is available here.
8. **Chapter 3, the lead seat.** Something changes in the village and the crew disagree. One agent is confidently wrong. The student questions them, decides and defends the decision.
9. **Closing question.** The student explains a new puzzle with the same hidden idea in a different setting.
10. **Thinking report.** Their first and last explanations appear side by side, with what changed. They can save it or show it to a teacher.

**Design rules**

- No scores, timers, streaks or leaderboards. The village shows whether the plan works.
- A strength is a starting point, not a label. The Scout says “you started from the numbers”, never “you are a numbers person”.
- A wrong plan is useful. It leads to a specific event to investigate, not a red cross.
- Help fades. Hints are offered in Chapter 2 and must be asked for in Chapter 3.

## Three levels for ages 6 to 18

A 6-year-old and an 18-year-old cannot use the same screen, so the mission has three levels. All three share the same village, crew, simulation method and big idea: plenty early does not help later unless you save it.

|  | Explorers, 6 to 9 | Builders, 10 to 13 | Leaders, 14 to 18 |
| --- | --- | --- | --- |
| **Mission** | Ten Dry Days | Ninety Dry Days, guided | Ninety Dry Days, full |
| **Time** | About 10 minutes | About 20 minutes | 20 to 30 minutes |
| **How they answer** | Tap, drag and count pictures. Every line can be read aloud. | Choose, calculate and write one or two sentences | Calculate, write and defend a decision |
| **Maths** | Counting and comparing up to 50 | Multiplying, fractions, reading a graph | Percentages, rates, averages that mislead |
| **Leaks** | None | “1 litre in every 5 leaks away” | “Pipes lose 20%” |
| **Gap in the crew** | One small job at a time | One seat | One seat, then the whole team to lead |
| **Crew** | Built-in crew only | Built-in crew only | Built-in crew, or live AI crew with permission |
| **Adult** | Plays beside the child or sets it up | A parent or teacher sets it up | Student plays alone |

**Explorers: Ten Dry Days.** The village needs 5 buckets of water a day. The spring gives 8, 8, 7, 6, 5, 4, 4, 3, 3 and 2 buckets, which is exactly 50 for 10 days. The child picks a jar to save the extra water.

| Jar | What happens |
| --- | --- |
| No jar | Water runs short on day 6 |
| Holds 3 buckets | Water runs short on day 8 |
| Holds 6 buckets | Water runs short on day 10 |
| Holds 10 buckets | Everyone has water every day |

The student chooses a level, not an exact birth date, and can move up or down at any time. Each level has its own pretrained starter model, because a hard task for a 7-year-old is easy for a 15-year-old.

## The agent framework

The AI agents handle conversation and judgement. Ordinary code handles facts, numbers and rules, so an agent cannot invent a result.

Flow: agents (Scout, Director, Crew, Mirror) read and write the shared board; every agent message passes the Guard before the student sees it; the student's decisions go to the board; the simulation reads the plan from the board and posts results back.

*Diagram: Agents talk, and code decides what is true (agent framework · 4 agent types, 3 code parts)*

Student in the empty seat · Decides, explains and revises. Can swap seats at any time.\
Guard · Blocks any agent message that gives away the answer or does the student's job\
Scout · Finds where the · student starts from\
Director · Picks the empty seat · with the personal model\
Crew · Do the other jobs, · ask why plans break\
Mirror · Compares the first · and last answers\
Shared board · Ordered log of every decision, result and message\
Village simulation · Runs the plan for 90 days and reports what breaks, and when\
Shaded: ordinary tested code. Outlined: AI agents. Blue: the student.

| Part | Reads | Produces | Must never |
| --- | --- | --- | --- |
| **Scout** | The four warm-up answers, which also set the first values of the personal model | A starting-point profile, with the student’s own words as evidence | Label the student or rank them |
| **Director** | The personal model, past chapters and swaps | The empty seat, the reason, and the level of help | Force a seat on the student |
| **Crew** (Meera, Arun, Zoya, Dev) | The board and the simulation result | Their own part of the plan, and one question when it breaks | Give the answer or fix the student’s work |
| **Mirror** | The opening and closing explanations | A side-by-side report with quotes | Give a mark |
| **Guard** (code) | Every agent message | Pass, retry or replace | Let an answer through |
| **Simulation** (code) | The full plan | The day-by-day result | Depend on an AI model |

**How one turn works**

1. The student submits a decision and an explanation. Both go on the shared board.
2. The simulation runs the whole plan and posts what happened.
3. The crew member affected most reads the board and drafts one question.
4. The Guard checks the draft for the correct value, for wording that gives the answer, and for length.
5. If the draft fails, the agent tries once more. If that fails, a prepared question is used.
6. The student replies or revises, and the loop repeats.

**Two ways to run the agents**

- **Live crew:** each agent is powered by an AI model and responds to what the student actually wrote.
- **Built-in crew:** each agent follows written rules and prepared questions. It needs no key, costs nothing and works if the AI service is down.

Both use the same interface, board, Guard, simulation and personal model. The built-in crew cannot understand free writing as well as a live model, so the app will say which crew is playing.

**A “Behind the crew” panel** shows every agent step: what it read, what it proposed and what the Guard did. It makes the system open to students, teachers, judges and interviewers.

## A personal model for every student

Every student gets their own small machine learning model. It arrives pretrained, then keeps learning from that one student, on that student’s device. With 1,000 students there are 1,000 different personal models, and none of them is sent to us.

**What the model predicts:** whether this student’s next decision is likely to hold, given the seat, the difficulty and the help offered. The Director uses that to choose the next seat, the right level of challenge and how much help to give.

**Two parts**

- **Starter model:** a small neural network of about 130 numbers, pretrained and the same for everyone. It means the app is useful from the first decision.
- **Personal layer:** six numbers that belong to one student. Four describe the four seats, one describes how much help makes a difference, and one is their general level. Only this part trains on the device.

**How it learns**

1. The student makes a decision, and the simulation shows whether it held.
2. The device adds that result to the student’s private history.
3. The personal layer retrains in under a millisecond. This was measured on our test computer, and phones will be slower.
4. The Director reads the new estimate before choosing what comes next.

**Why the whole network is not retrained:** one student makes a few dozen decisions, which is too few to retrain a network without it learning noise. Training a small personal layer on a shared base is reliable with little data.

*Chart: The personal model pulls ahead as it sees more decisions (trial with 1,000 simulated students, 60 decisions each · not real student data)*

Outcomes predicted correctly, % (axis starts at 50, the level of a coin toss)\
Which of the student's decisions\
Best possible\
Starter model only\
Personal model

In a first trial, the personal model gained little in the first five decisions and was about 5 points better by decisions 41 to 60. The students were simulated with rules that suit the method, so this shows that the training works, not that real students will benefit. [Published research on knowledge tracing](https://kilthub.cmu.edu/articles/journal_contribution/Individualized_Bayesian_Knowledge_Tracing_Models/6475793) also found that student-specific settings improve prediction. It found learning speed the most useful one, so that is the next number to add.

**What this means for the design**

- **Continued use matters.** One mission may give only 10 to 20 decisions. “Quick jobs”, two-minute tasks for each seat with fresh numbers each time, give students a reason to return and give the model more to learn from.
- **The student can see and correct it.** A page called “What my crew has learned about me” shows the estimates in plain words. The student can disagree, reset it or delete it.
- **It belongs to one device.** Uninstalling the app removes it. A save file lets a student move it to another device, and separate player profiles keep students apart on a shared phone or tablet.
- **It is not a personal chatbot.** The live crew still uses Claude for language. Claude is told the seat and the help level, never the personal model or the history.

**Where the pretraining data comes from:** simulated students at first, because no real data exists yet. After the pilot, the starter model can be improved with results from students who choose to share them, with permission.

## The unlearning crew: what makes this project unique

Machine learning is normally used to make AI agents more capable. Here it decides what the agents should not be able to do, so that the gap left in the team fits one student.

Loop: personal model → Director rehearses each gap → crew loses one skill → student fills the gap → simulation runs with and without the student → device trains the personal model → back to the start.

*Diagram: The crew learns what to leave for this student (the unlearning crew · one loop per decision)*

Personal model · What this student can do\
Director rehearses · Tries each possible gap\
Crew loses one skill · Its evidence is withheld\
Student fills the gap · Decides and explains\
Simulation runs twice · With and without the student\
Device trains · The personal model updates

**1. The Director rehearses with the student’s model.** Before each chapter it tries 12 possible gaps on the device: four seats, each with three levels of help. It looks for a gap where the student has about a 70% chance of success, which is hard but possible.

**2. The crew really loses that skill.** The agents are not pretending. The evidence for that job is withheld from them, so they fall back on the tempting mistake for that seat. For example, without a Builder the crew trusts the average and plans no tank.

**3. The simulation runs twice.** One run uses the student’s decision and the other uses the crew’s mistake. The difference is what the student added: “With your tank, Neerur had water for 33 more days.”

**4. The model learns, and the crew steps back.** As the student grows, the crew gives up more skills. In the last chapter the student leads.

**What it replaces:** scores and points. The student sees how much the team needed them, measured by the simulation and not by an AI’s praise.

**First trial:** the Director was tested on 400 simulated students. A gap counted as a good fit when the true chance of success was between 55% and 85%. By decisions 41 to 60, the personal model gave a good fit 73% of the time, against 52% with the starter model and 43% when choosing at random. In the first five decisions, the personal and starter models were level at 53%.

**How to describe it honestly:** adaptive difficulty, multi-agent tutors and [simulated students](https://www.microsoft.com/en-us/research/wp-content/uploads/2026/09/StudentSim.pdf) already exist. Two searches found nothing that uses a student’s own model to remove skills from an AI team and then measures the student’s contribution by running the mission without them. Say “we have not found this elsewhere”, not “we are the first”.

## The first mission: Ninety Dry Days

Neerur is a fictional village with a 90-day dry season ahead. The team must plan its water with ₹20 lakh. The village, its costs and its test results are invented for the game; the per-person amount and the safety limits are real Indian standards.

**The village**

- 480 people, each needing 55 litres a day, the [minimum service level under Jal Jeevan Mission](https://pib.gov.in/PressReleasePage.aspx?PRID=2098651).
- 80 farm animals, each needing 30 litres a day.
- Pipes that lose 20% of the water sent through them.
- Three possible sources and three neighbourhoods.

*Chart: The spring falls below what the village needs from day 58 (mission model · invented village, 90 days)*

Litres a day\
Day of the dry season\
Village needs\
Spring gives

The spring gives 38,875 litres a day on average, which is more than the 36,000 needed. The village still runs dry without storage, because the extra water comes early and the shortage comes late. This is the main idea of the mission.

### The four seats

| Seat | Crew member | Strength it uses | The decision |
| --- | --- | --- | --- |
| Estimator | Meera | Working with quantities | How much water must be sent out each day? |
| Investigator | Arun | Testing evidence | Which source is safe, and with what treatment? |
| Builder | Zoya | Seeing how parts connect over time | How big must the storage tank be? |
| Advocate | Dev | Seeing other people’s side | Where should the six taps go, and why is that fair? |

### Answers and the mistakes worth learning from

This table is for builders and teachers. The app never shows it to students.

| Seat | A plan that works | Tempting mistake | What the student sees |
| --- | --- | --- | --- |
| Estimator | (480 × 55 + 80 × 30) ÷ 0.8 = **36,000 litres a day** | Forgetting the leaks: 28,800 | The village is 5,760 litres short every day |
| Estimator | Same | Adding 20% instead of dividing by 0.8: 34,560 | The village is 1,152 litres short every day |
| Investigator | **Spring**, with sand filter and chlorine | Choosing the well because its water looks clear | Its nitrate is 80 mg/L, and the limit is 45 |
| Investigator | Same | Choosing the borewell and boiling the water | Its fluoride is 3.0 mg/L, the limit is 1.5, and boiling does not remove it |
| Builder | **145,000 litres or more**, up to the 200,000 the budget allows | No tank, because average supply beats average need | The first dry day is day 58 |
| Builder | Same | Storing one day of water: 36,000 | The first dry day is day 74 |
| Advocate | Hill **1**, Middle **3**, Lake **2**: at most 90 people a tap | Two taps each, because equal sounds fair | Middle has 135 people a tap and needs 12.4 hours a day to fill everyone’s share |

Hill has 90 people, Middle 270 and Lake 120. Each tap fills 10 litres a minute and can stay open for 9 hours a day. The nitrate and fluoride limits come from the [Indian drinking water standard, IS 10500](https://iitk.ac.in/iwd/wq/drinkingwater.htm).

The crew’s plan costs ₹16 lakh: ₹12 lakh for a 150,000-litre tank, ₹3 lakh for treatment and ₹1 lakh for taps. That leaves ₹4 lakh for the last chapter.

### Chapter 3: the lead seat

On day 30, 60 people arrive from a flooded village and settle near Lake. With no change, the water now runs out on day 75. The crew bring three proposals, and one of them will not work.

| Proposal | Who argues for it | What the simulation shows |
| --- | --- | --- |
| Spend ₹4 lakh on a tank 50,000 litres bigger | Zoya, who says average supply still beats average need | Zoya’s average is correct, but the water runs out on day 81 |
| Spend ₹4 lakh on fixing pipes, cutting leaks from 20% to 5% | Arun | The water lasts, and the tank never drops below about 74,000 litres |
| Cut everyone to 45 litres and spend nothing | Meera | The water lasts, but everyone gets less than the 55-litre minimum |

Fixing the pipes is the strongest plan. Cutting the share can be defended if the student faces the cost to people. The student wins by finding the gap in Zoya’s argument and explaining their choice, not by agreeing with the crew.

## Technology

The Missing Agent is a real mobile app, built once for Android and iPhone. The first version runs fully on the device, with no internet, AI key, server or student account.

| Layer | Choice | Why |
| --- | --- | --- |
| Interface | React Native, Expo and TypeScript | One codebase for Android and iPhone, and it can be tried on a phone while it is being built |
| Agent engine | Plain TypeScript, separate from the interface | Can be tested without a phone and is easy to explain in an interview |
| Mission content | Mission files holding story, seats and evidence, each with its own simulation | New missions can be added without changing the agents |
| Live agents | Optional later: one small server function calling the Claude API | The key stays on the server, and students never see it |
| Saved progress and personal model | The student’s own device, in a local database | The model trains where the data is, so progress and history never need a server |
| Tests | Vitest for the engine, simulated students, and play tests on real phones | Every number and rule in this document becomes a test |
| Building and sharing | [Expo free build service](https://expo.dev/pricing) | Makes an Android app file in the cloud, so a heavy Android setup on the laptop is not needed |

**How students get the app**

| Stage | How | What to know |
| --- | --- | --- |
| While building | Open it on a phone through the Expo Go app | Works for Android and iPhone |
| First release | Download and install an Android app file (APK) | Android shows a warning for apps from outside the Play Store |
| Wider release | Google Play | A new personal account must first run a [closed test with 12 testers for 14 days](https://support.google.com/googleplay/android-developer/answer/14151465?hl=en-IN) |
| iPhone release | Apple App Store | Needs a paid Apple developer account |

Google is also starting to require [developer verification](https://support.google.com/android-developer-console/answer/16561738?hl=en) for apps installed outside the Play Store. It is due to expand worldwide in 2027, so Google Play is the right long-term home.

**Why no agent library:** the order of turns is fixed by the game, so the engine is a small state machine with a shared log. A general agent library would add weight and hide the part worth showing.

**Choice of AI model**

- The Claude API can be used in products for minors if the [safeguards for organisations serving minors](https://support.claude.com/en/articles/9307344-responsible-use-of-anthropic-s-models-guidelines-for-organizations-serving-minors) are in place.
- The Gemini API is ruled out. Its [terms](https://ai.google.dev/gemini-api/terms) do not allow apps directed at, or likely to be used by, people under 18.
- The planned model is Claude Opus 5.6, at $4 per million input tokens and $20 per million output tokens. A rough estimate is $0.25 to $0.30 per full mission, assuming about 20 agent turns.
- Claude Sonnet 5.6 costs half as much. The model is one setting, so it can change after testing.
- A daily limit will cap spending. When it is reached, the built-in crew takes over and the student can keep playing.

## Safety and privacy for students

The app collects no names, emails or accounts, and it says clearly that the crew are AI agents.

- **Data:** progress and explanations stay in the student’s device, with a button to delete them. The first version is built without internet permission and with Android backup turned off, so the app itself cannot send this data anywhere.
- **Live crew:** what a student types is sent to the AI provider to get a reply, and the provider may keep it for a limited time. The app says this before the live crew starts and asks students not to type personal details.
- **Staying on the mission:** agents only discuss the mission. The server builds every instruction, so the key cannot be used as a general chatbot.
- **Harmful content:** messages are checked before and after the model. If a student writes something that suggests they are in distress, the crew stops the game and points them to a trusted adult and local help.
- **Access:** the design targets keyboard use, screen readers, strong contrast, reduced motion and small phones.
- **Before a public launch with the live crew:** add a privacy page and parent or school permission for every student under 18, and have an adult check the child data rules that apply. This is not legal advice.

**Extra rules for the younger levels**

- **Under 14, nothing is sent to an AI provider.** Explorers and Builders always play with the built-in crew, so their words stay on the device.
- **Explorers never need to type.** They tap, drag and listen, and no recording is made.
- **No outside links, adverts or chat with other people** in any level.
- **A grown-up page** explains the app, shows what the personal model has learned and has the delete button.

**India’s child data rules:** from 13 May 2027, organisations must get [verifiable parental consent before processing a child’s personal data](https://www.hlc.com/en/publications/indias-digital-personal-data-protection-act-2023-brought-into-force-), and tracking children is restricted. Keeping the personal model on the device means we do not collect that profile. A legal check is still needed, because the model does learn from a child’s behaviour.

## How we will know it works

The main measure is whether a student explains a new problem better after the mission, without AI help. Nothing has been tested yet; the figures below are targets.

**The opening and closing questions share one hidden idea in two settings**

- **Opening:** “A hostel’s water tank gets more water in a term than the students use. It still runs dry in the last week. How could that happen?”
- **Closing:** “A shop earns more in a year than it spends. In August it cannot pay its rent. How could that happen?”

Builders get the same questions in simpler words. Explorers answer with pictures: which squirrel will still have nuts on the last cold day, the one that eats everything early or the one that stores some?

**Four signs of reasoning, each marked present or not yet**

1. Uses a fact or number from the situation.
2. Explains how one thing leads to another.
3. Considers timing, limits or who is affected.
4. Says what would change their mind, or how they would check.

**Three stages of testing**

| Stage | Who | What we check | Target |
| --- | --- | --- | --- |
| 1. Automatic | Simulated students: strong, tempted by common mistakes, and guessing | Every mistake in the mission table breaks the plan in the stated way, no agent message gives away an answer, and the personal model predicts better than the starter model | All pass before launch |
| 2. Small pilot | 6 to 10 real students, at least 2 from each level, before the deadline if possible | Where they get stuck, whether they finish, and whether they revise after a break | 7 in 10 finish, and most revise at least once |
| 3. Classroom study | Two similar groups of 20 to 30 students from one level, after the hackathon | One group plays; the other reads the same material and answers questions. Two people mark explanations without knowing the group. | The mission group gains more signs of reasoning |

**What could mislead us:** a small pilot cannot prove learning, and simulated students only test the software. The write-up should say both. Students under 18 need a parent’s or school’s permission before their answers are used.

## Launch, and keeping it in use

The project stays alive if it costs almost nothing to run, is easy for a teacher to use and is easy to extend.

**What keeps it running**

- The built-in crew works with no AI bill, so the app does not stop when credits run out.
- The first version works offline, so there is no server to maintain.
- Automatic tests run on every change, so an update cannot quietly break a mission.

**What brings students to it**

- One app that opens straight into the mission, with no sign-up and no internet needed after installing.
- A one-page teacher guide: a 40-minute lesson plan, discussion questions and how to read the thinking report.
- A first group of real users: one class, one teacher or one school club that Vishali can reach.

**What comes next**

| Version | What it adds | When |
| --- | --- | --- |
| 1.0 | Android app with the personal model, built-in crew and thinking report. Leaders first, then Builders and Explorers as updates | As soon as Leaders passes its checks |
| 1.1 | Quick jobs so the personal model keeps learning, fixes from the pilot, Tamil or Hindi text | January 2027 |
| 1.2 | The optional live crew, a second mission, such as food waste or a heatwave plan, and a guide for writing missions | February 2027 |
| 2.0 | Class mode, where several students fill different empty seats on one team, and federated learning, where devices improve the starter model without sharing answers | After the classroom study |

The app does not track students. To see whether it is in use, look at download counts, ask teachers how many students finished a mission, and collect feedback forms from adults.

## Build order

There is no fixed deadline, and the aim is to release as soon as possible. The Leaders level goes out first, and the other levels follow as app updates. ConstructED 2026 still closes on 29 December at 11:15 AM IST if Vishali wants to enter.

| Step | Claude Code does | Vishali does |
| --- | --- | --- |
| 1. Engine | Simulation, agents, Guard and personal model, all tested | Approves how the agents behave |
| 2. Leaders on a phone | Screens, village scene, saving and privacy | Plays it on a phone and approves the wording |
| 3. First release | Installable Android app | Approves the release and shares it with the first students, with permission |
| 4. All ages | Builders and Explorers, released as an update | Plays both levels and collects feedback |
| 5. Use and entry | Teacher guide, write-up and demo script | Records the video and submits |
| 6. Optional | Live AI crew for ages 14 and up | Decides on cost and creates the key |

**If time runs short,** cut in this order: the live crew, then the growth chapter, then the video. If a level is not ready, label it “coming soon” and do not ship it half-finished. Never cut the lead chapter, the breaking simulation or the opening and closing questions.

### Fit with the judging criteria

| Criterion | Weight | Where we earn it |
| --- | --- | --- |
| Clarity and significance of the problem | 30% | One clear problem, backed by a field experiment with nearly 1,000 students |
| Creativity and originality | 25% | The unlearning crew: each student’s private model decides which skill the AI team gives up |
| Quality of the solution or prototype | 25% | A working, tested app that anyone can install on an Android phone |
| Depth of evaluation and planning | 20% | Matched questions, simulated students, a pilot, a study plan and stated limits |

The [hackathon page](https://constructed-2026.devpost.com/) requires only the write-up. A prototype link, a GitHub repository and a demo video are optional. The plan is to include all three, with the prototype link pointing to the app download. The video matters more now, because some judges will not install an app. The write-up will also say how AI was used, which the page encourages.

## Interview preparation

**The 30-second version:** “Most AI tutors help the student, so the student can stay passive. I turned that round. A team of AI agents has a real mission and one empty seat, and the plan fails without the student’s reasoning. Agents handle the conversation, tested code decides what is true, and the empty seat moves from the student’s strength to their weaker areas.”

**Questions to expect**

- **Why several agents and not one chatbot?** Each has a different job, different information and a different limit. The Director needs the student’s history but not the answers. The Crew need the simulation result but not the student’s profile. Separate roles keep each agent simple, limited and testable.
- **How do you stop the AI giving wrong facts?** It never decides facts. The simulation calculates every result, and agents may only talk about what is on the board.
- **How do you stop it giving away the answer?** A code check reads every message before the student sees it. A failed message is retried once, then replaced with a prepared question.
- **Isn’t this learning styles?** No. The Scout only picks a comfortable first seat. The student then works in their weaker area and finally leads the whole team.
- **What happens when the AI is down or too expensive?** The built-in crew takes over through the same interface, and the mission continues.
- **How do you know students learn?** We do not know yet. The design compares explanations of two different problems with the same hidden idea, and a classroom study is planned.
- **What was the hardest decision?** Letting an agent be confidently wrong. It teaches students to question AI, but it only works because the simulation shows the truth afterwards.

**If they ask what is unique:** “Everyone uses machine learning to make agents smarter. I use it to decide what my agents should give up, so the gap fits each student. Then I run the mission with and without the student, to show them exactly what their thinking was worth.”

**Questions about the personal model**

- **Where is the machine learning?** In two places. Each student has a small model that trains on their own device, and the live crew uses a large language model.
- **Why not train a large model for each student?** One student gives too little data, and it would be too heavy for a phone. A shared base with a small personal layer learns from a few dozen decisions.
- **Why on the device?** The data is about minors, so the safest place for it is with the student. It also costs nothing to run for 1,000 students.
- **How do you know it learns?** We compare its predictions with the untrained starter model on decisions it has not seen yet.

**If they ask how one app suits ages 6 to 18:** “The big idea stays the same, and the way in changes. A 6-year-old picks a jar to save buckets. A 17-year-old finds why an average hides a shortage. Both learn that plenty early does not help later unless you save it.”

**Be ready to show:** a plan breaking, the “Behind the crew” panel, a blocked message, and one test.

## Risks

| Risk | What we do about it |
| --- | --- |
| Too much to build at once | One mission only. The Leaders level is built first, and the other levels reuse its code |
| The live crew gives away an answer | The Guard checks every message, and tests try to trick it |
| Students find the reading heavy | Three reading levels, read-aloud for the youngest, short evidence cards, and the pilot |
| The Scout judges a student wrongly from four answers | It is only a starting point. The personal model corrects it over time, and the student can swap seats or correct the model |
| A similar product turns up | Claim the design choices, not to be the first |
| Nobody uses it after the hackathon | One committed class or club before version 1.1 |

## Decisions for Vishali

- [x] Approve this plan, or comment on what should change
- [ ] Confirm Android first, with the free built-in crew
- [ ] Name one class, club or teacher who can try it
- [ ] Age group: 6 to 18, decided on 25 December

## Sources

- [Generative AI without guardrails can harm learning, PNAS 2025](https://ideas.repec.org/a/nas/journl/v122y2025pe2422633122.html)
- [Beyond the AI Tutor: Social Learning with LLM Agents](https://arxiv.org/html/2604.02677v1)
- [OnlineMate](https://arxiv.org/pdf/2509.14803)
- [Designing AI Peers for Collaborative Mathematical Problem Solving](https://arxiv.org/html/2601.17962)
- [Jal Jeevan Mission service level, Press Information Bureau](https://pib.gov.in/PressReleasePage.aspx?PRID=2098651)
- [IS 10500 drinking water limits, IIT Kanpur](https://iitk.ac.in/iwd/wq/drinkingwater.htm)
- [Guidelines for organisations serving minors, Anthropic](https://support.claude.com/en/articles/9307344-responsible-use-of-anthropic-s-models-guidelines-for-organizations-serving-minors)
- [Gemini API terms](https://ai.google.dev/gemini-api/terms)
- [Expo pricing](https://expo.dev/pricing)
- [ConstructED 2026](https://constructed-2026.devpost.com/)
