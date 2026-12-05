// Small page behaviours. Everything here is progressive: without JS the video
// still has its poster and controls.

// The how-to-play video only loads and plays once it is on screen, and never
// plays by itself for people who asked for less motion.
const video = document.querySelector('[data-video]')
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
if (video && 'IntersectionObserver' in window) {
  let pausedByUser = false
  let pausing = false
  video.addEventListener('pause', () => {
    if (!pausing)
      pausedByUser = true
    pausing = false
  })
  video.addEventListener('play', () => {
    pausedByUser = false
  })

  new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        if (video.preload !== 'auto')
          video.preload = 'auto'
        if (!reduceMotion.matches && !pausedByUser && video.paused)
          video.play().catch(() => {})
      }
      else if (!video.paused) {
        pausing = true
        video.pause()
      }
    }
  }, { threshold: 0.5 }).observe(video)
}
