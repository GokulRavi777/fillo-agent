# 1. Requirements

## The problem
When AI does the thinking, students finish the work and learn less. Working alone at home also means nobody to reason with. Homework Room gives a student a real partner, and AI teammates that ask instead of answer.

## People
| Person | Wants |
|---|---|
| Student, grades 9 to 12 | Help with a hard problem from a classmate who is somewhere else |
| Maths or science teacher | To set group homework and see how each student reasoned |
| Project owner | To run it free and keep students safe |

## Must have (first version)
**Teacher**
- T1. Log in with a teacher code.
- T2. Create a class and add students by nickname. Each student gets a personal code.
- T3. Create homework: the question, a private card for each student, the steps to fill in, the accepted answers and the due date.
- T4. Choose two agents and write custom instructions for each.
- T5. Put two students in a room.
- T6. Read the submitted work, chat, drafts and each student's own explanation, then write feedback.

**Student**
- S1. Log in with a personal code.
- S2. See the homework, their own card and their partner's nickname.
- S3. Chat with the partner and both agents from anywhere.
- S4. Fill in the shared answer steps. The partner sees changes at once.
- S5. Ask an agent directly, for example `@Checker`.
- S6. Write their own explanation. The partner cannot see it before both have written one.
- S7. Submit when both students are ready.
- S8. Leave and come back later without losing anything.

**Agents**
- A1. Reply to what the students actually wrote.
- A2. Ask one question at a time and never give the answer.
- A3. Notice when one student is doing most of the work, and invite the other in.
- A4. Follow the teacher's instructions unless they break a safety rule.

## Agents a teacher can choose
| Agent | Job |
|---|---|
| **Questioner** | Asks why a step works |
| **Checker** | Asks for the evidence, units or calculation behind a claim |
| **Planner** | Helps the group agree what to do next |
| **Learner** | Offers an idea that may be wrong, clearly marked "I'm not sure, check me" |

## "Work must be done in the app"
| The app can | The app cannot |
|---|---|
| Accept work only through the room | Stop a student using a book, another phone or another AI |
| Turn off the paste menu in answer boxes, and show the teacher when a large block of text arrives at once | Prove that someone cheated |
| Keep every draft and who wrote it | |
| Ask each student for their own explanation | |

A large block of text is a reason for a conversation, never proof.

## Later
More than two students, photos of handwritten work, a formula keyboard, voice, AI help for teachers writing homework, notifications, more languages, iPhone, Google Play.

## Not planned
Automatic marks, scores, leaderboards, private student-to-student messages outside a room, public rooms, strangers matched together.

## It works when
1. Two phones on different networks finish one homework with two real AI agents.
2. The teacher can see who contributed what.
3. In the leak tests, no agent message gives an accepted answer.
4. If the free AI allowance runs out, the students can still finish.
5. It costs nothing to run for a small pilot.
