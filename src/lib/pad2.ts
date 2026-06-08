/** 한 자리 숫자를 '0'으로 채워 두 자리 문자열로 만든다 (예: 5 → '05') */
export function pad2(value: number): string {
  return String(value).padStart(2, '0');
}
