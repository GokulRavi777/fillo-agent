import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { currentChapter } from './src/core/engine';
import { Behind } from './src/screens/Behind';
import { GrownUp } from './src/screens/GrownUp';
import { LeadScreen } from './src/screens/Lead';
import { Learned } from './src/screens/Learned';
import { BehindContext } from './src/screens/parts';
import { PlayerHome } from './src/screens/PlayerHome';
import { Players } from './src/screens/Players';
import { BigQuestion, Warmup } from './src/screens/Questions';
import { QuickJobs } from './src/screens/QuickJobs';
import { Report } from './src/screens/Report';
import { Result } from './src/screens/Result';
import { SeatOffer } from './src/screens/SeatOffer';
import { Support } from './src/screens/Support';
import { Working } from './src/screens/Working';
import { AppContext, useApp, useAppData } from './src/ui/app-state';
import { YoungContext } from './src/ui/kit';

type Page = 'home' | 'game' | 'behind' | 'learned' | 'quick' | 'grown-up';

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
  const [page, setPage] = useState<Page>('home');
  const home = () => setPage('home');
  if (page === 'grown-up') return <GrownUp onBack={home} />;
  if (!app.player) return <Players onGrownUp={() => setPage('grown-up')} />;
  if (page === 'learned') return <Learned onBack={home} />;
  if (page === 'quick') return <QuickJobs onBack={home} />;
  if (page === 'home' || !app.progress?.game) return <PlayerHome onPlay={() => setPage('game')} onLearned={() => setPage('learned')} onQuick={() => setPage('quick')} />;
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
