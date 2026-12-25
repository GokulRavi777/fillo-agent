// Quick jobs: one short task with fresh numbers. No score and no count, only the next job.
import { useEffect, useMemo, useState } from 'react';
import { View } from 'react-native';
import type { Decision } from '../core/mission';
import { makeJob } from '../missions/quick-jobs';
import { useApp } from '../ui/app-state';
import { useBack } from '../ui/back';
import { CrewLine } from '../ui/CrewLine';
import { Evidence } from '../ui/Evidence';
import { Button, Card, Choice, Heading, Say, Screen, Stepper, TopBar, useAnnounce, useYoung } from '../ui/kit';
import { Group, Hint, Litres } from './Working';

export function QuickJobs({ onBack }: { onBack: () => void }) {
  const app = useApp();
  const { quick, level } = app.progress!;
  useBack(() => { onBack(); return true; });
  useEffect(() => { if (!quick) app.newQuickJob(); }, [quick, app]);
  if (!quick) return <Screen top={<TopBar title="Quick jobs" onBack={onBack} />}>{null}</Screen>;
  // A new key after each try starts the page at the top, where the result is.
  return <Job key={`${quick.seed}-${quick.attempts}`} onBack={onBack} level={level} />;
}

function Job({ onBack, level }: { onBack: () => void; level: Parameters<typeof makeJob>[0] }) {
  const app = useApp();
  const young = useYoung();
  const q = app.progress!.quick!;
  const job = useMemo(() => makeJob(level, q.seat, q.tier, q.seed), [level, q.seat, q.tier, q.seed]);
  const [answer, setAnswer] = useState<Decision>(q.last?.answer ?? {});
  const [card, setCard] = useState(0);
  const [hint, setHint] = useState(q.help === 1);
  const last = q.last;
  useAnnounce(last ? [...last.facts, last.question?.text ?? ''].join(' ') : null);
  const ready = job.judge(answer) !== null;
  const { input } = job;
  const share = (answer.share as number[] | undefined) ?? (input.kind === 'share' ? input.places.map(() => 0) : []);
  const left = input.kind === 'share' ? input.total - share.reduce((a, b) => a + b, 0) : 0;
  return (
    <Screen top={<TopBar title="Quick job" onBack={onBack} backLabel="Home" />}
      footer={<>
        {last?.held ? null : <Button label={last ? 'Try again' : 'Try it'} disabled={!ready} onPress={() => app.answerQuickJob(answer)} />}
        <Button kind={last?.held ? 'main' : 'plain'} label={last?.held ? 'Another job' : 'Different job'} onPress={app.newQuickJob} />
      </>}>
      {last ? <Card>{last.facts.map((f) => <Say key={f}>{f}</Say>)}</Card> : null}
      {last?.question ? <CrewLine line={last.question} /> : null}
      <Heading>{job.title}</Heading>
      <Say>{job.story}</Say>
      <Evidence cards={job.cards} level={level} index={card} onIndex={setCard} />
      <Say big>{job.question}</Say>
      {last?.held ? null : (
        <>
          {input.kind === 'number' ? (young ? <Stepper label={input.label} value={(answer.value as number) ?? 0} min={0} max={20} onChange={(value) => setAnswer({ value })} /> : <Litres label={input.label} value={answer.value} onChange={(value) => setAnswer({ value })} />) : null}
          {input.kind === 'choice' ? <Group>{input.options.map((o) => <Choice key={o.id} label={o.label} selected={answer.choice === o.id} onPress={() => setAnswer({ choice: o.id })} />)}</Group> : null}
          {input.kind === 'share' ? (
            <View style={{ gap: 14 }}>
              {input.places.map((p, i) => <Stepper key={p} label={p} value={share[i]} min={0} max={share[i] + left} onChange={(n) => setAnswer({ share: share.map((x, k) => (k === i ? n : x)) })} />)}
              <Say>{left ? `${left} ${input.thing} left to place.` : `All ${input.thing} are placed.`}</Say>
            </View>
          ) : null}
          <Hint help={q.help} open={hint} hint={job.hint} example={job.example} onOpen={() => setHint(true)} />
        </>
      )}
    </Screen>
  );
}
