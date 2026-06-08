import { useCallback, useEffect, useRef, useState } from 'react';
import { canvasToBlob, composeSnapshotCanvas } from '../lib/composeSnapshot';
import { TAG_OPTIONS, type TagId } from '../types/timestamp';
import { getClockSnapshot } from './useClock';

export interface CaptureResult {
  /** 합성된 이미지의 저장/공유용 Blob */
  blob: Blob;
  /** Blob을 가리키는 객체 URL (미리보기 <img src> 등에 바로 사용). reset()·재캡처·언마운트 시 자동으로 해제된다 */
  url: string;
  /** 캡처가 일어난 시각. 파일명 등 저장/공유 메타데이터를 합성 텍스트와 동일한 기준으로 만들 때 사용한다 */
  capturedAt: Date;
}

interface UseCaptureOptions {
  /** 캡처 대상이 되는 <video> 엘리먼트의 ref (Camera 컴포넌트로부터 forwardRef로 전달받은 것) */
  videoRef: React.RefObject<HTMLVideoElement | null>;
  /** 합성할 때 함께 표시할 선택된 카테고리 태그 */
  selectedTagId: TagId | null;
}

interface UseCaptureResult {
  /** 현재 비디오 프레임을 캡처해 합성하고, Blob과 객체 URL을 반환한다 */
  capture: () => Promise<CaptureResult>;
  /** 가장 최근 캡처 결과 (없으면 null) */
  result: CaptureResult | null;
  /** 캡처~합성~Blob 변환이 진행 중인지 여부 */
  isCapturing: boolean;
  error: Error | null;
  /** 미리보기를 닫고 결과를 비운다 (다시 찍기 흐름에서 사용, 객체 URL도 함께 해제) */
  reset: () => void;
}

/**
 * 촬영 버튼 클릭 시 현재 비디오 프레임을 원본 해상도 그대로 캡처하고,
 * 하단에 날짜·시간·요일·선택 태그를 Canvas로 합성(burn-in)한 뒤
 * 저장/공유용 Blob과 미리보기용 객체 URL을 만들어 반환하는 훅.
 */
export function useCapture({ videoRef, selectedTagId }: UseCaptureOptions): UseCaptureResult {
  const [result, setResult] = useState<CaptureResult | null>(null);
  const [isCapturing, setIsCapturing] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  // 객체 URL은 setState 타이밍과 무관하게 즉시 해제할 수 있어야 하므로 ref로도 추적한다.
  const resultRef = useRef<CaptureResult | null>(null);

  const releaseResult = useCallback(() => {
    if (resultRef.current) {
      URL.revokeObjectURL(resultRef.current.url);
      resultRef.current = null;
    }
  }, []);

  // 언마운트 시 마지막으로 만든 객체 URL을 해제해 메모리 누수를 막는다.
  useEffect(() => {
    return () => releaseResult();
  }, [releaseResult]);

  const capture = useCallback(async (): Promise<CaptureResult> => {
    const video = videoRef.current;

    if (!video || video.videoWidth === 0 || video.videoHeight === 0) {
      const notReadyError = new Error('카메라가 아직 준비되지 않았습니다. 잠시 후 다시 시도해주세요.');
      setError(notReadyError);
      throw notReadyError;
    }

    setIsCapturing(true);
    setError(null);

    try {
      // 합성 텍스트는 useClock의 표시값(최대 1초 지연 가능)이 아니라
      // 캡처 시점의 실제 시각을 새로 계산해 정확한 순간을 기록한다.
      const capturedAt = new Date();
      const { timestamp, dayOfWeek } = getClockSnapshot(capturedAt);
      const selectedTag = TAG_OPTIONS.find((tag) => tag.id === selectedTagId) ?? null;
      const overlayLines = selectedTag ? [timestamp, dayOfWeek, `#${selectedTag.label}`] : [timestamp, dayOfWeek];

      const canvas = composeSnapshotCanvas(video, overlayLines);
      const blob = await canvasToBlob(canvas);
      const url = URL.createObjectURL(blob);

      releaseResult();
      const next: CaptureResult = { blob, url, capturedAt };
      resultRef.current = next;
      setResult(next);
      return next;
    } catch (err) {
      const captureError = err instanceof Error ? err : new Error('이미지를 합성하는 중 오류가 발생했습니다.');
      setError(captureError);
      throw captureError;
    } finally {
      setIsCapturing(false);
    }
  }, [videoRef, selectedTagId, releaseResult]);

  const reset = useCallback(() => {
    releaseResult();
    setResult(null);
  }, [releaseResult]);

  return { capture, result, isCapturing, error, reset };
}
