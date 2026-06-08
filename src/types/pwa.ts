/**
 * 표준 DOM 타입에는 아직 포함되지 않은 설치 배너용 이벤트.
 * Chromium 계열 브라우저가 설치 가능 시점에 'beforeinstallprompt'로 전달한다.
 */
export interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
  prompt: () => Promise<void>;
}
