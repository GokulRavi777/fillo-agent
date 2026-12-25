// Turning on the live crew: ages 14 and up, by a grown-up, for this visit only. Offline builds never show this.
import { useState } from 'react';
import { useApp } from '../ui/app-state';
import { Button, Card, Heading, Say, Small, TextBox, Toggle } from '../ui/kit';

export function LiveCrew() {
  const { live, setLive } = useApp();
  const [agreed, setAgreed] = useState(false);
  const [code, setCode] = useState('');
  if (live)
    return (
      <Card>
        <Heading style={{ fontSize: 19 }}>Live AI crew is on</Heading>
        <Say>It is used only in Leaders, and it turns off when the app closes.</Say>
        <Button kind="plain" label="Turn it off" onPress={() => setLive(null)} />
      </Card>
    );
  return (
    <Card>
      <Heading style={{ fontSize: 19 }}>Live AI crew (Leaders, 14 and over)</Heading>
      <Say>With this on, an AI writes some of the crew's questions. It can make mistakes.</Say>
      <Say>The student's current explanation and the results on the board are sent over the internet to an AI provider, Anthropic, which may keep them for a limited time. The learning model and past answers are never sent.</Say>
      <Small>Please remind the student not to type names or personal details.</Small>
      <Toggle label="The student is 14 or over, and a parent or guardian agrees" on={agreed} onPress={() => setAgreed(!agreed)} />
      <TextBox line label="Class code" value={code} onChange={setCode} />
      <Button label="Turn on for this visit" disabled={!agreed || code.trim().length < 8} onPress={() => { setLive(code.trim()); setCode(''); }} />
    </Card>
  );
}
