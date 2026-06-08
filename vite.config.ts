import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import basicSsl from '@vitejs/plugin-basic-ssl'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    // getUserMedia(카메라)는 보안 컨텍스트(HTTPS 또는 localhost)에서만 동작한다.
    // --host로 같은 네트워크의 휴대폰에서 IP로 접속해 테스트하려면 자체 서명 인증서로 HTTPS가 필요하다.
    basicSsl(),
    VitePWA({
      // 새 배포가 감지되면 사용자 동작 없이 다음 진입 시 최신 SW로 자동 교체한다.
      registerType: 'autoUpdate',
      // 매니페스트에 직접 명시하지 않는 정적 자산도 사전 캐싱 대상에 포함시킨다.
      includeAssets: ['favicon.svg', 'icons/apple-touch-icon.png'],
      manifest: {
        name: 'MyTimeSnap',
        short_name: 'TimeSnap',
        description: '촬영한 사진에 날짜·시간·태그를 함께 기록하는 식단/운동 타임스탬프 카메라',
        lang: 'ko',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        theme_color: '#ffffff',
        background_color: '#ffffff',
        icons: [
          {
            src: '/icons/pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: '/icons/pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: '/icons/maskable-icon-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        // 빌드 산출물의 정적 리소스를 모두 사전 캐싱(precache)해 오프라인에서도 앱 셸이 뜨도록 한다.
        globPatterns: ['**/*.{js,css,html,svg,png,ico,woff2}'],
        // 오프라인 상태에서 임의의 경로로 진입해도 캐시된 SPA 셸(index.html)을 반환한다.
        navigateFallback: '/index.html',
        runtimeCaching: [
          {
            // 사전 캐싱 대상에 없는 이미지(예: 카메라 캡처 미리보기 등)는 최초 로드 후 캐시에서 우선 제공한다.
            urlPattern: ({ request }) => request.destination === 'image',
            handler: 'CacheFirst',
            options: {
              cacheName: 'mytimesnap-image-cache',
              expiration: {
                maxEntries: 60,
                maxAgeSeconds: 60 * 60 * 24 * 30, // 30일
              },
            },
          },
        ],
      },
    }),
  ],
})
