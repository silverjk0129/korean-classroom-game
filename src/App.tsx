import { useState } from 'react';
import type { GameMode, MissionSummary, Screen } from './types';
import { HomeScreen } from './screens/HomeScreen';
import { GuideScreen } from './screens/GuideScreen';
import { MissionScreen } from './screens/MissionScreen';
import { ResultScreen } from './screens/ResultScreen';
import './App.css';

export default function App() {
  const [screen, setScreen] = useState<Screen>('home');
  const [selectedMode, setSelectedMode] = useState<GameMode | null>(null);
  const [missionSummary, setMissionSummary] = useState<MissionSummary | null>(null);
  const [gameKey, setGameKey] = useState(0);

  function handleSelectMode(mode: GameMode) {
    setSelectedMode(mode);
    setScreen('guide');
  }

  function handleStartMission() {
    setMissionSummary(null);
    setGameKey((prev) => prev + 1);
    setScreen('mission');
  }

  function handleMissionComplete(summary: MissionSummary) {
    setMissionSummary(summary);
    setScreen('result');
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
            onHome={handleBackToHome}
            onComplete={handleMissionComplete}
          />
        )}
        {screen === 'result' && missionSummary && (
          <ResultScreen
            summary={missionSummary}
            onReplay={handleStartMission}
            onHome={handleBackToHome}
          />
        )}
      </div>
    </div>
  );
}
