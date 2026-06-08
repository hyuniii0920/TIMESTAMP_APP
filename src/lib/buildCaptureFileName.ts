import { pad2 } from './pad2';

/** 캡처 시각을 기준으로 'mytimesnap_20260608-223145.jpg' 형식의 파일명을 만든다 */
export function buildCaptureFileName(capturedAt: Date): string {
  const datePart = `${capturedAt.getFullYear()}${pad2(capturedAt.getMonth() + 1)}${pad2(capturedAt.getDate())}`;
  const timePart = `${pad2(capturedAt.getHours())}${pad2(capturedAt.getMinutes())}${pad2(capturedAt.getSeconds())}`;

  return `mytimesnap_${datePart}-${timePart}.jpg`;
}
