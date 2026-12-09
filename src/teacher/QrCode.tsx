import { useMemo } from 'react';
import qrcode from 'qrcode-generator';

/** 흰 여백(조용한 영역) 칸 수. QR 규격 권장값은 4칸 */
const QUIET_ZONE = 4;

/** 외부 서비스 없이 브라우저에서 직접 만드는 QR코드 (SVG) */
export function QrCode({ value, label }: { value: string; label: string }) {
  const { path, size } = useMemo(() => {
    const qr = qrcode(0, 'M');
    qr.addData(value);
    qr.make();
    const count = qr.getModuleCount();
    let d = '';
    for (let row = 0; row < count; row++) {
      for (let col = 0; col < count; col++) {
        if (qr.isDark(row, col)) {
          d += `M${col + QUIET_ZONE} ${row + QUIET_ZONE}h1v1h-1z`;
        }
      }
    }
    return { path: d, size: count + QUIET_ZONE * 2 };
  }, [value]);

  return (
    <svg
      className="teacher-qr"
      viewBox={`0 0 ${size} ${size}`}
      shapeRendering="crispEdges"
      role="img"
      aria-label={label}
    >
      <rect width={size} height={size} fill="#ffffff" />
      <path d={path} fill="#000000" />
    </svg>
  );
}
