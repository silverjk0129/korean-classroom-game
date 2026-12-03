/** 판별에 실패한 이유. 어떤 경우든 오답으로 처리하지 않습니다. */
export type RecognizeErrorKind = 'network' | 'busy' | 'config';

export class RecognizeError extends Error {
  readonly kind: RecognizeErrorKind;

  constructor(kind: RecognizeErrorKind) {
    super(kind);
    this.kind = kind;
  }
}

const TIMEOUT_MS = 25_000;

/** 호출 횟수 제한용 임시 번호 (개인정보 아님, 저장하지 않음) */
const clientId = Math.random().toString(36).slice(2, 14);

/** 사진 속 사물이 미션 단어와 맞는지 서버에 물어봄 */
export async function recognizeObject(
  word: string,
  image: string,
  controller: AbortController,
): Promise<boolean> {
  const timeoutId = window.setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch('/api/recognize', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Client-Id': clientId },
      body: JSON.stringify({ word, image }),
      signal: controller.signal,
    });
    const data: { match?: unknown; error?: unknown } = await response.json();
    if (response.ok && typeof data.match === 'boolean') return data.match;
    if (response.status === 429) throw new RecognizeError('busy');
    if (data.error === 'config') throw new RecognizeError('config');
    throw new RecognizeError('network');
  } catch (error) {
    throw error instanceof RecognizeError ? error : new RecognizeError('network');
  } finally {
    window.clearTimeout(timeoutId);
  }
}
