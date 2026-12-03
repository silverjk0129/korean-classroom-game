import type { RecognizeErrorKind } from '../utils/recognize';

/** AI가 사진을 분석하는 동안의 로딩 애니메이션 */
export function AnalyzingOverlay() {
  return (
    <div className="mission-feedback mission-feedback--analyzing" role="status">
      <div className="analyzing-stage" aria-hidden="true">
        <span className="analyzing-star star-a">⭐</span>
        <span className="analyzing-star star-b">✨</span>
        <span className="analyzing-glass">🔍</span>
      </div>
      <p className="analyzing-text">
        찾는 중
        <span className="analyzing-dot">.</span>
        <span className="analyzing-dot">.</span>
        <span className="analyzing-dot">.</span>
      </p>
    </div>
  );
}

const ERROR_MESSAGES: Record<RecognizeErrorKind, { icon: string; title: string; help: string }> = {
  network: { icon: '📡', title: '연결이 안 돼요', help: '인터넷을 확인하고 다시 시도해 주세요.' },
  busy: { icon: '⏳', title: '잠깐만요', help: '조금 기다린 후 다시 시도해 주세요.' },
  config: { icon: '🛠️', title: 'AI를 쓸 수 없어요', help: '선생님께 알려 주세요. (서버 설정 확인)' },
};

/** 통신 오류 안내 (오답이 아니며 실패 횟수에 넣지 않음) */
export function AnalysisErrorOverlay({ kind }: { kind: RecognizeErrorKind }) {
  const message = ERROR_MESSAGES[kind];
  return (
    <div className="mission-feedback mission-feedback--error" role="alert">
      <span className="camera-notice-icon" aria-hidden="true">{message.icon}</span>
      <p className="camera-notice-title">{message.title}</p>
      <p className="camera-notice-help">{message.help}</p>
    </div>
  );
}
