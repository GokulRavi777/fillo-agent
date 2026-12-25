# Adding a new mission

Agents, engine, Guard and storage do not know about water. They only know the shape in `src/core/mission.ts`.

1. **Write the simulation first.** Pure functions in `src/core/` or in the mission folder, with tests for the right plan and for every tempting mistake. It decides all facts.
2. **Copy the folder** `src/missions/ninety-dry-days/` and write one `LevelDef` for each level. Each of the four seats needs:
   - evidence `cards`, a `question`, a `hint`, and an `example` with different numbers
   - `without`: the tempting mistake the crew makes when that skill is missing
   - `evaluate`: runs the simulation and returns `held`, a `cause`, `facts` and `daysAdded`
   - `questions`: one prepared question for every `cause`
   - `key`: the values and wording the Guard must block
   - `reveals`: seats whose answer is visible in this seat's evidence
3. **Add leak attempts** to `src/core/guard.test.ts`. The Guard must block all of them and pass every prepared question.
4. **Add a scripted student** to `src/core/engine.test.ts`.
5. **Add pictures.** `scene.ts` turns a result into one frame per day. `Village.tsx`, `Evidence.tsx` and the decision controls in `Working.tsx` are specific to this mission, so a new one needs its own.
6. **Connect it.** The app currently opens `ninetyDryDays` directly, in `src/ui/app-state.ts` and the screens. `save-file.ts` also checks the mission name. With two missions, add a mission picker and look the mission up by `game.mission`.
7. Run `npm test`, `npm run typecheck` and `npm run text`, then read every line aloud.

**Good missions** have one hidden idea, four jobs that need different kinds of thinking, and mistakes that a sensible person would make.
