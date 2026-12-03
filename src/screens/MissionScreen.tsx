import { useCallback, useEffect, useRef, useState } from 'react';
import type { GameMode, MissionSummary } from '../types';
import { createShuffledMissionWords } from '../data/vocabulary';
import {
  formatElapsedTime,
  speakKoreanWord,
  stopKoreanSpeech,
} from '../utils/speech';
import { AnalysisErrorOverlay, AnalyzingOverlay } from '../components/AnalysisOverlay';
import { CameraNotice } from '../components/CameraNotice';
import { useCamera } from '../hooks/useCamera';
import {
  RecognizeError,
  recognizeObject,
  type RecognizeErrorKind,
} from '../utils/recognize';
import './MissionScreen.css';

interface Props {
  mode: GameMode;
  /** 재도전할 때 출제할 단어. 없으면 전체 10개를 무작위 출제 */
  retryWords?: string[];
  /** 이전 라운드까지 누적된 진행 시간 */
  initialElapsedMs?: number;
  onHome: () => void;
  onComplete: (summary: MissionSummary) => void;
}

type MissionStatus = 'ready' | 'analyzing' | 'correct' | 'wrong' | 'error';

export function MissionScreen({
  mode,
  retryWords,
  initialElapsedMs = 0,
  onHome,
  onComplete,
}: Props) {
  const isRead = mode === 'read';

  const [words] = useState<string[]>(
    () => retryWords ?? createShuffledMissionWords(),
  );
  const [currentIndex, setCurrentIndex] = useState(0);
  const [status, setStatus] = useState<MissionStatus>('ready');
  const [failCount, setFailCount] = useState(0);
  const [solvedWords, setSolvedWords] = useState<string[]>([]);
  const [skippedWords, setSkippedWords] = useState<string[]>([]);

  const [elapsedSeconds, setElapsedSeconds] = useState(() =>
    Math.floor(initialElapsedMs / 1000),
  );
  const [isTimerStopped, setIsTimerStopped] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isFlashing, setIsFlashing] = useState(false);
  // 촬영한 사진은 화면 표시용으로 메모리에만 보관
  const [photo, setPhoto] = useState<string | null>(null);
  const {
    videoRef,
    status: cameraStatus,
    error: cameraError,
    retry: retryCamera,
    capture: capturePhoto,
  } = useCamera();

  const startTimestampRef = useRef<number>(0);
  const finalElapsedMsRef = useRef(0);
  const flashTimerRef = useRef<number | null>(null);
  // 진행 중인 AI 요청 (중복 요청 방지)
  const requestRef = useRef<AbortController | null>(null);
  const [errorKind, setErrorKind] = useState<RecognizeErrorKind>('network');

  const currentWord = words[currentIndex];
  const totalCount = words.length;
  const progressPercent = ((currentIndex + 1) / totalCount) * 100;

  // 시작 버튼 클릭 후부터 1초 단위로 경과 시간 측정 (마지막 미션 종료 시 중단)
  useEffect(() => {
    if (isTimerStopped) {
      return;
    }
    if (startTimestampRef.current === 0) {
      startTimestampRef.current = Date.now() - initialElapsedMs;
    }
    const intervalId = window.setInterval(() => {
      const nextSeconds = Math.floor(
        (Date.now() - startTimestampRef.current) / 1000,
      );
      setElapsedSeconds(nextSeconds);
    }, 250);

    return () => window.clearInterval(intervalId);
  }, [isTimerStopped, initialElapsedMs]);

  // 컴포넌트 언마운트 시 음성 및 타이머 정리
  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.getVoices();
    }
    return () => {
      stopKoreanSpeech();
      requestRef.current?.abort();
      requestRef.current = null;
      if (flashTimerRef.current !== null) {
        window.clearTimeout(flashTimerRef.current);
      }
    };
  }, []);

  const playCurrentWord = useCallback(() => {
    speakKoreanWord(currentWord, {
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false),
    });
  }, [currentWord]);

  // 듣기 모드에서 새 미션으로 바뀔 때 단어 음성 자동 재생
  useEffect(() => {
    if (mode === 'listen' && status === 'ready') {
      playCurrentWord();
    }
  }, [mode, currentIndex, status, playCurrentWord]);

  /** 시간 측정을 끝내고 누적 진행 시간(ms)을 반환 */
  function stopTimer(): number {
    const finalMs = Date.now() - startTimestampRef.current;
    finalElapsedMsRef.current = finalMs;
    setElapsedSeconds(Math.floor(finalMs / 1000));
    setIsTimerStopped(true);
    return finalMs;
  }

  function triggerFlashEffect() {
    setIsFlashing(true);
    if (flashTimerRef.current !== null) {
      window.clearTimeout(flashTimerRef.current);
    }
    flashTimerRef.current = window.setTimeout(() => {
      setIsFlashing(false);
    }, 240);
  }

  function handleHomeClick() {
    stopKoreanSpeech();
    onHome();
  }

  // 촬영하면 확인 버튼 없이 바로 AI 분석
  function handleShutterClick() {
    if (status !== 'ready' || requestRef.current) return;
    const nextPhoto = capturePhoto();
    if (!nextPhoto) return;
    setPhoto(nextPhoto);
    triggerFlashEffect();
    void analyzePhoto(nextPhoto);
  }

  async function analyzePhoto(image: string) {
    if (requestRef.current) return;
    const controller = new AbortController();
    requestRef.current = controller;
    setStatus('analyzing');
    try {
      const isMatch = await recognizeObject(currentWord, image, controller);
      // 화면을 벗어난 뒤 도착한 응답은 무시
      if (requestRef.current !== controller) return;
      if (isMatch) {
        handleCorrect();
      } else {
        handleWrong();
      }
    } catch (error) {
      if (requestRef.current !== controller) return;
      setErrorKind(error instanceof RecognizeError ? error.kind : 'network');
      setStatus('error');
    } finally {
      if (requestRef.current === controller) requestRef.current = null;
    }
  }

  function handleCorrect() {
    stopKoreanSpeech();
    setStatus('correct');
    setSolvedWords((prev) =>
      prev.includes(currentWord) ? prev : [...prev, currentWord],
    );
    // 마지막 미션 정답 시 시간 측정 즉시 중단
    if (currentIndex === totalCount - 1) {
      stopTimer();
    }
  }

  function handleWrong() {
    setFailCount((prev) => prev + 1);
    setStatus('wrong');
  }

  // 통신 오류 후 같은 사진으로 다시 시도
  function handleResend() {
    if (status !== 'error' || !photo) return;
    void analyzePhoto(photo);
  }

  // 정답 후 화살표 버튼 → 다음 미션 또는 결과 화면
  function handleNextAfterCorrect() {
    stopKoreanSpeech();
    if (currentIndex >= totalCount - 1) {
      onComplete({
        mode,
        elapsedMs: finalElapsedMsRef.current,
        totalCount,
        solvedWords,
        skippedWords,
      });
      return;
    }
    setCurrentIndex((prev) => prev + 1);
    setStatus('ready');
    setFailCount(0);
    setPhoto(null);
  }

  // 오답 또는 통신 오류 후 다시 촬영 버튼
  function handleRetry() {
    setPhoto(null);
    setStatus('ready');
  }

  // 2회 이상 실패 시 활성화된 건너뛰기 버튼
  function handleSkip() {
    if (failCount < 2) return;
    stopKoreanSpeech();

    const nextSkipped = [...skippedWords, currentWord];
    if (currentIndex >= totalCount - 1) {
      onComplete({
        mode,
        elapsedMs: stopTimer(),
        totalCount,
        solvedWords,
        skippedWords: nextSkipped,
      });
      return;
    }

    setSkippedWords(nextSkipped);
    setCurrentIndex((prev) => prev + 1);
    setStatus('ready');
    setFailCount(0);
    setPhoto(null);
  }

  return (
    <div className={`mission-screen mission-screen--${mode}`}>
      {/* 1. 상단 바 + 진행률 표시 바 */}
      <header className="mission-header">
        <div className="mission-top-row">
          <button
            type="button"
            className="mission-home-btn"
            onClick={handleHomeClick}
            aria-label="처음으로"
          >
            <svg viewBox="0 0 28 28" className="mission-home-svg" aria-hidden="true">
              <path
                d="M 4 13 L 14 4 L 24 13"
                fill="none"
                stroke="#432c1e"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M 7 12 V 23 H 21 V 12"
                fill="#fde68a"
                stroke="#432c1e"
                strokeWidth="2.6"
                strokeLinejoin="round"
              />
              <rect
                x="11.5"
                y="16"
                width="5"
                height="7"
                rx="1.2"
                fill="#f97316"
                stroke="#432c1e"
                strokeWidth="2"
              />
            </svg>
          </button>

          <div className="mission-counter" aria-label="진행 중인 미션 번호">
            <span>{currentIndex + 1}</span>
            <span className="mission-counter-sep">/</span>
            <span>{totalCount}</span>
          </div>

          <div className="mission-timer" aria-label="경과 시간">
            <svg viewBox="0 0 24 24" className="mission-timer-svg" aria-hidden="true">
              <circle cx="12" cy="12" r="9" fill="#fffbeb" stroke="#432c1e" strokeWidth="2.4" />
              <path d="M 12 7 V 12 L 15.5 14" fill="none" stroke="#432c1e" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span>{formatElapsedTime(elapsedSeconds)}</span>
          </div>
        </div>

        <div
          className="mission-progress-track"
          role="progressbar"
          aria-valuenow={currentIndex + 1}
          aria-valuemin={1}
          aria-valuemax={totalCount}
        >
          <div
            className="mission-progress-fill"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </header>

      {/* 2. 중상단 미션 제시 카드 */}
      <section className="mission-prompt-wrap" aria-label="미션 제시">
        {isRead ? (
          <div className="mission-word-card">
            <span className="mission-word-text">{currentWord}</span>
          </div>
        ) : (
          <button
            type="button"
            className={`mission-speaker-card ${isSpeaking ? 'is-speaking' : ''}`}
            onClick={playCurrentWord}
            aria-label="단어 음성 듣기"
          >
            <svg viewBox="0 0 88 52" className="mission-speaker-svg" aria-hidden="true">
              <polygon
                points="10,18 22,18 38,6 38,46 22,34 10,34"
                fill="#8b5cf6"
                stroke="#432c1e"
                strokeWidth="3.2"
                strokeLinejoin="round"
              />
              <path
                className="sound-wave wave-1"
                d="M 48 16 Q 56 26 48 36"
                fill="none"
                stroke="#7c3aed"
                strokeWidth="4"
                strokeLinecap="round"
              />
              <path
                className="sound-wave wave-2"
                d="M 58 10 Q 69 26 58 42"
                fill="none"
                stroke="#a78bfa"
                strokeWidth="4"
                strokeLinecap="round"
              />
              <path
                className="sound-wave wave-3"
                d="M 68 5 Q 81 26 68 47"
                fill="none"
                stroke="#c4b5fd"
                strokeWidth="3.8"
                strokeLinecap="round"
              />
            </svg>
          </button>
        )}
      </section>

      {/* 3. 중앙 넓은 카메라 영역 */}
      <section className="mission-camera-area" aria-label="카메라 촬영 영역">
        <div className="camera-viewport">
          {/* 카메라 영상이 나오기 전 배경 */}
          <div className="camera-placeholder-bg" aria-hidden="true">
            <span className="camera-lens-icon">
              <svg viewBox="0 0 64 64" width="56" height="56">
                <circle cx="32" cy="32" r="24" fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth="3" />
                <circle cx="32" cy="32" r="12" fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth="2.5" />
              </svg>
            </span>
          </div>

          {/* 실시간 카메라 영상 */}
          <video
            ref={videoRef}
            className={`camera-video ${cameraStatus === 'live' ? 'is-live' : ''}`}
            autoPlay
            playsInline
            muted
          />

          {/* 촬영한 사진 */}
          {photo && <img className="camera-photo" src={photo} alt="촬영한 사진" />}

          {/* 외곽 장식용 작은 별과 반짝이 (중앙 촬영 방해 없음) */}
          <svg className="camera-deco deco-top-left" viewBox="0 0 32 32" aria-hidden="true">
            <path d="M16 3 L19 11 L28 12 L21 18 L23 27 L16 22 L9 27 L11 18 L4 12 L13 11 Z" fill="#fde047" stroke="#432c1e" strokeWidth="2" strokeLinejoin="round" />
          </svg>
          <svg className="camera-deco deco-top-right" viewBox="0 0 28 28" aria-hidden="true">
            <path d="M14 2 L16.5 11.5 L26 14 L16.5 16.5 L14 26 L11.5 16.5 L2 14 L11.5 11.5 Z" fill="#fef08a" stroke="#432c1e" strokeWidth="1.8" strokeLinejoin="round" />
          </svg>
          <svg className="camera-deco deco-bottom-right" viewBox="0 0 28 28" aria-hidden="true">
            <path d="M14 3 L16.5 10 L24 11 L18.5 16 L20 23 L14 19.5 L8 23 L9.5 16 L4 11 L11.5 10 Z" fill="#facc15" stroke="#432c1e" strokeWidth="1.8" strokeLinejoin="round" />
          </svg>
          <span className="camera-sparkle-dot dot-1" aria-hidden="true" />
          <span className="camera-sparkle-dot dot-2" aria-hidden="true" />

          {/* 둥글고 귀여운 노란색 카메라 포커스 브래킷 */}
          <div className="camera-focus-brackets" aria-hidden="true">
            <span className="bracket bracket-tl" />
            <span className="bracket bracket-tr" />
            <span className="bracket bracket-bl" />
            <span className="bracket bracket-br" />
          </div>

          {/* 카메라 준비 중 / 사용 불가 안내 */}
          {!photo && cameraStatus !== 'live' && (
            <CameraNotice error={cameraError} onRetry={retryCamera} />
          )}

          {/* 촬영 전 개인정보 안내 */}
          {status === 'ready' && !photo && cameraStatus === 'live' && (
            <p className="camera-privacy-tip">
              <span>📦 사물만 찍어요 · 🙅 얼굴, 이름 X</span>
              <span lang="en">Objects only. No faces.</span>
            </p>
          )}

          {status === 'analyzing' && <AnalyzingOverlay />}
          {status === 'error' && <AnalysisErrorOverlay kind={errorKind} />}

          {/* 셔터 플래시 효과 */}
          {isFlashing && <div className="camera-flash" aria-hidden="true" />}

          {/* 정답 피드백 오버레이 */}
          {status === 'correct' && (
            <div className="mission-feedback mission-feedback--correct" role="status">
              <div className="feedback-badge feedback-badge--correct">
                <svg viewBox="0 0 64 64" className="feedback-svg" aria-hidden="true">
                  <circle cx="32" cy="32" r="28" fill="#22c55e" stroke="#432c1e" strokeWidth="4" />
                  <path
                    d="M 18 33 L 28 43 L 47 22"
                    fill="none"
                    stroke="#ffffff"
                    strokeWidth="6.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
              <p className="feedback-word">{currentWord}</p>
            </div>
          )}

          {/* 오답 피드백 오버레이 */}
          {status === 'wrong' && (
            <div className="mission-feedback mission-feedback--wrong" role="status">
              <div className="feedback-badge feedback-badge--wrong">
                <svg viewBox="0 0 64 64" className="feedback-svg" aria-hidden="true">
                  <circle cx="32" cy="32" r="28" fill="#ef4444" stroke="#432c1e" strokeWidth="4" />
                  <path
                    d="M 21 21 L 43 43 M 43 21 L 21 43"
                    fill="none"
                    stroke="#ffffff"
                    strokeWidth="6.5"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 4. 하단 촬영 / 상태별 액션 버튼 */}
      <footer className="mission-footer">
        {(status === 'ready' || status === 'analyzing') && (
          <button
            type="button"
            className="shutter-btn"
            onClick={handleShutterClick}
            disabled={status !== 'ready' || cameraStatus !== 'live'}
            aria-label="촬영"
          >
            <svg viewBox="0 0 56 56" className="shutter-camera-svg" aria-hidden="true">
              <path
                d="M 17 15 L 21 10 H 35 L 39 15 H 45 C 48.5 15 51 17.5 51 21 V 40 C 51 43.5 48.5 46 45 46 H 11 C 7.5 46 5 43.5 5 40 V 21 C 5 17.5 7.5 15 11 15 Z"
                fill="#ffffff"
                stroke="#432c1e"
                strokeWidth="3.8"
                strokeLinejoin="round"
              />
              <circle cx="28" cy="30.5" r="10.5" fill="#fde047" stroke="#432c1e" strokeWidth="3.5" />
              <circle cx="28" cy="30.5" r="4.5" fill="#432c1e" />
              <circle cx="42" cy="21.5" r="2.2" fill="#f97316" />
            </svg>
          </button>
        )}

        {status === 'correct' && (
          <button
            type="button"
            className="next-arrow-btn"
            onClick={handleNextAfterCorrect}
            aria-label={currentIndex >= totalCount - 1 ? '결과 보기' : '다음 미션'}
          >
            <svg viewBox="0 0 48 36" className="next-arrow-svg" aria-hidden="true">
              <path
                d="M 8 18 H 38 M 26 7 L 39 18 L 26 29"
                fill="none"
                stroke="#ffffff"
                strokeWidth="6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        )}

        {(status === 'wrong' || status === 'error') && (
          <div className="wrong-actions">
            {status === 'error' && (
              <button type="button" className="retry-btn resend-btn" onClick={handleResend}>
                다시 시도
              </button>
            )}

            <RetakeButton onClick={handleRetry} />

            {/* 통신 오류 때는 이미 2회 실패한 경우에만 건너뛰기 표시 */}
            {(status === 'wrong' || failCount >= 2) && (
              <button
                type="button"
                className="skip-btn"
                onClick={handleSkip}
                disabled={failCount < 2}
                aria-label="PASS"
              >
                <svg viewBox="0 0 28 28" className="action-btn-svg" aria-hidden="true">
                  <polygon points="6,7 16,14 6,21" fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
                  <line x1="21" y1="7" x2="21" y2="21" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" />
                </svg>
                <span>PASS</span>
              </button>
            )}
          </div>
        )}
      </footer>
    </div>
  );
}

function RetakeButton({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" className="retry-btn" onClick={onClick}>
      <svg viewBox="0 0 28 28" className="action-btn-svg" aria-hidden="true">
        <path
          d="M 21 11 A 8 8 0 1 0 22 17"
          fill="none"
          stroke="#432c1e"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <polygon points="22,6 24,13 17,12" fill="#432c1e" />
      </svg>
      <span className="retake-label">
        다시 촬영 <span className="retake-en">(RETAKE)</span>
      </span>
    </button>
  );
}
