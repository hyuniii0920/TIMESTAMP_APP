import { forwardRef } from 'react';
import { useCamera } from '../../hooks/useCamera';
import { mergeRefs } from '../../lib/mergeRefs';
import type { FacingMode } from '../../types/camera';
import { CameraPermissionError } from './CameraPermissionError';
import { CameraToggleButton } from './CameraToggleButton';

interface CameraProps {
  className?: string;
  /** 최초 진입 시 사용할 카메라 방향. 기본값은 후면 카메라(environment) */
  initialFacingMode?: FacingMode;
}

/**
 * getUserMedia 스트림 미리보기 + 전/후면 전환 + 권한 에러 UI를 갖춘
 * 재사용 가능한 카메라 뷰파인더. 자체적으로 스트림 수명 주기를 관리하므로
 * 어느 화면에 배치하더라도 그대로 동작한다.
 *
 * 비디오 DOM 엘리먼트의 ref를 그대로 전달(forwardRef)하므로, 부모(예: 캡처 화면)는
 * 동일한 <video>에 접근해 Canvas에 현재 프레임을 그릴 수 있다.
 */
export const Camera = forwardRef<HTMLVideoElement, CameraProps>(function Camera(
  { className = '', initialFacingMode = 'environment' },
  forwardedRef,
) {
  const { videoRef, status, error, facingMode, toggleFacingMode, retry } = useCamera(initialFacingMode);

  return (
    <div className={`relative flex h-full w-full items-start justify-center overflow-hidden bg-neutral-100 ${className}`}>
      {/* 합성 결과 이미지를 1:1 정사각형으로 가운데 크롭해 저장하므로(composeSnapshotCanvas 참고),
          미리보기도 같은 비율의 정사각형 박스로 제한해야 "보이는 대로 찍히는" WYSIWYG 프레이밍이 된다.
          남는 여백이 아래쪽에만 모이도록 박스를 위쪽에 붙인다(items-start). */}
      <video
        ref={mergeRefs(videoRef, forwardedRef)}
        autoPlay
        muted
        playsInline
        className={`aspect-square w-full object-cover ${facingMode === 'user' ? 'scale-x-[-1]' : ''}`}
      />

      {status === 'loading' && (
        <div className="absolute inset-0 flex items-center justify-center bg-white">
          <p className="text-sm text-neutral-500">카메라를 준비하고 있어요...</p>
        </div>
      )}

      {status === 'error' && error && <CameraPermissionError error={error} onRetry={retry} />}

      {status === 'ready' && <CameraToggleButton facingMode={facingMode} onToggle={toggleFacingMode} />}
    </div>
  );
});
