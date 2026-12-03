import type { MissionSummary } from '../types';
import { formatElapsedTime } from '../utils/speech';
import './ResultScreen.css';

interface Props {
  summary: MissionSummary;
  onReplay: () => void;
  onHome: () => void;
}

export function ResultScreen({ summary, onReplay, onHome }: Props) {
  const isRead = summary.mode === 'read';

  return (
    <div className={`result-screen result-screen--${summary.mode}`}>
      <div className="result-card">
        <div className="result-mode-badge">
          <span aria-hidden="true">{isRead ? '📖' : '🎧'}</span>
          <span>{isRead ? '읽고 찾아요' : '듣고 찾아요'}</span>
        </div>

        <div className="result-trophy" aria-hidden="true">🏆</div>
        <h1 className="result-title">완료!</h1>

        <div className="result-stats">
          <div className="result-stat-item">
            <span className="stat-icon" aria-hidden="true">⏱</span>
            <span className="stat-value">{formatElapsedTime(summary.elapsedSeconds)}</span>
          </div>

          <div className="result-stat-item">
            <span className="stat-icon" aria-hidden="true">✅</span>
            <span className="stat-value">
              {summary.solvedWords.length}/{summary.totalCount}
            </span>
          </div>

          <div className="result-stat-item">
            <span className="stat-icon" aria-hidden="true">⏭</span>
            <span className="stat-value">{summary.skippedWords.length}</span>
          </div>
        </div>

        {summary.skippedWords.length > 0 && (
          <div className="result-skipped-box" aria-label="건너뛴 단어">
            <span className="skipped-label">⏭</span>
            <div className="skipped-chips">
              {summary.skippedWords.map((word) => (
                <span key={word} className="skipped-chip">
                  {word}
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="result-actions">
          <button type="button" className="result-btn result-btn--replay" onClick={onReplay}>
            다시 하기
          </button>
          <button type="button" className="result-btn result-btn--home" onClick={onHome}>
            처음으로
          </button>
        </div>
      </div>
    </div>
  );
}
