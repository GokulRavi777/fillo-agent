# 3. Low-level design

## Files
```
src/shared/     used by the app and the server, no device code
  schema.ts       message and request shapes (zod)
  guard.ts        from src/core/guard.ts, changed for homework
  numbers.ts      from src/core/numbers.ts
  safety.ts       from src/core/safety.ts
src/net/        api.ts (requests), room.ts (live connection), outbox.ts (unsent typing)
src/screens/    Login, teacher/*, student/*
src/ui/         existing buttons, colours and agent pictures
server/src/
  index.ts        routes and login check
  directory.ts    Durable Object: people, classes, homework, allowance
  room.ts         Durable Object: one group
  agents/         roles.ts, turn.ts (who speaks), prompt.ts, crew.ts (draft, check, retry)
  model.ts        Model interface, Workers AI and a stand-in for tests
```

## Data
**Directory**
| Table | Fields |
|---|---|
| `teacher` | id, name, code_hash |
| `class` | id, teacher_id, name |
| `student` | id, class_id, nickname, code_hash, permission_confirmed_at |
| `session` | token_hash, person_id, role, expires_at |
| `homework` | id, class_id, title, subject, grade, question, card_a, card_b, steps, answers, agents, due_at |
| `room` | id, homework_id, student_a, student_b, status |
| `allowance` | day, units_used |

**Room**
| Table | Fields |
|---|---|
| `event` | seq, at, who, type, body. Only added to, never edited |
| `step` | id, text, version, last_by |
| `explanation` | student, text, at |
| `ready` | student, work_version |

`steps` is a list of `{ id, prompt }`. `answers` is a list of `{ step_id, accepted: ["9.92"], tolerance }`. `agents` is a list of two `{ role, instructions }`, with instructions up to 600 characters.

Event types: `student_message`, `agent_message`, `guard_blocked`, `step_saved`, `large_insert`, `explained`, `submitted`, `returned`, `feedback`.

## Login
- Codes are random: 20 characters for teachers and 12 for students, without look-alike characters. Only a SHA-256 hash is stored. A fast hash is suitable because the codes are long and random, not chosen by people.
- A correct code returns a random 256-bit session token, kept in Android's secure storage. Sessions end after 30 days.
- Ten wrong codes from one address block it for 15 minutes.
- Creating a teacher needs an invite code held by the project owner.
- A teacher can replace a student's code, which also ends that student's sessions.

## API
| Request | Who | Does |
|---|---|---|
| `POST /login` | anyone | code to session |
| `POST /teachers` | invite code | new teacher |
| `POST /classes`, `POST /classes/:id/students` | teacher | set up |
| `POST /homework`, `PUT /homework/:id` | teacher | write homework. No question changes once a room is open |
| `POST /homework/:id/rooms` | teacher | pair two students |
| `GET /home` | both | their own list |
| `GET /rooms/:id/review` | teacher | everything in the room |
| `POST /rooms/:id/feedback` | teacher | feedback, or return for changes |
| `DELETE /students/:id`, `DELETE /classes/:id` | teacher | delete the data |
| `GET /rooms/:id/live` | the two students | live connection |

The server checks ownership on every request. A student's reply never contains the accepted answers, the partner's card, the agents' instructions or the partner's explanation before both are written.

## Live messages
| Phone sends | Room sends |
|---|---|
| `join { lastSeq }` | `state` and any missed events |
| `say { clientId, text }`, up to 1,000 characters | `event` |
| `save_step { id, text, version }` | `step`, or `conflict` with the newer text |
| `explain { text }` | `explained { who }`, without the text |
| `ready { workVersion }` | `ready { who }`, then `submitted` |
| `typing` | `typing`, `agent_thinking`, `ai_resting`, `support` |

- The session token travels in a request header, never in the address.
- `clientId` stops a message being saved twice after a reconnect.
- Editing any step clears both "ready" marks.
- The [hibernation API](https://developers.cloudflare.com/durable-objects/best-practices/websockets/) lets quiet rooms sleep without using the allowance.

## Who speaks, and when
Code checks these in order after each student message or saved step:

1. Room submitted, allowance reached or an agent already writing: nobody.
2. A student named an agent: that agent.
3. One student wrote more than 75% of the last 12 student messages: Planner, or the first agent, invites the other student by role ("Student B").
4. A step was saved without a reason: Checker, or the first agent.
5. Four student messages since an agent last spoke: the agent that has been quiet longest.
6. Otherwise: nobody.

Limits: one agent at a time, no agent replies to another agent, 40 agent messages in a room, 15 seconds for each call. The settings live in one file so they can be tuned after testing.

## What the AI receives
**Order of importance, stated in the prompt:** safety rules, then role, then teacher's instructions, then the chat. Teacher and student text is marked as content, never as new rules.

| Sent | Never sent |
|---|---|
| Role and teacher's instructions | Accepted answers |
| Question, step prompts and current steps | Card A and Card B |
| Last 20 messages, as "Student A" and "Student B" | Nicknames, class or teacher |
| That each student holds different information | Private explanations |

The reply must be `{ "text": "..." }`, which is checked before use.

## Guard
| Check | Result |
|---|---|
| Contains an accepted answer or an equal number, unless a student already wrote it | Block |
| Says a step is right or wrong as a fact | Block |
| More than one question, or more than 60 words | Block |
| Labels or marks a student | Block |
| Asks for personal details, or includes a link | Block |
| Contains a calculation that code finds to be false | Block |

First block: one more try with the reason. Second block: the agent stays quiet, and the teacher can see why.

**Limit:** the Guard matches numbers and patterns. It does not understand algebra, so it can miss an answer written in an unusual form. Teachers should list the forms they accept.

## Submitting
All steps have text, both explanations are written, both students sent at least one message or step, and both are ready for the same version. Late work can still be submitted, and the teacher sees the date.

If a partner never joins, the teacher can change the partner or allow a solo submission.

## If something fails
| Problem | What happens |
|---|---|
| Phone goes offline | Typing is kept on the phone and sent on reconnect |
| AI slow, refused or out of allowance | "Your AI teammates are resting. You can carry on together." |
| Both edit one step | The second sees the newer text beside their own and chooses |
| Free server limit reached | Clear message with the reset time. Saved work is safe |

## Sample homework (grade 11 physics)
**Question:** A ball is thrown from a roof towards a wall. Does it clear the wall, and by how much?

- **Card A:** The roof is 15 m high. The ball leaves at 20 m/s, at an angle θ above the horizontal, with sin θ = 0.6 and cos θ = 0.8.
- **Card B:** The wall is 30 m away and 10 m high. Use g = 10 m/s². Ignore air resistance.

| Step | Accepted |
|---|---|
| Time to reach the wall | 1.875 s (30 ÷ 16) |
| Height of the ball at the wall | 19.92 m (15 + 12 × 1.875 − 5 × 1.875²) |
| Does it clear, and by how much? | Yes, by 9.92 m |

This is typed in through the teacher screens like any other homework. It is not built into the app.
