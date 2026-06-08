import { useCallback, useEffect, useRef, useState } from 'react';
import type { CameraError, CameraStatus, FacingMode } from '../types/camera';

interface UseCameraResult {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  status: CameraStatus;
  error: CameraError | null;
  facingMode: FacingMode;
  toggleFacingMode: () => void;
  retry: () => void;
}

function toCameraError(err: unknown): CameraError {
  if (err instanceof DOMException) {
    switch (err.name) {
      case 'NotAllowedError':
      case 'SecurityError':
        return {
          reason: 'permission-denied',
          message: '카메라 접근 권한이 거부되었습니다. 브라우저 설정에서 카메라 권한을 허용해주세요.',
        };
      case 'NotFoundError':
      case 'OverconstrainedError':
        return {
          reason: 'not-found',
          message: '사용할 수 있는 카메라를 찾을 수 없습니다.',
        };
      case 'NotReadableError':
        return {
          reason: 'not-readable',
          message: '카메라를 사용할 수 없습니다. 다른 앱이 카메라를 사용 중인지 확인해주세요.',
        };
      default:
        return { reason: 'unknown', message: err.message || '카메라를 시작하는 중 오류가 발생했습니다.' };
    }
  }
  return { reason: 'unknown', message: '카메라를 시작하는 중 알 수 없는 오류가 발생했습니다.' };
}

/**
 * getUserMedia 기반으로 카메라 스트림의 시작/정지/전환을 담당하는 훅.
 * 비디오 엘리먼트에 스트림을 직접 바인딩하고, 페이싱 모드 변경·언마운트 시
 * 이전 스트림의 트랙을 정리해 카메라 리소스가 누수되지 않도록 한다.
 */
const UNSUPPORTED_ERROR: CameraError = {
  reason: 'unsupported',
  message: '이 브라우저는 카메라 기능을 지원하지 않습니다.',
};

export function useCamera(initialFacingMode: FacingMode = 'environment'): UseCameraResult {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // getUserMedia 지원 여부는 런타임 동안 바뀌지 않으므로 최초 렌더 시 한 번만 계산한다.
  const [isSupported] = useState(() => Boolean(navigator.mediaDevices?.getUserMedia));

  const [facingMode, setFacingMode] = useState<FacingMode>(initialFacingMode);
  // 최초 로딩 상태는 마운트 시점에 바로 결정되므로 초기값으로 설정한다.
  // (전환·재시도 시의 로딩 전이는 해당 이벤트 핸들러에서 동기적으로 처리한다 — 아래 참고)
  const [status, setStatus] = useState<CameraStatus>(() => (isSupported ? 'loading' : 'error'));
  const [error, setError] = useState<CameraError | null>(() => (isSupported ? null : UNSUPPORTED_ERROR));
  const [retryToken, setRetryToken] = useState(0);

  const stopStream = useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
  }, []);

  useEffect(() => {
    if (!isSupported) return;

    let cancelled = false;

    navigator.mediaDevices
      .getUserMedia({
        audio: false,
        // 해상도를 지정하지 않으면 브라우저가 절전을 위해 낮은 기본 해상도(예: 640x480)를 골라
        // 미리보기와 저장 결과가 모두 흐릿/계단현상으로 보인다. ideal 힌트로 더 높은 해상도를 요청한다
        // (실제로는 카메라가 지원하는 가장 가까운 해상도로 맞춰진다).
        video: {
          facingMode: { ideal: facingMode },
          width: { ideal: 1920 },
          height: { ideal: 1920 },
        },
      })
      .then((stream) => {
        if (cancelled) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }

        streamRef.current = stream;
        const video = videoRef.current;
        if (video) {
          video.srcObject = stream;
          // iOS Safari에서는 srcObject 할당만으로 재생이 시작되지 않을 수 있어 명시적으로 play()를 호출한다.
          void video.play().catch(() => {});
        }
        setStatus('ready');
        setError(null);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setStatus('error');
        setError(toCameraError(err));
      });

    return () => {
      cancelled = true;
      stopStream();
    };
  }, [isSupported, facingMode, retryToken, stopStream]);

  // 카메라 전환·재시도는 사용자 액션이므로, 새 스트림 요청을 시작하기 전에
  // 로딩 상태를 동기적으로 반영해 화면이 즉시 피드백을 준다.
  const toggleFacingMode = useCallback(() => {
    if (!isSupported) return;
    setStatus('loading');
    setError(null);
    setFacingMode((prev) => (prev === 'environment' ? 'user' : 'environment'));
  }, [isSupported]);

  const retry = useCallback(() => {
    if (!isSupported) return;
    setStatus('loading');
    setError(null);
    setRetryToken((token) => token + 1);
  }, [isSupported]);

  return { videoRef, status, error, facingMode, toggleFacingMode, retry };
}
