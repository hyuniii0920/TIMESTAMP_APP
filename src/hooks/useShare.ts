import { useCallback, useState } from 'react';

interface SharePayload {
  blob: Blob;
  fileName: string;
  title?: string;
  text?: string;
}

interface UseShareResult {
  /** 현재 브라우저가 파일 공유(navigator.share)를 지원하는지 여부 */
  isSupported: boolean;
  /** 공유 시트가 열려 있는 동안 true */
  isSharing: boolean;
  error: Error | null;
  /** Blob을 파일로 감싸 OS 공유 시트를 띄운다. 사용자가 시트를 취소해도 에러로 취급하지 않는다 */
  share: (payload: SharePayload) => Promise<void>;
}

/**
 * Web Share API(navigator.share)를 감싼 훅.
 * PLANNING.md의 안내대로 지원 여부를 먼저 확인해 미지원 브라우저에서는
 * 호출자가 다른 수단(예: 갤러리 저장 안내)으로 대체할 수 있도록 isSupported를 노출한다.
 */
export function useShare(): UseShareResult {
  const [isSharing, setIsSharing] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const isSupported = typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  const share = useCallback(
    async ({ blob, fileName, title, text }: SharePayload) => {
      if (!isSupported) {
        const unsupportedError = new Error('이 브라우저에서는 공유 기능을 지원하지 않습니다.');
        setError(unsupportedError);
        return;
      }

      const file = new File([blob], fileName, { type: blob.type });
      const shareData: ShareData = { files: [file], title, text };

      if (typeof navigator.canShare === 'function' && !navigator.canShare(shareData)) {
        setError(new Error('이 형식의 이미지는 공유할 수 없습니다.'));
        return;
      }

      setIsSharing(true);
      setError(null);

      try {
        await navigator.share(shareData);
      } catch (err) {
        // 사용자가 공유 시트를 취소(AbortError)한 경우는 실패가 아니므로 에러로 표시하지 않는다.
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setError(err instanceof Error ? err : new Error('공유하는 중 오류가 발생했습니다.'));
      } finally {
        setIsSharing(false);
      }
    },
    [isSupported],
  );

  return { isSupported, isSharing, error, share };
}
