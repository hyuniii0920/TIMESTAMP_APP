import { useEffect, useRef } from 'react';
import { PreviewActions } from './PreviewActions';

interface PreviewModalProps {
  imageUrl: string;
  /** ESC, 배경 클릭, '다시 찍기' 버튼이 모두 같은 동작(미리보기 종료 후 재촬영 대기)으로 이어진다 */
  onClose: () => void;
  onSave: () => void;
  onShare: () => void;
  isShareSupported: boolean;
  isSharing: boolean;
  shareError: Error | null;
}

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * [화면 2] 촬영 완료 프리뷰 모달.
 * role="dialog" + aria-modal로 보조 기술에 모달 컨텍스트를 알리고,
 * 열릴 때 포커스를 다이얼로그로 옮긴 뒤 Tab 포커스를 내부에 가두고(focus trap),
 * 닫힐 때 이전에 포커스를 갖고 있던 요소로 복원한다.
 */
export function PreviewModal({
  imageUrl,
  onClose,
  onSave,
  onShare,
  isShareSupported,
  isSharing,
  shareError,
}: PreviewModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null;
    dialogRef.current?.focus();

    return () => {
      previouslyFocused?.focus?.();
    };
  }, []);

  // ESC로 닫기와, Tab/Shift+Tab이 모달 바깥으로 빠져나가지 않도록 하는 focus trap을 한 리스너에서 함께 처리한다.
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key !== 'Tab') return;

      const dialog = dialogRef.current;
      if (!dialog) return;

      const focusable = Array.from(dialog.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR));
      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <div
      className="absolute inset-0 z-30 flex flex-col bg-white/95 backdrop-blur-sm"
      // 배경(자기 자신) 클릭 시 닫고, 다이얼로그 영역 클릭은 버블링을 막아 닫히지 않게 한다.
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="preview-modal-title"
        tabIndex={-1}
        onClick={(event) => event.stopPropagation()}
        className="flex h-full w-full flex-col outline-none"
      >
        <h2 id="preview-modal-title" className="sr-only">
          촬영 결과 미리보기
        </h2>

        <button
          type="button"
          onClick={onClose}
          aria-label="미리보기 닫고 다시 찍기"
          className="absolute right-4 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-black/10 bg-white/80 text-lg text-neutral-900 backdrop-blur-sm transition active:scale-90"
          style={{ top: 'calc(env(safe-area-inset-top, 0px) + 1rem)' }}
        >
          <span aria-hidden="true">✕</span>
        </button>

        <div className="relative flex flex-1 items-center justify-center overflow-hidden">
          <img src={imageUrl} alt="합성된 촬영 결과 미리보기" className="h-full w-full object-contain" />
        </div>

        {shareError && (
          <p className="px-4 text-center text-xs text-red-600" role="alert">
            {shareError.message}
          </p>
        )}

        <PreviewActions
          onSave={onSave}
          onShare={onShare}
          onRetake={onClose}
          isShareSupported={isShareSupported}
          isSharing={isSharing}
        />
      </div>
    </div>
  );
}
