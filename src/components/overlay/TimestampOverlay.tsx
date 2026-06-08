import { useClock } from '../../hooks/useClock';
import { TAG_OPTIONS, type TagId } from '../../types/timestamp';

interface TimestampOverlayProps {
  selectedTagId: TagId | null;
  className?: string;
}

/**
 * 실시간 타임스탬프 오버레이.
 * 'YYYY.MM.DD HH:mm:ss' 시각, 요일, 선택된 카테고리 태그를 1초마다 갱신해 보여준다.
 * Canvas 합성 결과가 이미지 하단·좌측에 동일한 정보를 burn-in하므로,
 * "어디에 찍힐지" 그대로 미리볼 수 있도록 화면에서도 같은 위치(하단 컨트롤 패널 상단)에 좌측 정렬로 배치한다.
 * 라이브 뷰파인더(정사각형 박스) 아래의 밝은 배경 위에 놓이므로, 비디오 위 오버레이와 달리
 * 어두운 텍스트 색만으로 충분한 대비를 얻는다(그림자 불필요).
 */
export function TimestampOverlay({ selectedTagId, className = '' }: TimestampOverlayProps) {
  const { timestamp, dayOfWeek } = useClock();
  const selectedTag = TAG_OPTIONS.find((tag) => tag.id === selectedTagId) ?? null;

  return (
    <div className={`flex flex-col items-start gap-1.5 text-neutral-900 ${className}`}>
      {selectedTag && (
        <span className="rounded-full bg-neutral-900/8 px-3 py-1 text-sm font-semibold text-neutral-700 backdrop-blur-sm">
          {selectedTag.label}
        </span>
      )}
      <p className="text-2xl font-semibold leading-tight tracking-tight tabular-nums">{timestamp}</p>
      <p className="text-sm font-medium text-neutral-500">{dayOfWeek}</p>
    </div>
  );
}
