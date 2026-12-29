# Privacy: what is stored and what can leave the phone

## Stored on the phone, in one private database file (`fillo.db`)
| What | Why |
|---|---|
| A nickname, a picture and a level for each student. No email, and please do not use a full name | To keep students apart |
| A scrambled form of the PIN, if the student makes one | To keep other children out. It is not strong security |
| Lessons: the step reached, results, days used and the latest explanation | To carry on later and show progress |
| Homework: the teacher's nickname and scrambled PIN, the problem, the teacher's note, and every answer, reason and agent message | So the student can carry on, the agent can use the student's reasons next time, and the teacher can read it on this phone |
| The current mission: decisions, explanations and the log shown in "Behind the crew" | To carry on after closing the app |
| The quick job in progress: which job, its number seed and the last answer | To carry on after closing the app |
| Half-typed answers | So a phone call loses nothing |
| The personal model: four starting values, corrections, past decisions (seat, difficulty, help, held or not) and six numbers | To choose the next job |

If something a student writes sounds like distress, those words are not stored.

## What can leave the phone
| Route | When |
|---|---|
| Save file | Only when someone taps "Save file" on the grown-up page and picks where to send it. It contains the student's explanations and model. |
| Thinking report | Only when someone taps "Save or show a teacher" and picks where to send it. It contains the student's explanations. |
| Anything else | None. The release has no internet permission, no analytics and no crash reporting, and Android backup is off. |

Copies made for sharing are removed the next time the app starts, and when a player is deleted. A file that was already sent somewhere else is outside the app's control.

Reading aloud uses the phone's own speech app. Fillo Agent only picks voices that are not marked as needing a network.

## The optional live version
This is a separate build for ages 14 and over. It is not the normal release, and it has not been given to anyone. It has internet permission, and its AI crew stays off until a grown-up turns it on for that visit.

When it is on, some crew moments in Leaders send three things to our server, which passes them to an AI provider (Anthropic): the results on the board, a prepared crew line and the student's current words. The personal model, past answers and player are never sent. Our server does not store or log the text. The provider may keep it for a limited time. Explorers and Builders never use it.

## Deleting
The grown-up page opens after a multiplication question. This stops young children from deleting work by accident. It is not a password.

"Delete everything" removes every student, teacher and piece of homework. The database overwrites deleted data and is then rebuilt. A test (`src/storage/storage.test.ts`) saves a secret phrase, deletes, and checks that the phrase is no longer in the raw file.

## Before a public launch
An adult should check the child data rules that apply. In India, rules on verifiable parental consent apply from 13 May 2027. Google Play also requires a privacy policy on a public web page. This page is not legal advice.
