import type { GameMode } from '../types';
import './HomeScreen.css';

interface Props {
  onSelectMode: (mode: GameMode) => void;
}

export function HomeScreen({ onSelectMode }: Props) {
  return (
    <div className="home-screen">
      {/* 전체 배경 일러스트 */}
      <img
        className="home-bg"
        src="/images/bg-classroom.png"
        alt=""
        aria-hidden="true"
      />

      {/* 상단 제목 로고 */}
      <header className="home-header">
        <img
          className="home-title-img"
          src="/images/title.png"
          alt="한국어로 교실 정복!"
          draggable={false}
        />
      </header>

      {/* 중앙 교실 일러스트 공간 */}
      <div className="home-spacer" aria-hidden="true" />

      {/* 하단 모드 선택 버튼 */}
      <section className="home-modes" aria-label="게임 모드 선택">
        <button
          type="button"
          className="mode-btn"
          onClick={() => onSelectMode('read')}
          aria-label="읽고 찾아요"
        >
          <img
            className="mode-btn-img"
            src="/images/btn-read.png"
            alt="읽고 찾아요"
            draggable={false}
          />
        </button>

        <button
          type="button"
          className="mode-btn"
          onClick={() => onSelectMode('listen')}
          aria-label="듣고 찾아요"
        >
          <img
            className="mode-btn-img"
            src="/images/btn-listen.png"
            alt="듣고 찾아요"
            draggable={false}
          />
        </button>
      </section>
    </div>
  );
}
