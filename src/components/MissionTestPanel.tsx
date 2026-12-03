/**
 * [DEV TEST ONLY]
 * 추후 실제 카메라 및 OpenAI API 정답 판별 연결 시
 * 이 컴포넌트와 MissionScreen 내 호출부만 삭제하면 됩니다.
 */
interface Props {
  disabled: boolean;
  onSimulateCorrect: () => void;
  onSimulateWrong: () => void;
}

export function MissionTestPanel({
  disabled,
  onSimulateCorrect,
  onSimulateWrong,
}: Props) {
  return (
    <div className="dev-test-panel" aria-label="테스트용 판별 버튼">
      <span className="dev-test-badge">TEST</span>
      <button
        type="button"
        className="dev-test-btn dev-test-btn--correct"
        onClick={onSimulateCorrect}
        disabled={disabled}
      >
        ✓ 정답
      </button>
      <button
        type="button"
        className="dev-test-btn dev-test-btn--wrong"
        onClick={onSimulateWrong}
        disabled={disabled}
      >
        ✕ 오답
      </button>
    </div>
  );
}
