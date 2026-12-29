import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { currentChapter } from './src/core/engine';
import type { Subject } from './src/core/lesson';
import { lessonById } from './src/lessons';
import { Behind } from './src/screens/Behind';
import { GrownUp } from './src/screens/GrownUp';
import { LeadScreen } from './src/screens/Lead';
import { Learned } from './src/screens/Learned';
import { BehindContext } from './src/screens/parts';
import { PlayerHome } from './src/screens/PlayerHome';
import { Home, type Tab } from './src/screens/Home';
import { LessonView } from './src/screens/LessonView';
import { Login } from './src/screens/Login';
import { PathMap } from './src/screens/PathMap';
import { BigQuestion, Warmup } from './src/screens/Questions';
import { QuickJobs } from './src/screens/QuickJobs';
import { Report } from './src/screens/Report';
import { Result } from './src/screens/Result';
import { SeatOffer } from './src/screens/SeatOffer';
import { Support } from './src/screens/Support';
import { Working } from './src/screens/Working';
import { AppContext, useApp, useAppData } from './src/ui/app-state';
import { RoomView } from './src/screens/RoomView';
import { Teacher } from './src/screens/Teacher';
import { YoungContext } from './src/ui/kit';

type Page = 'teacher' | 'room' | 'main' | 'path' | 'lesson' | 'home' | 'game' | 'behind' | 'learned' | 'quick' | 'grown-up';

export default function App() {
  const app = useAppData();
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <AppContext.Provider value={app}>
        <YoungContext.Provider value={app.player?.level === 'explorers'}><Pages /></YoungContext.Provider>
      </AppContext.Provider>
    </SafeAreaProvider>
  );
}

function Pages() {
  const app = useApp();
  const [page, setPage] = useState<Page>('main');
  const [tab, setTab] = useState<Tab>('learn');
  const [subject, setSubject] = useState<Subject>('maths');
  const [lesson, setLesson] = useState('');
  const [room, setRoom] = useState(0);
  const home = () => setPage('home');
  const main = () => setPage('main');
  const open = (id: string) => { setLesson(id); setSubject(lessonById(id)!.subject); setPage('lesson'); };
  if (page === 'grown-up') return <YoungContext.Provider value={false}><GrownUp onBack={main} /></YoungContext.Provider>;
  if (page === 'teacher') return <Teacher onBack={main} onGrownUp={() => setPage('grown-up')} />;
  if (!app.player && (page !== 'main' || tab !== 'learn')) { setPage('main'); setTab('learn'); }
  if (!app.player) return <Login onGrownUp={() => setPage('grown-up')} onTeacher={() => setPage('teacher')} />;
  if (page === 'main') return <Home tab={tab} setTab={setTab} onSubject={(x) => { setSubject(x); setPage('path'); }} onLesson={open} onRoom={(id) => { setRoom(id); setPage('room'); }} onMission={home} onGrownUp={() => setPage('grown-up')} />;
  if (page === 'path') return <PathMap subject={subject} onBack={main} onLesson={open} />;
  if (page === 'lesson') return <LessonView id={lesson} onBack={() => setPage('path')} />;
  if (page === 'room') return <RoomView id={room} onBack={main} />;
  if (page === 'learned') return <Learned onBack={home} />;
  if (page === 'quick') return <QuickJobs onBack={home} />;
  if (page === 'home' || !app.progress?.game) return <PlayerHome onBack={main} onPlay={() => setPage('game')} onLearned={() => setPage('learned')} onQuick={() => setPage('quick')} />;
  if (page === 'behind') return <Behind onBack={() => setPage('game')} />;
  return <BehindContext.Provider value={() => setPage('behind')}><Mission onHome={home} /></BehindContext.Provider>;
}

function Mission({ onHome }: { onHome: () => void }) {
  const game = useApp().progress!.game!;
  if (game.paused) return <Support onHome={onHome} />;
  switch (game.stage) {
    case 'opening': return <BigQuestion key="opening" which="opening" onHome={onHome} />;
    case 'warmup': return <Warmup key={game.warmup.length} onHome={onHome} />;
    case 'chapter1':
    case 'chapter2': {
      const c = currentChapter(game)!;
      const key = `${game.stage}-${c.seat}-${c.phase}`;
      if (c.phase === 'seat_offered') return <SeatOffer key={key} onHome={onHome} />;
      if (c.phase === 'working') return <Working key={key} onHome={onHome} />;
      return <Result key={key} onHome={onHome} />;
    }
    case 'lead': return <LeadScreen key={game.lead!.phase} onHome={onHome} />;
    case 'closing': return <BigQuestion key="closing" which="closing" onHome={onHome} />;
    case 'report': return <Report onHome={onHome} />;
  }
}
