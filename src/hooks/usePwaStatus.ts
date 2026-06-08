import { useState } from 'react';
import { useRegisterSW } from 'virtual:pwa-register/react';

interface UsePwaStatusResult {
  /** 정적 리소스 사전 캐싱이 끝나 오프라인 진입이 가능해진 직후 한 번 true가 된다 */
  offlineReady: boolean;
  /** offlineReady 안내를 닫을 때 호출(토스트 자동/수동 닫기에서 사용) */
  dismissOfflineReady: () => void;
  error: Error | null;
}

/**
 * vite-plugin-pwa가 생성한 Service Worker를 등록하고 상태를 구독하는 훅.
 * registerType: 'autoUpdate'이므로 업데이트는 자동으로 적용되며,
 * 여기서는 '오프라인 준비 완료' 신호만 받아 사용자에게 짧게 알려준다.
 */
export function usePwaStatus(): UsePwaStatusResult {
  const [error, setError] = useState<Error | null>(null);

  const {
    offlineReady: [offlineReady, setOfflineReady],
  } = useRegisterSW({
    onRegisterError(registerError) {
      setError(registerError instanceof Error ? registerError : new Error('Service Worker 등록에 실패했습니다.'));
    },
  });

  return {
    offlineReady,
    dismissOfflineReady: () => setOfflineReady(false),
    error,
  };
}
