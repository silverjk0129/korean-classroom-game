import { useState } from 'react';
import type { CardsKind, GameMode, MissionSummary, Screen } from './types';
import { HomeScreen } from './screens/HomeScreen';
import { GuideScreen } from './screens/GuideScreen';
import { MissionScreen } from './screens/MissionScreen';
import { ResultScreen } from './screens/ResultScreen';
import { CardsScreen } from './screens/CardsScreen';
import { createShuffledMissionWords, MISSION_WORDS } from './data/vocabulary';
import './App.css';

/** 재도전 결과를 전체 단어 기준 결과에 합침 */
function mergeRetry(total: MissionSummary, round: MissionSummary): MissionSummary {
  return {
    ...total,
    // 재도전 시간은 이전 시간에 이어서 측정되므로 그대로 사용
    elapsedMs: round.elapsedMs,
    solvedWords: [...new Set([...total.solvedWords, ...round.solvedWords])],
    skippedWords: round.skippedWords,
  };
}

export default function App() {
  const [screen, setScreen] = useState<Screen>('home');
  const [selectedMode, setSelectedMode] = useState<GameMode | null>(null);
  const [result, setResult] = useState<MissionSummary | null>(null);
  const [retryWords, setRetryWords] = useState<string[] | null>(null);
  const [cardsKind, setCardsKind] = useState<CardsKind>('review');
  const [gameKey, setGameKey] = useState(0);

  function handleSelectMode(mode: GameMode) {
    setSelectedMode(mode);
    setScreen('guide');
  }

  function startMission() {
    setGameKey((prev) => prev + 1);
    setScreen('mission');
  }

  function handleStartMission() {
    setResult(null);
    setRetryWords(null);
    startMission();
  }

  function handleRetryPassed() {
    if (!result || result.skippedWords.length === 0) return;
    setRetryWords(createShuffledMissionWords(result.skippedWords));
    startMission();
  }

  function handleMissionComplete(round: MissionSummary) {
    setResult(retryWords && result ? mergeRetry(result, round) : round);
    setScreen('result');
  }

  function handleOpenCards(kind: CardsKind) {
    setCardsKind(kind);
    setScreen('cards');
  }

  function handleBackToHome() {
    setScreen('home');
  }

  return (
    <div className="phone-shell">
      <div className="phone-screen">
        {screen === 'home' && (
          <HomeScreen onSelectMode={handleSelectMode} />
        )}
        {screen === 'guide' && selectedMode && (
          <GuideScreen
            mode={selectedMode}
            onStart={handleStartMission}
            onBack={handleBackToHome}
          />
        )}
        {screen === 'mission' && selectedMode && (
          <MissionScreen
            key={gameKey}
            mode={selectedMode}
            retryWords={retryWords ?? undefined}
            initialElapsedMs={retryWords ? result?.elapsedMs : 0}
            onHome={handleBackToHome}
            onComplete={handleMissionComplete}
          />
        )}
        {screen === 'result' && result && (
          <ResultScreen
            summary={result}
            onRetry={handleRetryPassed}
            onOpenCards={handleOpenCards}
            onHome={handleBackToHome}
          />
        )}
        {screen === 'cards' && result && (
          <CardsScreen
            kind={cardsKind}
            words={cardsKind === 'answers' ? result.skippedWords : [...MISSION_WORDS]}
            onDone={() => setScreen('result')}
          />
        )}
      </div>
    </div>
  );
}
