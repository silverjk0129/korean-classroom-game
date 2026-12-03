import type { CardsKind, MissionSummary } from '../types';
import { formatElapsedTime } from '../utils/speech';
import {
  AnswersIcon,
  CheckIcon,
  ClockIcon,
  HomeIcon,
  RetryIcon,
  ReviewIcon,
  Star,
  Trophy,
} from '../components/Icons';
import '../components/Button.css';
import './ResultScreen.css';

interface Props {
  summary: MissionSummary;
  onRetry: () => void;
  onOpenCards: (kind: CardsKind) => void;
  onHome: () => void;
}

export function ResultScreen({ summary, onRetry, onOpenCards, onHome }: Props) {
  const passedWords = summary.skippedWords;
  const isPerfect = passedWords.length === 0;

  return (
    <div className="result-screen">
      <div className="result-card">
        <div className="result-trophy">
          <Trophy />
          {isPerfect && (
            <>
              <Star className="result-star star-1" />
              <Star className="result-star star-2" />
              <Star className="result-star star-3" />
              <Star className="result-star star-4" />
            </>
          )}
        </div>

        <h1 className="result-title">{isPerfect ? '축하해요!' : '미션 완료!'}</h1>
        {isPerfect && <p className="result-perfect">PERFECT!</p>}

        <dl className="result-stats">
          <div className="result-stat-item">
            <dt>
              <CheckIcon />
              정답
            </dt>
            <dd>
              {summary.solvedWords.length}/{summary.totalCount}
            </dd>
          </div>
          <div className="result-stat-item">
            <dt>
              <ClockIcon />
              시간
            </dt>
            <dd>{formatElapsedTime(Math.floor(summary.elapsedMs / 1000))}</dd>
          </div>
        </dl>

        {isPerfect ? (
          <p className="result-praise">참 잘했어요!</p>
        ) : (
          <section className="result-passed" aria-label="PASS한 단어">
            <h2>PASS {passedWords.length}개</h2>
            <ul>
              {passedWords.map((word) => (
                <li key={word}>{word}</li>
              ))}
            </ul>
          </section>
        )}

        <div className="result-actions">
          {isPerfect ? (
            <button type="button" className="ui-btn ui-btn--yellow" onClick={() => onOpenCards('review')}>
              <ReviewIcon />
              <span>복습</span>
              <small lang="en">REVIEW</small>
            </button>
          ) : (
            <>
              <button type="button" className="ui-btn ui-btn--yellow" onClick={onRetry}>
                <RetryIcon />
                <span>재도전</span>
                <small lang="en">RETRY</small>
              </button>
              <button type="button" className="ui-btn ui-btn--purple" onClick={() => onOpenCards('answers')}>
                <AnswersIcon />
                <span>정답 확인</span>
                <small lang="en">ANSWERS</small>
              </button>
            </>
          )}
          <button type="button" className="ui-btn ui-btn--white" onClick={onHome}>
            <HomeIcon />
            <span>처음으로</span>
            <small lang="en">HOME</small>
          </button>
        </div>
      </div>
    </div>
  );
}
