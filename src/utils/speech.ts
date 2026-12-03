interface SpeakOptions {
  onStart?: () => void;
  onEnd?: () => void;
}

/** 브라우저 Web Speech API를 사용해 한국어 단어를 재생 */
export function speakKoreanWord(word: string, options?: SpeakOptions) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return;
  }

  const synth = window.speechSynthesis;
  if (synth.speaking || synth.pending) {
    synth.cancel();
  }

  const utterance = new SpeechSynthesisUtterance(word);
  utterance.lang = 'ko-KR';
  utterance.rate = 0.9;

  const koVoice = synth
    .getVoices()
    .find((voice) => voice.lang.toLowerCase().startsWith('ko'));
  if (koVoice) {
    utterance.voice = koVoice;
  }

  utterance.onstart = () => options?.onStart?.();
  utterance.onend = () => options?.onEnd?.();
  utterance.onerror = () => options?.onEnd?.();

  synth.speak(utterance);
}

/** 진행 중인 한국어 음성 재생 중단 */
export function stopKoreanSpeech() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

/** 초 단위 경과 시간을 MM:SS 형식으로 변환 */
export function formatElapsedTime(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}
