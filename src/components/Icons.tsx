import type { ReactNode } from 'react';

/** 결과 화면과 단어 카드 화면에서 쓰는 일러스트풍 아이콘 */
const LINE = '#432c1e';

function Icon({ children }: { children: ReactNode }) {
  return (
    <svg viewBox="0 0 28 28" className="ui-icon" aria-hidden="true">
      {children}
    </svg>
  );
}

const stroke = {
  stroke: LINE,
  strokeWidth: 2.4,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const;

export function RetryIcon() {
  return (
    <Icon>
      <path d="M 21 11 A 8 8 0 1 0 22 17" fill="none" {...stroke} strokeWidth={3} />
      <polygon points="22,5 24.5,13.5 16,12" fill={LINE} />
    </Icon>
  );
}

export function AnswersIcon() {
  return (
    <Icon>
      <circle cx="12" cy="12" r="8" fill="#ffffff" {...stroke} />
      <path d="M 18 18 L 24 24" fill="none" {...stroke} strokeWidth={4} />
      <path d="M 8.5 12 L 11 14.5 L 15.5 9.5" fill="none" {...stroke} />
    </Icon>
  );
}

export function ReviewIcon() {
  return (
    <Icon>
      <path d="M 14 8 C 11 5 7 5 3 6 V 22 C 7 21 11 21 14 24 C 17 21 21 21 25 22 V 6 C 21 5 17 5 14 8 Z" fill="#ffffff" {...stroke} />
      <path d="M 14 8 V 23" fill="none" {...stroke} />
    </Icon>
  );
}

export function HomeIcon() {
  return (
    <Icon>
      <path d="M 6 12 V 24 H 22 V 12 L 14 5 Z" fill="#fde68a" {...stroke} />
      <path d="M 3 14 L 14 4 L 25 14" fill="none" {...stroke} />
      <rect x="11.5" y="16" width="5" height="8" rx="1" fill="#f97316" {...stroke} strokeWidth={2} />
    </Icon>
  );
}

export function SpeakerIcon() {
  return (
    <Icon>
      <polygon points="3,10 8,10 15,4 15,24 8,18 3,18" fill="#ffffff" {...stroke} />
      <path d="M 19 10 Q 22 14 19 18 M 22.5 7 Q 28 14 22.5 21" fill="none" {...stroke} />
    </Icon>
  );
}

export function ArrowIcon({ direction }: { direction: 'left' | 'right' }) {
  return (
    <Icon>
      <path
        d="M 5 14 H 22 M 15 6 L 23 14 L 15 22"
        transform={direction === 'left' ? 'rotate(180 14 14)' : undefined}
        fill="none"
        {...stroke}
        strokeWidth={3.6}
      />
    </Icon>
  );
}

export function CheckIcon() {
  return (
    <Icon>
      <circle cx="14" cy="14" r="11" fill="#22c55e" {...stroke} />
      <path d="M 8.5 14.5 L 12.5 18.5 L 19.5 10.5" fill="none" stroke="#ffffff" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
    </Icon>
  );
}

export function ClockIcon() {
  return (
    <Icon>
      <circle cx="14" cy="14" r="11" fill="#fde68a" {...stroke} />
      <path d="M 14 8 V 14 L 18.5 17" fill="none" {...stroke} />
    </Icon>
  );
}

export function Star({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <path d="M16 3 L19.5 11.5 L29 12.3 L21.8 18.5 L24 28 L16 23 L8 28 L10.2 18.5 L3 12.3 L12.5 11.5 Z" fill="#fde047" stroke={LINE} strokeWidth="2.2" strokeLinejoin="round" />
    </svg>
  );
}

export function Trophy() {
  return (
    <svg viewBox="0 0 120 112" className="result-trophy-svg" aria-hidden="true">
      <g stroke={LINE} strokeWidth="4" strokeLinejoin="round" strokeLinecap="round">
        <path d="M 33 22 H 16 C 15 42 24 52 40 53 M 87 22 H 104 C 105 42 96 52 80 53" fill="none" strokeWidth="11" />
        <path d="M 33 22 H 16 C 15 42 24 52 40 53 M 87 22 H 104 C 105 42 96 52 80 53" fill="none" stroke="#fbbf24" strokeWidth="4" />
        <path d="M 52 68 H 68 L 71 88 H 49 Z" fill="#f59e0b" />
        <rect x="36" y="87" width="48" height="18" rx="5" fill="#b45309" />
        <path d="M 30 10 H 90 V 36 C 90 57 76 70 60 70 C 44 70 30 57 30 36 Z" fill="#facc15" />
        <path d="M 40 20 V 35 C 40 44 43 50 47 54" fill="none" stroke="#fef9c3" strokeWidth="5" />
      </g>
      <path d="M60 24 L64 33 L74 34 L66.5 40.5 L69 50 L60 45 L51 50 L53.5 40.5 L46 34 L56 33 Z" fill="#ffffff" stroke={LINE} strokeWidth="2.5" strokeLinejoin="round" />
    </svg>
  );
}
