import { useEffect, useRef, useState } from 'react';
import type { GameMode } from '../types';
import './GuideScreen.css';

interface Props {
  mode: GameMode;
  onStart: () => void;
  onBack: () => void;
}

const TARGET_SPEECH_WORD = '창문';

export function GuideScreen({ mode, onStart, onBack }: Props) {
  const isRead = mode === 'read';
  const [isSpeaking, setIsSpeaking] = useState(false);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  useEffect(() => {
    // 브라우저 음성 목록 사전 로드
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.getVoices();
    }
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  function handlePlayAudio() {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return;
    }

    const synth = window.speechSynthesis;
    if (synth.speaking || synth.pending) {
      synth.cancel();
    }

    const utterance = new SpeechSynthesisUtterance(TARGET_SPEECH_WORD);
    utterance.lang = 'ko-KR';
    utterance.rate = 0.9;

    const koVoice = synth
      .getVoices()
      .find((voice) => voice.lang.toLowerCase().startsWith('ko'));
    if (koVoice) {
      utterance.voice = koVoice;
    }

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    utteranceRef.current = utterance;
    synth.speak(utterance);
  }

  function handleStartClick() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    onStart();
  }

  function handleBackClick() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    onBack();
  }

  return (
    <div className={`guide-screen guide-screen--${mode}`}>
      {/* 상단 간단한 제목 바 */}
      <header className="guide-header">
        <button
          type="button"
          className="guide-back-btn"
          onClick={handleBackClick}
          aria-label="처음으로 돌아가기"
        >
          ←
        </button>

        <div className="guide-title-wrap">
          <span className="guide-mode-icon" aria-hidden="true">
            {isRead ? '📖' : '🎧'}
          </span>
          <h1 className="guide-title">방법</h1>
        </div>

        <span className="guide-header-spacer" aria-hidden="true" />
      </header>

      {/* 세로형 4단계 카드 튜토리얼 */}
      <ol className="guide-steps" aria-label="게임 방법">
        <li className="guide-card">
          <span className="guide-step-num" aria-label="1단계">1</span>
          <div className="guide-card-art">
            {isRead ? (
              <img
                className="guide-step-img"
                src="/images/guide-read-01.png"
                alt="1단계: 단어를 읽고 확인하기"
                draggable={false}
              />
            ) : (
              <div
                className={`guide-audio-wrap ${isSpeaking ? 'is-speaking' : ''}`}
              >
                <img
                  className="guide-step-img"
                  src="/images/guide-listen-01.png"
                  alt="1단계: 스피커를 눌러 소리 듣기"
                  draggable={false}
                />
                <button
                  type="button"
                  className="guide-speaker-hotspot"
                  onClick={handlePlayAudio}
                  aria-label="단어 음성 듣기"
                />
              </div>
            )}
          </div>
        </li>

        <li className="guide-card">
          <span className="guide-step-num" aria-label="2단계">2</span>
          <div className="guide-card-art">
            <img
              className="guide-step-img"
              src="/images/guide-02.png"
              alt="2단계: 교실에서 사물 찾기"
              draggable={false}
            />
          </div>
        </li>

        <li className="guide-card">
          <span className="guide-step-num" aria-label="3단계">3</span>
          <div className="guide-card-art">
            <img
              className="guide-step-img"
              src="/images/guide-03.png"
              alt="3단계: 휴대폰으로 촬영하기"
              draggable={false}
            />
          </div>
        </li>

        <li className="guide-card">
          <span className="guide-step-num" aria-label="4단계">4</span>
          <div className="guide-card-art">
            <img
              className="guide-step-img"
              src="/images/guide-04.png"
              alt="4단계: 정답 확인하기"
              draggable={false}
            />
          </div>
        </li>
      </ol>

      {/* 하단 큰 시작 버튼 */}
      <footer className="guide-footer">
        <button
          type="button"
          className="guide-start-btn"
          onClick={handleStartClick}
        >
          시작
        </button>
      </footer>
    </div>
  );
}
