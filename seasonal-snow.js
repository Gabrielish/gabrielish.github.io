(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  Object.assign(canvas.style, {
    position: 'absolute',
    top: '0',
    left: '0',
    width: '100%',
    pointerEvents: 'none',
    zIndex: '9999'
  });
  document.body.append(canvas);

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let width = 0;
  let height = 0;
  let flakes = [];
  let frame = 0;

  const resize = () => {
    width = innerWidth;
    height = Math.max(innerHeight, document.documentElement.scrollHeight, document.body.scrollHeight);
    canvas.width = width;
    canvas.height = height;
    canvas.style.height = `${height}px`;

    const density = Math.max(1, height / Math.max(innerHeight, 1));
    const count = Math.min(800, Math.round((width / 28) * density));
    flakes = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: 0.8 + Math.random() * 1.4,
      speed: 0.7 + Math.random() * 1.1,
      opacity: 0.2 + Math.random() * 0.4,
      drift: (Math.random() - 0.5) * 0.28
    }));
  };

  const tick = () => {
    const top = scrollY;
    ctx.clearRect(0, top, width, innerHeight);

    for (const flake of flakes) {
      if (flake.y >= top - 4 && flake.y <= top + innerHeight + 4) {
        ctx.beginPath();
        ctx.fillStyle = `rgba(255,255,255,${flake.opacity})`;
        ctx.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      flake.y += flake.speed;
      flake.x += flake.drift;
      if (flake.y > height + 4) {
        flake.y = -4;
        flake.x = Math.random() * width;
      }
      if (flake.x < -4) flake.x = width + 4;
      if (flake.x > width + 4) flake.x = -4;
    }

    frame = requestAnimationFrame(tick);
  };

  const pause = () => {
    cancelAnimationFrame(frame);
    frame = 0;
  };
  const resume = () => {
    if (!frame) tick();
  };

  resize();
  resume();
  addEventListener('resize', resize, { passive: true });
  new ResizeObserver(resize).observe(document.body);
  document.addEventListener('visibilitychange', () => document.hidden ? pause() : resume());
})();
