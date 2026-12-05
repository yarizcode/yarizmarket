<script setup>
/**
 * SocialMarquee — 2 baris chip sosmed bergerak berlawanan arah.
 * Duplicate list supaya loop seamless. Pause on hover.
 */
defineProps({
  socials: { type: Array, required: true }, // [{ name, icon, url }]
})
</script>

<template>
  <div class="flex flex-col gap-3">
    <div class="marquee-row">
      <div class="marquee-track marquee-left">
        <a
          v-for="(s, i) in [...socials, ...socials, ...socials]"
          :key="'a' + i"
          :href="s.url || s.href || '#'"
          target="_blank"
          rel="noopener"
          class="social-box"
        >
          <span class="icon" v-html="s.icon" />
          <span class="label">{{ s.name }}</span>
        </a>
      </div>
    </div>
    <div class="marquee-row">
      <div class="marquee-track marquee-right">
        <a
          v-for="(s, i) in [...socials, ...socials, ...socials].reverse()"
          :key="'b' + i"
          :href="s.url || s.href || '#'"
          target="_blank"
          rel="noopener"
          class="social-box"
        >
          <span class="icon" v-html="s.icon" />
          <span class="label">{{ s.name }}</span>
        </a>
      </div>
    </div>
  </div>
</template>

<style scoped>
.marquee-row {
  overflow: hidden;
  width: 100%;
  mask-image: linear-gradient(to right, transparent, #000 6%, #000 94%, transparent);
  -webkit-mask-image: linear-gradient(to right, transparent, #000 6%, #000 94%, transparent);
}

.marquee-track {
  display: flex;
  gap: 10px;
  width: max-content;
  will-change: transform;
}

.marquee-row:hover .marquee-track {
  animation-play-state: paused;
}

.marquee-left {
  animation: marquee-ltr 32s linear infinite;
}

.marquee-right {
  animation: marquee-rtl 32s linear infinite;
}

.social-box {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 16px;
  border-radius: 9999px;
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--text);
  white-space: nowrap;
  flex-shrink: 0;
  text-decoration: none;
  transition: transform 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease;
}

.social-box:hover {
  transform: translateY(-2px);
  border-color: var(--color-violet-medium);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.12);
}

.icon {
  display: inline-flex;
  width: 18px;
  height: 18px;
  flex-shrink: 0;
}
.icon :deep(svg) {
  width: 18px;
  height: 18px;
}
.label {
  font-size: 0.875rem;
  font-weight: 500;
}

@keyframes marquee-ltr {
  from { transform: translateX(0); }
  to { transform: translateX(-33.333%); }
}

@keyframes marquee-rtl {
  from { transform: translateX(-33.333%); }
  to { transform: translateX(0); }
}

@media (prefers-reduced-motion: reduce) {
  .marquee-left,
  .marquee-right {
    animation: none;
  }
}
</style>
