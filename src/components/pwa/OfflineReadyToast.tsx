import { useEffect } from 'react';

interface OfflineReadyToastProps {
  onDismiss: () => void;
}

const AUTO_DISMISS_MS = 4000;

/** Service Worker가 정적 리소스 사전 캐싱을 마쳐 오프라인 진입이 가능해졌음을 한 번 알려주는 토스트 */
export function OfflineReadyToast({ onDismiss }: OfflineReadyToastProps) {
  useEffect(() => {
    const timeoutId = setTimeout(onDismiss, AUTO_DISMISS_MS);
    return () => clearTimeout(timeoutId);
  }, [onDismiss]);

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-auto flex items-center gap-3 rounded-2xl border border-black/10 bg-white/85 px-4 py-3 text-sm text-neutral-900 shadow-lg backdrop-blur-md"
    >
      <span aria-hidden="true" className="text-lg leading-none">
        ✅
      </span>
      <p className="flex-1">오프라인에서도 MyTimeSnap을 사용할 수 있어요.</p>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="알림 닫기"
        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-neutral-400 transition active:scale-90"
      >
        <span aria-hidden="true">✕</span>
      </button>
    </div>
  );
}
