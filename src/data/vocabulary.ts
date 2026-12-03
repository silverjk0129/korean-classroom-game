/** 미션 출제용 교실 어휘 10개 ('창문' 제외) */
export const MISSION_WORDS = [
  '책상',
  '의자',
  '문',
  '책',
  '볼펜',
  '지우개',
  '필통',
  '가방',
  '안경',
  '휴대폰',
] as const;

export type MissionWord = (typeof MISSION_WORDS)[number];

/** 단어 카드에 쓰는 사물 이미지 (public/images) */
export const VOCAB_IMAGES: Record<MissionWord, string> = {
  책상: '/images/vocab-desk.webp',
  의자: '/images/vocab-chair.webp',
  문: '/images/vocab-door.webp',
  책: '/images/vocab-book.webp',
  볼펜: '/images/vocab-pen.webp',
  지우개: '/images/vocab-eraser.webp',
  필통: '/images/vocab-pencilcase.webp',
  가방: '/images/vocab-bag.webp',
  안경: '/images/vocab-glasses.webp',
  휴대폰: '/images/vocab-phone.webp',
};

/** 중복 없이 어휘를 무작위 순서로 섞기 (Fisher-Yates). 기본은 전체 10개 */
export function createShuffledMissionWords(
  words: readonly string[] = MISSION_WORDS,
): string[] {
  const list = [...words];
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}
