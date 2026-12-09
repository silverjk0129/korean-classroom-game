import { useCallback, useEffect, useRef, useState } from 'react';
import { STUDENT_URL } from '../config';
import { QrCode } from './QrCode';
import './TeacherScreen.css';

/** 화면에 보여 주는 주소 (https:// 와 끝의 / 는 생략) */
const DISPLAY_URL = STUDENT_URL.replace(/^https?:\/\//, '').replace(/\/$/, '');

type FullscreenElement = HTMLElement & { webkitRequestFullscreen?: () => void };
type FullscreenDocument = Document & {
  webkitFullscreenElement?: Element | null;
  webkitExitFullscreen?: () => void;
};

const getFullscreenElement = () =>
  document.fullscreenElement ?? (document as FullscreenDocument).webkitFullscreenElement ?? null;

function canFullscreen() {
  const root = document.documentElement as FullscreenElement;
  return Boolean(root.requestFullscreen ?? root.webkitRequestFullscreen);
}

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // 보안 연결이 아니거나 권한이 없을 때를 위한 대체 방법
    const box = document.createElement('textarea');
    box.value = text;
    box.style.position = 'fixed';
    box.style.opacity = '0';
    document.body.appendChild(box);
    box.select();
    const ok = document.execCommand('copy');
    box.remove();
    return ok;
  }
}

/** 교실 TV·빔프로젝터용 학생 접속 안내 화면. 카메라와 AI를 사용하지 않음 */
export default function TeacherScreen() {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [copyState, setCopyState] = useState<'idle' | 'done' | 'failed'>('idle');
  const guideRef = useRef<HTMLDialogElement>(null);
  const copyTimerRef = useRef<number | null>(null);
  const [fullscreenSupported] = useState(canFullscreen);

  useEffect(() => {
    document.title = '교사용 · 한국어로 교실 정복!';
    const sync = () => setIsFullscreen(Boolean(getFullscreenElement()));
    document.addEventListener('fullscreenchange', sync);
    document.addEventListener('webkitfullscreenchange', sync);
    return () => {
      document.removeEventListener('fullscreenchange', sync);
      document.removeEventListener('webkitfullscreenchange', sync);
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const toggleFullscreen = useCallback(async () => {
    const root = document.documentElement as FullscreenElement;
    const doc = document as FullscreenDocument;
    try {
      if (getFullscreenElement()) {
        await (document.exitFullscreen?.() ?? doc.webkitExitFullscreen?.());
      } else {
        await (root.requestFullscreen?.() ?? root.webkitRequestFullscreen?.());
      }
    } catch {
      // 브라우저가 거부하면 그대로 둠
    }
  }, []);

  async function handleCopy() {
    setCopyState((await copyText(STUDENT_URL)) ? 'done' : 'failed');
    if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setCopyState('idle'), 2500);
  }

  return (
    <div className="teacher-root">
      <main className="teacher-stage">
        {/* 상단 오른쪽 도구 버튼 */}
        <div className="teacher-toolbar">
          <button type="button" className="teacher-btn" onClick={() => guideRef.current?.showModal()}>
            <span aria-hidden="true">📋</span>
            수업 안내 <small lang="en">GUIDE</small>
          </button>
          {fullscreenSupported && (
            <button type="button" className="teacher-btn" onClick={toggleFullscreen}>
              <span aria-hidden="true">{isFullscreen ? '🗗' : '⛶'}</span>
              {isFullscreen ? '전체 화면 끄기' : '전체 화면'}
              <small lang="en">{isFullscreen ? 'EXIT' : 'FULLSCREEN'}</small>
            </button>
          )}
        </div>

        {/* 왼쪽: 제목과 탐정 캐릭터 */}
        <section className="teacher-left">
          <img className="teacher-title" src="/images/title.png" alt="한국어로 교실 정복!" draggable={false} />
          <div className="teacher-detective" role="img" aria-label="탐정 캐릭터">
            <img src="/images/bg-classroom.png" alt="" draggable={false} />
          </div>
        </section>

        {/* 오른쪽: QR코드 */}
        <section className="teacher-right" aria-label="학생용 접속 QR코드">
          <div className="teacher-qr-card">
            <QrCode value={STUDENT_URL} label={`학생용 접속 QR코드: ${STUDENT_URL}`} />
          </div>
          <p className="teacher-scan-ko">QR코드를 찍어요!</p>
          <p className="teacher-scan-en" lang="en">SCAN &amp; PLAY</p>
          <div className="teacher-url">
            <span className="teacher-url-text">{DISPLAY_URL}</span>
            <button type="button" className="teacher-copy" onClick={handleCopy} aria-live="polite">
              {copyState === 'done' ? '복사됨! COPIED' : copyState === 'failed' ? '복사 실패 · 직접 선택' : '복사 COPY'}
            </button>
          </div>
        </section>

        {/* 하단: 모드 안내 */}
        <section className="teacher-modes" aria-label="게임 모드 안내">
          <div className="teacher-mode teacher-mode--read">
            <img src="/images/btn-read.png" alt="읽고 찾아요" draggable={false} />
            <div>
              <p className="teacher-mode-en" lang="en">READ &amp; FIND</p>
              <p className="teacher-mode-ko">글자를 읽고 사물을 찾아요</p>
            </div>
          </div>
          <div className="teacher-mode teacher-mode--listen">
            <img src="/images/btn-listen.png" alt="듣고 찾아요" draggable={false} />
            <div>
              <p className="teacher-mode-en" lang="en">LISTEN &amp; FIND</p>
              <p className="teacher-mode-ko">소리를 듣고 사물을 찾아요</p>
            </div>
          </div>
        </section>

        {/* 수업 활용 안내 */}
        <dialog
          ref={guideRef}
          className="teacher-guide"
          aria-labelledby="teacher-guide-title"
          onClick={(event) => {
            if (event.target === guideRef.current) guideRef.current?.close();
          }}
        >
          <h2 id="teacher-guide-title">수업 활용 안내</h2>
          <ol>
            <li>학생들이 <b>휴대폰 카메라</b>로 QR코드를 찍어요. 안 되면 아래 주소를 복사해서 보내 주세요.</li>
            <li><b>읽고 찾아요</b> 또는 <b>듣고 찾아요</b>를 고르고, 카메라 사용을 <b>허용</b>해요.</li>
            <li>단어를 읽거나 듣고, 교실에서 같은 <b>사물</b>을 찾아 촬영해요. AI가 바로 정답을 알려 줘요.</li>
            <li>2번 틀리면 <b>PASS</b>할 수 있어요. 끝나면 PASS한 단어를 다시 도전하거나 정답을 확인해요.</li>
          </ol>
          <p className="teacher-guide-warn">
            ⚠️ <b>사물만 촬영해 주세요.</b> 사람의 얼굴, 이름, 개인정보가 사진에 나오지 않게 해 주세요.
          </p>
          <p className="teacher-guide-note">인터넷 연결이 필요해요. 촬영한 사진은 정답 확인에만 쓰이고, 게임에 저장되지 않아요.</p>
          <button type="button" className="teacher-btn teacher-guide-close" onClick={() => guideRef.current?.close()}>
            닫기 <small lang="en">CLOSE</small>
          </button>
        </dialog>
      </main>
    </div>
  );
}
