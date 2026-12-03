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

/** 중복 없이 10개 어휘를 무작위 순서로 섞기 (Fisher-Yates) */
export function createShuffledMissionWords(): string[] {
  const list = [...MISSION_WORDS];
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}
