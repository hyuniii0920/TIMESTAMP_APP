const OVERLAY_PADDING_X_RATIO = 0.05;
const OVERLAY_FONT_SIZE_RATIO = 0.038;
const OVERLAY_LINE_HEIGHT_RATIO = 1.35;
const OVERLAY_FONT_FAMILY = '-apple-system, "Segoe UI", Roboto, sans-serif';

/**
 * 비디오의 현재 프레임 중앙을 1:1 정사각형으로 크롭해 캔버스에 그리고,
 * 하단 영역에 타임스탬프 텍스트 줄들을 반투명 그라디언트와 함께 합성(burn-in)한다.
 * 라이브 미리보기가 정사각형 박스를 object-cover로 채워 보여주므로,
 * 저장 결과도 같은 방식(가운데 기준 정사각형 크롭)으로 잘라야 "보이는 대로 찍힌다".
 */
export function composeSnapshotCanvas(video: HTMLVideoElement, overlayLines: readonly string[]): HTMLCanvasElement {
  const size = Math.min(video.videoWidth, video.videoHeight);
  const sourceX = (video.videoWidth - size) / 2;
  const sourceY = (video.videoHeight - size) / 2;

  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D 컨텍스트를 생성할 수 없습니다.');
  }

  ctx.drawImage(video, sourceX, sourceY, size, size, 0, 0, size, size);
  drawOverlayLines(ctx, canvas.width, canvas.height, overlayLines);

  return canvas;
}

/** 캔버스 하단에 텍스트 줄을 위에서 아래 순서로 그린다 (마지막 줄이 화면 가장 아래쪽에 위치) */
function drawOverlayLines(ctx: CanvasRenderingContext2D, width: number, height: number, lines: readonly string[]) {
  if (lines.length === 0) return;

  const fontSize = Math.max(18, Math.round(width * OVERLAY_FONT_SIZE_RATIO));
  const lineHeight = Math.round(fontSize * OVERLAY_LINE_HEIGHT_RATIO);
  const paddingX = Math.round(width * OVERLAY_PADDING_X_RATIO);
  const paddingY = Math.round(fontSize * 0.9);
  const blockHeight = paddingY * 2 + lineHeight * lines.length;

  // 사진 배경이 밝아도 글자가 묻히지 않도록 하단에 어두운 그라디언트를 깔아준다.
  const gradient = ctx.createLinearGradient(0, height - blockHeight, 0, height);
  gradient.addColorStop(0, 'rgba(0, 0, 0, 0)');
  gradient.addColorStop(1, 'rgba(0, 0, 0, 0.6)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, height - blockHeight, width, blockHeight);

  ctx.font = `600 ${fontSize}px ${OVERLAY_FONT_FAMILY}`;
  ctx.fillStyle = '#ffffff';
  ctx.textBaseline = 'alphabetic';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
  ctx.shadowBlur = fontSize * 0.3;

  lines.forEach((line, index) => {
    const baseline = height - paddingY - (lines.length - 1 - index) * lineHeight;
    ctx.fillText(line, paddingX, baseline);
  });

  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
}

/** 캔버스를 저장/공유에 적합한 JPEG Blob으로 변환한다 */
export function canvasToBlob(canvas: HTMLCanvasElement, type = 'image/jpeg', quality = 0.92): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) {
        resolve(blob);
      } else {
        reject(new Error('이미지를 파일로 변환하지 못했습니다.'));
      }
    }, type, quality);
  });
}
