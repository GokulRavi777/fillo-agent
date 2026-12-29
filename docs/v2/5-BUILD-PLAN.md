# 5. Build plan

## What is removed, kept and new
Nothing is lost: version 1.2.0 stays in git on the `subjects` branch, and its app file stays in `release/`.

| Removed | Kept | New |
|---|---|---|
| 36 fixed lessons and Quick jobs | Expo project and Android build | Teacher and student logins |
| Water mission and simulation | Buttons, colours and agent pictures | Live rooms |
| Explorers and Builders | Guard, number reader and distress check, adapted with their tests | Real AI agents |
| Written buddy lines | Signing key | Homework and review screens |
| Personal model and Director | | Cloudflare server |
| Offline build, device profiles, MCP and LangGraph server | | |

The old app has a saved player on the test phone. Version 2.0 will install as a **separate app** (`org.filloagent.room`), so that data is not touched.

## Milestones
Each is finished only when its check passes, with real output shown.

| # | Build | Check | Needs from you |
|---|---|---|---|
| 0 | Approve this plan and update `CLAUDE.md` | You both agree | Decisions 1 to 3 |
| 1 | Shared shapes, login, classes, homework, pairing | Tests: each person sees only their own data | |
| 2 | Live room: chat, steps, explanations, submit | Two simulated students finish a homework. Reconnecting loses nothing | |
| 3 | Agents with a stand-in, then the real model | Leak and attack tests pass. Three models compared on the same 10 problems | Free Cloudflare account |
| 4 | App screens for student and teacher | Played on the OPPO with a second device or emulator | Phone |
| 5 | Remove the old lessons and offline code | All tests pass and the new app file builds | |
| 6 | Put the server online | Two phones on different networks finish one homework | Approve going online. A second phone |
| 7 | Small pilot | One teacher and two to four students, with permission | Teacher and permissions |

Milestones 1 and 2 run on this laptop and need no account.

## If you enter ConstructED (closes Tuesday 29 December, 11:15 AM IST)
| When | Goal |
|---|---|
| Sunday 27 | Milestones 1 to 3 |
| Monday 28, by afternoon | Milestones 4 and 6 with one homework |
| Monday 28, evening | Video, write-up, submit |

If time runs short, cut in this order: feedback and return, class editing, model comparison, milestone 5. **Do not cut** the Guard, distress check, ownership checks or honest wording. If live rooms do not work by Monday afternoon, submit version 1.2.0 and present this as the next step. Check on the hackathon page whether earlier work is allowed.

## Tests
- **Ownership:** every request is tried as the wrong student, wrong teacher and nobody.
- **Room:** double sending, reconnecting, both editing, submitting too early, partner missing.
- **Agents:** when each one speaks, message limits, allowance used up, slow or broken replies.
- **Guard:** the existing leak tests plus homework answers, units, fractions and powers.
- **Attacks:** the list in [Safety and privacy](4-SAFETY-PRIVACY.md).
- **Phone:** keyboard, back button, lost connection, large text, TalkBack.

Automatic tests use a stand-in, so they are free. Tests with the real model use the daily allowance and are run on purpose.

## Risks
| Risk | Plan |
|---|---|
| Free AI allowance is small | Agents speak only when useful. Choose the model by results and cost |
| An open model gives poor or wrong help | It asks instead of telling. Compare models before choosing |
| An answer slips past the Guard | Leak tests, accepted forms from the teacher, honest wording |
| Partner does not turn up | Teacher can change the partner or allow solo work |
| Free limits change | One small file for the model. Check the limits before the pilot |
| Too much for Tuesday | The cut list above |

## What we may claim
Allowed: "students and AI agents work together, and the teacher sees the process". Not allowed: "improves learning", "cheat-proof" or "the first". No real student has used it yet.
