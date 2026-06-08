interface CaptureButtonProps {
  onCapture: () => void;
  disabled?: boolean;
  isCapturing?: boolean;
}

/** 카메라 셔터 형태의 촬영 버튼. 합성 처리 중에는 안쪽 원이 살짝 줄어들어 진행 상태를 알려준다 */
export function CaptureButton({ onCapture, disabled = false, isCapturing = false }: CaptureButtonProps) {
  return (
    <button
      type="button"
      onClick={onCapture}
      disabled={disabled}
      aria-label="촬영"
      aria-busy={isCapturing}
      className="flex h-[72px] w-[72px] shrink-0 items-center justify-center rounded-full border-[3px] border-neutral-900/80 bg-neutral-900/5 backdrop-blur-sm transition active:scale-95 disabled:opacity-40"
    >
      <span
        aria-hidden="true"
        className={`block h-14 w-14 rounded-full bg-neutral-900 transition-transform duration-150 ${
          isCapturing ? 'scale-[0.7]' : 'scale-100'
        }`}
      />
    </button>
  );
}
