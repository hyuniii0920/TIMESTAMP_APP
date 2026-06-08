/** 'user' = 전면 카메라, 'environment' = 후면 카메라 */
export type FacingMode = 'user' | 'environment';

export type CameraErrorReason =
  | 'permission-denied'
  | 'not-found'
  | 'not-readable'
  | 'unsupported'
  | 'unknown';

export interface CameraError {
  reason: CameraErrorReason;
  message: string;
}

export type CameraStatus = 'idle' | 'loading' | 'ready' | 'error';
