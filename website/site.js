// Small page behaviours. Everything here is progressive: without JS the video
// still has its poster and controls.

{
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

  // The language menu is a <details>: Escape and a click or tap outside close it,
  // like any other menu.
  const langMenu = document.querySelector('details.lang')
  if (langMenu) {
    const summary = langMenu.querySelector('summary')
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && langMenu.open) {
        langMenu.open = false
        summary?.focus()
      }
    })
    document.addEventListener('click', (event) => {
      if (langMenu.open && event.target instanceof Node && !langMenu.contains(event.target))
        langMenu.open = false
    })
  }
}
