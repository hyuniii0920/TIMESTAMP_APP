import { useInstallPrompt } from '../../hooks/useInstallPrompt';

/**
 * 'beforeinstallprompt'를 가로채 띄우는 커스텀 설치 배너.
 * 카메라 화면 위에 떠 있는 다른 컨트롤과 겹치지 않도록 화면 하단에 고정한다.
 */
export function InstallBanner() {
  const { canInstall, promptInstall, dismiss } = useInstallPrompt();

  if (!canInstall) return null;

  const handleInstall = () => {
    promptInstall().catch(() => {
      // 사용자가 시트를 닫거나 브라우저가 막아도 별도 처리할 에러는 아니다.
    });
  };

  return (
    <div
      role="region"
      aria-label="앱 설치 안내"
      className="pointer-events-auto flex items-center gap-3 rounded-2xl border border-black/10 bg-white/85 p-3 text-neutral-900 shadow-lg backdrop-blur-md"
    >
      <span aria-hidden="true" className="text-2xl leading-none">
        📲
      </span>

      <div className="flex-1 text-sm leading-snug">
        <p className="font-semibold">MyTimeSnap 설치하기</p>
        <p className="text-neutral-500">홈 화면에 추가하고 앱처럼 빠르게 실행해보세요.</p>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <button
          type="button"
          onClick={dismiss}
          className="rounded-full px-3 py-1.5 text-xs text-neutral-500 transition active:scale-95"
        >
          나중에
        </button>
        <button
          type="button"
          onClick={handleInstall}
          className="rounded-full bg-neutral-900 px-3.5 py-1.5 text-xs font-semibold text-white transition active:scale-95"
        >
          설치
        </button>
      </div>
    </div>
  );
}
