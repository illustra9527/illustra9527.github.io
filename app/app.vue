<script setup lang="ts">
import font from '~/assets/fonts/cubic.woff2'

useHead({ link: [{ rel: 'preload', as: 'font', type: 'font/woff2', href: font, crossorigin: '' }] })
</script>

<template>
  <NuxtPage />
</template>
