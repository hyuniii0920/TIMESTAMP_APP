import { PreviewActionButton } from './PreviewActionButton';

interface PreviewActionsProps {
  onSave: () => void;
  onShare: () => void;
  onRetake: () => void;
  isShareSupported: boolean;
  isSharing: boolean;
}

/** [화면 2] 프리뷰 모달 하단의 갤러리 저장 / SNS 공유 / 다시 찍기 액션 묶음 */
export function PreviewActions({ onSave, onShare, onRetake, isShareSupported, isSharing }: PreviewActionsProps) {
  return (
    <div
      className="flex items-stretch gap-3 px-4 pt-4"
      style={{ paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 1.5rem)' }}
    >
      <PreviewActionButton icon="💾" label="갤러리에 저장" onClick={onSave} />
      {isShareSupported && (
        <PreviewActionButton icon="📤" label="SNS 공유" onClick={onShare} disabled={isSharing} busy={isSharing} />
      )}
      <PreviewActionButton icon="❌" label="다시 찍기" onClick={onRetake} />
    </div>
  );
}
