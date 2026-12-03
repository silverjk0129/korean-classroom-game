import type { CameraError } from '../hooks/useCamera';

interface Props {
  /** null이면 카메라 준비(권한 요청) 중 */
  error: CameraError | null;
  onRetry: () => void;
}

const MESSAGES: Record<CameraError, { title: string; help: string }> = {
  denied: {
    title: '카메라를 허용해 주세요',
    help: '다시 시도해도 안 되면 브라우저 설정에서 카메라를 "허용"으로 바꾼 뒤 새로고침해 주세요.',
  },
  notfound: {
    title: '카메라가 없어요',
    help: '카메라가 있는 휴대폰에서 열어 주세요.',
  },
  insecure: {
    title: '카메라를 쓸 수 없어요',
    help: '보안 주소(https://)로 접속해야 카메라를 사용할 수 있어요.',
  },
  unavailable: {
    title: '카메라를 켤 수 없어요',
    help: '카메라를 사용하는 다른 앱을 닫고 다시 시도해 주세요.',
  },
};

export function CameraNotice({ error, onRetry }: Props) {
  if (!error) {
    return (
      <div className="camera-notice" role="status">
        <p className="camera-notice-title">카메라 준비 중…</p>
      </div>
    );
  }

  return (
    <div className="camera-notice camera-notice--error" role="alert">
      <span className="camera-notice-icon" aria-hidden="true">📷</span>
      <p className="camera-notice-title">{MESSAGES[error].title}</p>
      <p className="camera-notice-help">{MESSAGES[error].help}</p>
      <button type="button" className="camera-notice-btn" onClick={onRetry}>
        다시 시도
      </button>
    </div>
  );
}
