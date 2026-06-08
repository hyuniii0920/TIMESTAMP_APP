/** 객체 URL을 가리키는 임시 <a download> 엘리먼트를 클릭해 파일 다운로드(갤러리 저장)를 트리거한다 */
export function downloadFromUrl(url: string, fileName: string): void {
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = fileName;
  anchor.rel = 'noopener';
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
}
