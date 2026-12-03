import { useCallback, useEffect, useRef, useState } from 'react';

export type CameraStatus = 'starting' | 'live' | 'error';
export type CameraError = 'denied' | 'notfound' | 'insecure' | 'unavailable';

/** 촬영 사진의 긴 변 최대 크기(px). AI 전송 용량과 비용을 줄이기 위한 크기 */
const MAX_PHOTO_SIZE = 768;

function toCameraError(error: unknown): CameraError {
  const name = error instanceof DOMException ? error.name : '';
  if (name === 'NotAllowedError' || name === 'SecurityError') return 'denied';
  if (name === 'NotFoundError' || name === 'OverconstrainedError') return 'notfound';
  return 'unavailable';
}

/**
 * 후면 카메라 영상을 <video>에 연결하고 사진을 캡처합니다.
 * 화면을 벗어나거나 앱이 백그라운드로 가면 카메라를 끕니다.
 * 사진은 메모리에만 만들며 저장하지 않습니다.
 */
export function useCamera() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [status, setStatus] = useState<CameraStatus>('starting');
  const [error, setError] = useState<CameraError | null>(null);
  const [attempt, setAttempt] = useState(0);

  const retry = useCallback(() => {
    setStatus('starting');
    setError(null);
    setAttempt((prev) => prev + 1);
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    let stream: MediaStream | null = null;
    let cancelled = false;

    function stop() {
      stream?.getTracks().forEach((track) => {
        track.onended = null;
        track.stop();
      });
      stream = null;
      if (video) video.srcObject = null;
    }

    function fail(reason: CameraError) {
      stop();
      setError(reason);
      setStatus('error');
    }

    async function start() {
      // HTTPS(또는 localhost)가 아니면 브라우저가 카메라 기능을 제공하지 않음
      if (!navigator.mediaDevices?.getUserMedia) {
        fail(window.isSecureContext ? 'unavailable' : 'insecure');
        return;
      }
      try {
        const nextStream = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: {
            facingMode: { ideal: 'environment' },
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
        });
        // 권한을 기다리는 동안 화면을 벗어났다면 즉시 끔
        if (cancelled || document.hidden || !video) {
          nextStream.getTracks().forEach((track) => track.stop());
          return;
        }
        stream = nextStream;
        stream.getVideoTracks().forEach((track) => {
          track.onended = () => fail('unavailable');
        });
        video.muted = true;
        video.srcObject = stream;
        await video.play();
        if (!cancelled && stream) {
          setError(null);
          setStatus('live');
        }
      } catch (caught) {
        // 재생 대기 중에 카메라를 끈 경우는 오류가 아님
        if (!cancelled && !document.hidden) fail(toCameraError(caught));
      }
    }

    function handleVisibilityChange() {
      if (document.hidden) {
        stop();
        setStatus('starting');
      } else {
        retry();
      }
    }

    document.addEventListener('visibilitychange', handleVisibilityChange);
    void start();

    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      stop();
    };
  }, [attempt, retry]);

  /** 화면에 보이는 영역 그대로 사진(data URL)으로 만듦. 준비 전이면 null */
  const capture = useCallback((): string | null => {
    const video = videoRef.current;
    if (!video || !video.videoWidth || !video.videoHeight) return null;

    const viewWidth = video.clientWidth || video.videoWidth;
    const viewHeight = video.clientHeight || video.videoHeight;
    const coverScale = Math.max(
      viewWidth / video.videoWidth,
      viewHeight / video.videoHeight,
    );
    const cropWidth = viewWidth / coverScale;
    const cropHeight = viewHeight / coverScale;
    const outputScale = Math.min(1, MAX_PHOTO_SIZE / Math.max(cropWidth, cropHeight));

    const canvas = document.createElement('canvas');
    canvas.width = Math.round(cropWidth * outputScale);
    canvas.height = Math.round(cropHeight * outputScale);
    const context = canvas.getContext('2d');
    if (!context) return null;

    context.drawImage(
      video,
      (video.videoWidth - cropWidth) / 2,
      (video.videoHeight - cropHeight) / 2,
      cropWidth,
      cropHeight,
      0,
      0,
      canvas.width,
      canvas.height,
    );
    return canvas.toDataURL('image/jpeg', 0.8);
  }, []);

  return { videoRef, status, error, retry, capture };
}
