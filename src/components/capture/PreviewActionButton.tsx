interface PreviewActionButtonProps {
  icon: string;
  label: string;
  onClick: () => void;
  disabled?: boolean;
  busy?: boolean;
}

/** 프리뷰 모달 하단 액션 한 칸(아이콘 + 레이블)을 그리는 버튼. 갤러리 저장/SNS 공유/다시 찍기가 동일한 형태를 공유한다 */
export function PreviewActionButton({ icon, label, onClick, disabled = false, busy = false }: PreviewActionButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-busy={busy}
      className="flex flex-1 flex-col items-center gap-1.5 rounded-2xl border border-black/10 bg-neutral-900/4 px-2 py-3 text-xs font-medium text-neutral-700 backdrop-blur-sm transition active:scale-95 disabled:opacity-40"
    >
      <span aria-hidden="true" className="text-2xl leading-none">
        {icon}
      </span>
      <span>{label}</span>
    </button>
  );
}
