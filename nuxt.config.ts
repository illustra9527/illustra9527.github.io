export default defineNuxtConfig({
  compatibilityDate: '2026-12-01',
  css: ['~/assets/main.css'],
  app: {
    head: {
      htmlAttrs: { lang: 'zh-Hant-TW' },
      meta: [
        { name: 'theme-color', content: '#c6c6c6' },
        { name: 'google-site-verification', content: 'BWbXmdO2MtLdyuCx_S22TNLIybkY--ne6cAEkiMTp-4' },
      ],
      link: [
        { rel: 'icon', type: 'image/png', href: '/favicon.png' },
        { rel: 'canonical', href: 'https://illustra9527.github.io/' },
      ],
    },
  },
  // github-pages 會多產生 .nojekyll 和 404.html
  nitro: { preset: 'github-pages' },
})
