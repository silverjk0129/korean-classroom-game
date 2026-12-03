import { useEffect, useState } from 'react';
import type { CardsKind } from '../types';
import { VOCAB_IMAGES, type MissionWord } from '../data/vocabulary';
import { speakKoreanWord, stopKoreanSpeech } from '../utils/speech';
import { ArrowIcon, CheckIcon, SpeakerIcon } from '../components/Icons';
import '../components/Button.css';
import './CardsScreen.css';

interface Props {
  kind: CardsKind;
  words: string[];
  onDone: () => void;
}

const TITLES: Record<CardsKind, { ko: string; en: string }> = {
  answers: { ko: '정답 확인', en: 'ANSWERS' },
  review: { ko: '복습', en: 'REVIEW' },
};

const imageOf = (word: string) => VOCAB_IMAGES[word as MissionWord];

/** 사물 그림과 단어를 보고 듣는 학습 카드. 카메라와 AI를 사용하지 않음 */
export function CardsScreen({ kind, words, onDone }: Props) {
  const [index, setIndex] = useState(0);
  const word = words[index];
  const isFirst = index === 0;
  const isLast = index === words.length - 1;

  // 카드를 넘기거나 화면을 벗어나면 음성 중단
  useEffect(() => stopKoreanSpeech, [index]);

  // 다음 카드 그림을 미리 불러옴
  useEffect(() => {
    const next = words[index + 1];
    if (next) new Image().src = imageOf(next);
  }, [index, words]);

  return (
    <div className="cards-screen">
      <header className="cards-header">
        <button type="button" className="cards-back" onClick={onDone} aria-label="뒤로 가기">
          <ArrowIcon direction="left" />
        </button>
        <h1 className="cards-title">
          {TITLES[kind].ko} <small lang="en">{TITLES[kind].en}</small>
        </h1>
        <p className="cards-counter" aria-live="polite">
          {index + 1} / {words.length}
        </p>
      </header>

      <main className="cards-card">
        <div className="cards-image-box">
          <img key={word} className="cards-image" src={imageOf(word)} alt={word} draggable={false} />
        </div>
        <p className="cards-word">{word}</p>
        <button type="button" className="ui-btn ui-btn--purple cards-listen" onClick={() => speakKoreanWord(word)}>
          <SpeakerIcon />
          <span>듣기</span>
          <small lang="en">LISTEN</small>
        </button>
      </main>

      <footer className="cards-nav">
        <button type="button" className="ui-btn ui-btn--white" onClick={() => setIndex(index - 1)} disabled={isFirst}>
          <ArrowIcon direction="left" />
          <span>이전</span>
          <small lang="en">BACK</small>
        </button>
        {isLast ? (
          <button type="button" className="ui-btn ui-btn--green" onClick={onDone}>
            <CheckIcon />
            <span>완료</span>
            <small lang="en">DONE</small>
          </button>
        ) : (
          <button type="button" className="ui-btn ui-btn--yellow" onClick={() => setIndex(index + 1)}>
            <span>다음</span>
            <small lang="en">NEXT</small>
            <ArrowIcon direction="right" />
          </button>
        )}
      </footer>
    </div>
  );
}
