# MyTimeSnap (마이타임스냅)

촬영한 사진에 날짜·시간·요일과 식단/운동 태그를 함께 burn-in해 기록하는 **모바일 우선 카메라 PWA**입니다.

🔗 **배포 주소:** https://timestampapp-umber.vercel.app

## 주요 기능

- **실시간 카메라 미리보기 + 전/후면 전환**: `getUserMedia` 기반으로 후면(식단)/전면(운동 인증) 카메라를 토글하며, 촬영 결과와 동일한 1:1 정사각형 비율로 미리보기를 보여줘 보이는 그대로 찍히는(WYSIWYG) 프레이밍을 제공합니다.
- **타임스탬프·태그 합성(Canvas Burn-in)**: 촬영 시점의 날짜·시간·요일과 선택한 카테고리 태그(식단: 아침/점심/저녁/간식, 운동: 오운완)를 Canvas API로 사진에 영구적으로 합성합니다.
- **저장 및 공유**: 합성된 이미지를 기기에 다운로드하거나, Web Share API로 SNS·메신저에 바로 공유할 수 있습니다.
- **PWA (오프라인·설치)**: Service Worker가 정적 리소스를 사전 캐싱해 오프라인에서도 앱이 그대로 동작하며, 커스텀 설치 배너로 홈 화면에 추가해 네이티브 앱처럼 사용할 수 있습니다.

## 기술 스택

- React 19 + TypeScript + Vite
- Tailwind CSS 4
- vite-plugin-pwa (Workbox 기반 Service Worker / Web App Manifest)

## 시작하기

```bash
npm install

# 개발 서버 실행 (HTTPS, 자체 서명 인증서 자동 적용)
npm run dev

# 같은 네트워크의 휴대폰에서 접속해 카메라 기능까지 테스트하려면
npm run dev -- --host

# 프로덕션 빌드
npm run build

# 빌드 결과 로컬 미리보기
npm run preview
```

> **카메라(`getUserMedia`)는 보안 컨텍스트(HTTPS 또는 localhost)에서만 동작합니다.** `@vitejs/plugin-basic-ssl`이 dev/preview 서버에 자체 서명 인증서를 자동 적용하므로, 휴대폰으로 `https://<내부 IP>:5173`에 접속할 때 브라우저의 인증서 경고를 한 번 수락해주면 됩니다.

## 프로젝트 구조

- `src/components/camera` — 카메라 뷰파인더, 권한 에러, 전/후면 전환 UI
- `src/components/overlay` — 타임스탬프·태그 선택 오버레이
- `src/components/capture` — 촬영 버튼, 합성 결과 미리보기 모달, 저장/공유 액션
- `src/components/pwa` — 설치 배너, 오프라인 준비 토스트
- `src/hooks` — 카메라 스트림(`useCamera`), 캡처/합성(`useCapture`), 시계(`useClock`), PWA 상태(`usePwaStatus`, `useInstallPrompt`), 공유(`useShare`)
- `src/lib/composeSnapshot.ts` — 비디오 프레임을 정사각형으로 크롭하고 타임스탬프를 burn-in하는 Canvas 합성 로직
- `PLANNING.md` — 기획 문서
