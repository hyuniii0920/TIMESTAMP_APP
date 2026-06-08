import { TAG_CATEGORY_LABELS, TAG_OPTIONS, type TagCategory, type TagId } from '../../types/timestamp';

interface TagSelectorProps {
  selectedTagId: TagId | null;
  onSelectTag: (tagId: TagId) => void;
}

const CATEGORIES: TagCategory[] = ['diet', 'exercise'];

/**
 * 식단(아침/점심/저녁/간식)·운동(오운완) 카테고리별 태그를 고르는 칩 형태의 선택 UI.
 * 위치·여백은 부모(하단 컨트롤 패널)가 책임지므로 너비를 채우는 일반 블록으로 둔다.
 * (이전엔 자체 absolute 포지셔닝을 갖고 있어 부모의 컨테이닝 블록이 되어버려 캡처 버튼과 겹치는 문제가 있었다.)
 */
export function TagSelector({ selectedTagId, onSelectTag }: TagSelectorProps) {
  return (
    <div className="flex w-full flex-col gap-2">
      {CATEGORIES.map((category) => (
        <div key={category} className="flex items-center gap-2 overflow-x-auto">
          <span className="shrink-0 text-xs font-semibold text-neutral-500">{TAG_CATEGORY_LABELS[category]}</span>
          {TAG_OPTIONS.filter((tag) => tag.category === category).map((tag) => {
            const isSelected = tag.id === selectedTagId;
            return (
              <button
                key={tag.id}
                type="button"
                onClick={() => onSelectTag(tag.id)}
                aria-pressed={isSelected}
                className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-medium transition active:scale-95 ${
                  isSelected ? 'bg-neutral-900 text-white' : 'bg-neutral-900/6 text-neutral-700 backdrop-blur-sm'
                }`}
              >
                {tag.label}
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}
