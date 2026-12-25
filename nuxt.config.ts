export default defineNuxtConfig({
  compatibilityDate: '2026-12-01',
  css: ['~/assets/main.css'],
  app: {
    head: {
      htmlAttrs: { lang: 'zh-Hant-TW' },
      meta: [{ name: 'theme-color', content: '#c6c6c6' }],
      link: [
        { rel: 'icon', type: 'image/png', href: '/favicon.png' },
        { rel: 'canonical', href: 'https://illustra9527.github.io/' },
        { rel: 'preload', as: 'font', type: 'font/woff2', href: '/fonts/cubic.woff2', crossorigin: '' },
      ],
    },
  },
  // github-pages 會多產生 .nojekyll 和 404.html
  nitro: { preset: 'github-pages' },
})
