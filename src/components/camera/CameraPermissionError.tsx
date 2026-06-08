import type { CameraError } from '../../types/camera';

interface CameraPermissionErrorProps {
  error: CameraError;
  onRetry: () => void;
}

const TITLE_BY_REASON: Record<CameraError['reason'], string> = {
  'permission-denied': '카메라 권한이 필요해요',
  'not-found': '카메라를 찾을 수 없어요',
  'not-readable': '카메라를 사용할 수 없어요',
  unsupported: '지원하지 않는 브라우저예요',
  unknown: '문제가 발생했어요',
};

export function CameraPermissionError({ error, onRetry }: CameraPermissionErrorProps) {
  return (
    <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-white px-8 text-center">
      <span className="text-4xl" aria-hidden="true">
        📵
      </span>
      <h2 className="text-lg font-semibold text-neutral-900">{TITLE_BY_REASON[error.reason]}</h2>
      <p className="text-sm leading-relaxed text-neutral-500">{error.message}</p>

      {error.reason === 'permission-denied' && (
        <p className="text-xs leading-relaxed text-neutral-400">
          브라우저 주소창의 사이트 정보(자물쇠) 아이콘에서 카메라 권한을 허용한 뒤 다시 시도해주세요.
        </p>
      )}

      <button
        type="button"
        onClick={onRetry}
        className="mt-2 rounded-full bg-neutral-900 px-6 py-2.5 text-sm font-medium text-white transition active:scale-95"
      >
        다시 시도
      </button>
    </div>
  );
}
