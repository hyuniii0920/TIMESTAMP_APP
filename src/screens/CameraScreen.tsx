import { useRef, useState } from 'react';
import { Camera } from '../components/camera/Camera';
import { CaptureButton } from '../components/capture/CaptureButton';
import { PreviewModal } from '../components/capture/PreviewModal';
import { TagSelector } from '../components/overlay/TagSelector';
import { TimestampOverlay } from '../components/overlay/TimestampOverlay';
import { InstallBanner } from '../components/pwa/InstallBanner';
import { OfflineReadyToast } from '../components/pwa/OfflineReadyToast';
import { useCapture } from '../hooks/useCapture';
import { usePwaStatus } from '../hooks/usePwaStatus';
import { useShare } from '../hooks/useShare';
import { buildCaptureFileName } from '../lib/buildCaptureFileName';
import { downloadFromUrl } from '../lib/downloadFromUrl';
import type { TagId } from '../types/timestamp';

/**
 * [화면 1] 카메라 및 촬영 화면 (Main)
 * 전체 화면 카메라 프리뷰 위에 실시간 타임스탬프 오버레이·태그 선택 UI·촬영 버튼을
 * 쌓아 올리고, 촬영 시 Canvas로 합성된 결과를 미리보기로 보여준다.
 */
export function CameraScreen() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [selectedTagId, setSelectedTagId] = useState<TagId | null>(null);

  const { capture, result, isCapturing, error, reset } = useCapture({ videoRef, selectedTagId });
  const { isSupported: isShareSupported, isSharing, error: shareError, share } = useShare();
  const { offlineReady, dismissOfflineReady } = usePwaStatus();

  const handleSelectTag = (tagId: TagId) => {
    setSelectedTagId((prev) => (prev === tagId ? null : tagId));
  };

  const handleCapture = () => {
    capture().catch(() => {
      // 실패 사유는 useCapture의 error 상태로 노출되므로 여기서는 별도 처리하지 않는다.
    });
  };

  // 다운로드(갤러리 저장)와 공유는 합성 시점의 시각을 그대로 파일명에 사용해 burn-in 텍스트와 일관성을 유지한다.
  const handleSave = () => {
    if (!result) return;
    downloadFromUrl(result.url, buildCaptureFileName(result.capturedAt));
  };

  const handleShare = () => {
    if (!result) return;
    void share({
      blob: result.blob,
      fileName: buildCaptureFileName(result.capturedAt),
      title: 'MyTimeSnap',
      text: 'MyTimeSnap으로 남긴 오늘의 기록이에요.',
    });
  };

  return (
  // 1. main을 flex 구조로 바꾸고 items-center, justify-center를 주어 카메라를 화면 중앙에 배치합니다.
  <main className="fixed inset-0 h-[100dvh] w-screen overflow-hidden bg-black flex flex-col items-center justify-center">
    
    {/* 2. 카메라를 감싸는 영역 (비율 유지를 원하시면 aspect-video 등을 추가할 수 있습니다) */}
    <div className="relative h-full w-full flex items-center justify-center">
      <Camera ref={videoRef} className="h-full w-full object-cover" initialFacingMode="environment" />
    </div>

    {/* 우상단 알림 배너 영역 (기존 유지) */}
    <div
      className="pointer-events-none absolute inset-x-3 z-40 flex flex-col gap-2"
      style={{ top: 'calc(env(safe-area-inset-top, 0px) + 4.75rem)' }}
    >
      {offlineReady && <OfflineReadyToast onDismiss={dismissOfflineReady} />}
      <InstallBanner />
    </div>

    {/* 하단 컨트롤러 영역 (absolute로 카메라 위에 둥둥 뜨게 배치) */}
    <div
      className="absolute inset-x-0 bottom-0 flex flex-col items-center gap-4 px-4 pt-8"
      style={{ paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 2.5rem)' }}
    >
      {/* 타임스탬프와 태그 선택 */}
      <TimestampOverlay selectedTagId={selectedTagId} className="w-full" />
      <TagSelector selectedTagId={selectedTagId} onSelectTag={handleSelectTag} />
      
      {/* 촬영 버튼 */}
      <CaptureButton onCapture={handleCapture} disabled={isCapturing} isCapturing={isCapturing} />
      {error && <p className="text-xs text-red-600">{error.message}</p>}
    </div>

    {result && (
      <PreviewModal
        imageUrl={result.url}
        onClose={reset}
        onSave={handleSave}
        onShare={handleShare}
        isShareSupported={isShareSupported}
        isSharing={isSharing}
        shareError={shareError}
      />
    )}
  </main>
);
}
