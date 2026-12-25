const loops = document.querySelectorAll('video[data-loop]');
if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const loopObserver = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const video = entry.target;
      if (entry.isIntersecting && entry.intersectionRatio >= .4) {
        if (!video.dataset.userPaused) video.play().catch(() => {});
      } else {
        video.dataset.autoPausing = 'true';
        if (!video.paused) video.pause();
        else delete video.dataset.autoPausing;
      }
    }
  }, { threshold: [.4] });
  loops.forEach(video => {
    video.addEventListener('pause', () => {
      if (video.dataset.autoPausing) delete video.dataset.autoPausing;
      else video.dataset.userPaused = 'true';
    });
    video.addEventListener('play', () => { delete video.dataset.userPaused; });
    loopObserver.observe(video);
  });
}
