<script setup lang="ts">
useSeoMeta({ title: '找不到這個網頁', robots: 'noindex' })
</script>

<template>
  <main class="desk">
    <WallPaper />
    <section class="lost win is-about top bevel">
      <header><PixelIcon name="cat" /><h1>找不到這個網頁</h1></header>
      <div class="win-body about">
        <PixelIcon name="cat" />
        <div>
          <p>網址可能打錯了，或是網頁已經搬走。</p>
          <p class="acts"><a class="btn" href="/">回到桌面</a></p>
        </div>
      </div>
    </section>
  </main>
</template>

<style>
.desk .lost { left: 50%; top: 30%; translate: -50% }
.desk .lost h1 { position: static; font-size: 18px; line-height: 1.4; text-shadow: none }
</style>
