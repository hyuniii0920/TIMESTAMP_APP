import { useCallback, useEffect, useState } from 'react';
import type { BeforeInstallPromptEvent } from '../types/pwa';

const DISMISSED_STORAGE_KEY = 'mytimesnap:install-banner-dismissed-at';
const DISMISS_COOLDOWN_MS = 1000 * 60 * 60 * 24 * 7; // 7일 — 닫은 직후 매번 다시 뜨지 않도록 한다

function wasRecentlyDismissed(): boolean {
  const dismissedAt = Number(localStorage.getItem(DISMISSED_STORAGE_KEY));
  return Number.isFinite(dismissedAt) && dismissedAt > 0 && Date.now() - dismissedAt < DISMISS_COOLDOWN_MS;
}

interface UseInstallPromptResult {
  /** 브라우저가 설치를 제안할 준비가 됐고, 사용자가 닫지 않았을 때만 true */
  canInstall: boolean;
  /** 네이티브 설치 시트를 띄우고 사용자의 선택 결과를 반환한다 */
  promptInstall: () => Promise<'accepted' | 'dismissed' | null>;
  /** 배너를 닫는다(일정 기간 다시 표시하지 않음) */
  dismiss: () => void;
}

/**
 * 'beforeinstallprompt' 이벤트를 가로채 커스텀 설치 배너에서 원하는 시점에 띄울 수 있게 해주는 훅.
 * 브라우저 기본 미니 인포바 대신, 앱과 톤이 일치하는 배너 UI(InstallBanner)에서 트리거한다.
 */
export function useInstallPrompt(): UseInstallPromptResult {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isDismissed, setIsDismissed] = useState(() => wasRecentlyDismissed());
  const [isInstalled, setIsInstalled] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(display-mode: standalone)').matches,
  );

  useEffect(() => {
    const handleBeforeInstallPrompt = (event: Event) => {
      // 브라우저의 기본 설치 미니 인포바를 막고, 우리가 원하는 시점에 직접 띄운다.
      event.preventDefault();
      setDeferredPrompt(event as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const promptInstall = useCallback(async (): Promise<'accepted' | 'dismissed' | null> => {
    if (!deferredPrompt) return null;

    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;

    // 한 번 사용한 프롬프트 이벤트는 재사용할 수 없으므로 비워둔다.
    setDeferredPrompt(null);
    if (outcome === 'dismissed') {
      localStorage.setItem(DISMISSED_STORAGE_KEY, String(Date.now()));
      setIsDismissed(true);
    }
    return outcome;
  }, [deferredPrompt]);

  const dismiss = useCallback(() => {
    localStorage.setItem(DISMISSED_STORAGE_KEY, String(Date.now()));
    setIsDismissed(true);
  }, []);

  return {
    canInstall: deferredPrompt !== null && !isDismissed && !isInstalled,
    promptInstall,
    dismiss,
  };
}
