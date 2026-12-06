// Small page behaviours. Everything here is progressive: without JS the video
// still has its poster and controls.

{
  // The how-to-play video only loads and plays once it is on screen, and never
  // plays by itself for people who asked for less motion.
  const video = document.querySelector('[data-video]')
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
  if (video && 'IntersectionObserver' in window) {
    // Only two plays are ours: the first one, and resuming a pause we made when
    // the video left the screen. Any other paused video was paused by the
    // visitor (or never started) and stays paused.
    let started = false
    let pausedOffscreen = false

    new IntersectionObserver((entries) => {
      for (const entry of entries) {
        // threshold only decides when we are called; isIntersecting is true for
        // a single visible pixel, so check how much of the video is on screen.
        if (entry.isIntersecting && entry.intersectionRatio >= 0.5) {
          if (video.preload !== 'auto')
            video.preload = 'auto'
          const ours = !started || pausedOffscreen
          started = true
          pausedOffscreen = false
          if (ours && video.paused && !reduceMotion.matches)
            video.play().catch(() => {})
        }
        else if (!video.paused) {
          pausedOffscreen = true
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
