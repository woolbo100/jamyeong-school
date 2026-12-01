const seconds = [
  [2.50, 2.79], [2.78, 3.07], [3.06, 3.48], [3.45, 3.66], [3.63, 3.84], [3.79, 4.00],
  [4.00, 4.18], [4.15, 4.41], [4.38, 4.53], [4.50, 4.64], [4.62, 4.90], [4.86, 5.24],
  [5.21, 5.38], [5.35, 5.50],
];

function segment(time: number, start: number, end: number) {
  return Math.min(1, Math.max(0, (time - start) / (end - start)));
}

function soften(t: number) {
  return t * t * (3 - 2 * t);
}

function setBrush(path: SVGPathElement, amount: number, edge?: SVGPathElement | null, softness = .035) {
  path.setAttribute('stroke-dashoffset', (1 - amount).toFixed(4));
  if (edge) {
    const lead = amount ? Math.min(1, amount + softness) : 0;
    edge.setAttribute('stroke-dashoffset', (1 - lead).toFixed(4));
  }
}

function loadImage(source: string) {
  const image = new Image();
  image.src = source;
  return image.decode();
}

export function bootQuietCreation(
  stage: HTMLDivElement,
  artwork: string[],
  onInteractive: (enabled: boolean) => void,
) {
  const media = matchMedia('(prefers-reduced-motion: reduce)');
  if (!window.IntersectionObserver || !window.SVGMaskElement || !CSS.supports('mask-image', 'linear-gradient(#000, transparent)')) {
    return null;
  }

  const gold = stage.querySelector<SVGPathElement>('[data-brush="gold"]');
  const goldEdge = stage.querySelector<SVGPathElement>('[data-brush-edge="gold"]');
  const brushReturn = stage.querySelector<SVGPathElement>('[data-brush-return]');
  const strokes = Array.from(stage.querySelectorAll<SVGGElement>('[data-stroke]')).map((group, index) => ({
    group,
    path: stage.querySelector<SVGPathElement>(`[data-brush="${index}"]`)!,
    edge: stage.querySelector<SVGPathElement>(`[data-brush-edge="${index}"]`),
    mask: group.getAttribute('mask')!,
    progress: -1,
  }));
  if (!gold || !brushReturn || strokes.length !== seconds.length || strokes.some((stroke) => !stroke.path)) {
    return null;
  }

  let ready = false;
  let disposed = false;
  let seen = false;
  let visible = false;
  let finished = media.matches;
  let frame: number | undefined;
  let previous: number | undefined;
  let elapsed = 0;
  let loadDeadline: number | undefined;
  const compact = matchMedia('(max-width: 720px), (pointer: coarse)');

  function paint(time: number) {
    stage.dataset.gold = time >= 2.5 ? 'complete' : 'drawing';
    stage.dataset.ink = time >= 5.5 ? 'complete' : 'drawing';
    if (time <= 2.5) {
      const flow = segment(time, 1, 2.5);
      setBrush(gold!, flow * .77 + soften(flow) * .23, goldEdge, .009);
    }
    if (time <= 5.5) {
      for (let i = 0; i < strokes.length; i++) {
        const stroke = strokes[i];
        const amount = segment(time, seconds[i][0], seconds[i][1]);
        if (amount === stroke.progress) continue;
        stroke.progress = amount;
        stroke.group.setAttribute('opacity', amount > 0 ? '1' : '0');
        if (amount >= 1) {
          stroke.group.removeAttribute('mask');
        } else {
          stroke.group.setAttribute('mask', stroke.mask);
          setBrush(stroke.path, 1 - (1 - amount) ** 1.32, stroke.edge);
          if (i === 11) setBrush(brushReturn!, soften(segment(amount, .64, .97)));
        }
      }
    }

    const dawn = soften(segment(time, 0, 1));
    const wash = soften(segment(time, 5.5, 7));
    const message = soften(segment(time, 7, 8));
    const mist = soften(segment(time, 5.85, 7.45));
    stage.style.setProperty('--dawn', dawn.toFixed(4));
    stage.style.setProperty('--wash', `${(-22 + wash * 176).toFixed(2)}%`);
    stage.style.setProperty('--mist', mist.toFixed(4));
    stage.style.setProperty('--message', message.toFixed(4));
    stage.style.setProperty('--message-lift', `${((1 - message) * 9).toFixed(2)}px`);
  }

  function stopFrame() {
    if (frame !== undefined) cancelAnimationFrame(frame);
    frame = undefined;
    previous = undefined;
  }

  function finish() {
    finished = true;
    stopFrame();
    stage.dataset.quietState = 'complete';
    stage.dataset.ambient = String(ready && visible && !document.hidden && !media.matches);
  }

  function failure() {
    if (disposed) return;
    ready = false;
    onInteractive(false);
    finish();
  }

  function tick(now: number) {
    frame = undefined;
    try {
      if (compact.matches && previous !== undefined && now - previous < 32) {
        frame = requestAnimationFrame(tick);
        return;
      }
      if (previous !== undefined) elapsed += Math.min(now - previous, 120) / 1000;
      previous = now;
      if (elapsed >= 8) {
        finish();
        return;
      }
      paint(elapsed);
      frame = requestAnimationFrame(tick);
    } catch {
      failure();
    }
  }

  function sync() {
    const active = ready && visible && !document.hidden && !media.matches;
    stage.dataset.ambient = String(finished && active);
    if (active && !finished) {
      if (!seen) {
        seen = true;
        stage.dataset.quietState = 'playing';
      }
      if (frame === undefined) frame = requestAnimationFrame(tick);
    } else {
      stopFrame();
    }
  }

  function replay() {
    if (!ready || media.matches) return;
    finished = false;
    stopFrame();
    elapsed = 0;
    paint(0);
    stage.dataset.quietState = 'playing';
    sync();
  }

  function useMotionPreference() {
    if (media.matches) finish();
    onInteractive(ready && !media.matches);
    sync();
  }

  const desktopPointer = matchMedia('(min-width: 721px) and (hover: hover) and (pointer: fine)');
  function resetPointer() {
    stage.style.setProperty('--pointer-x', '0px');
    stage.style.setProperty('--pointer-y', '0px');
  }

  function point(event: PointerEvent) {
    if (!finished || !ready || !visible || media.matches || !desktopPointer.matches || event.pointerType !== 'mouse') return;
    const box = stage.getBoundingClientRect();
    stage.style.setProperty('--pointer-x', `${((event.clientX - box.left) / box.width - .5) * 18}px`);
    stage.style.setProperty('--pointer-y', `${((event.clientY - box.top) / box.height - .5) * 9}px`);
  }

  const intersection = new IntersectionObserver(([entry]) => {
    visible = entry.intersectionRatio >= .15;
    if (!visible) resetPointer();
    sync();
  }, { threshold: [0, .15] });
  intersection.observe(stage);
  document.addEventListener('visibilitychange', sync);
  media.addEventListener('change', useMotionPreference);
  stage.addEventListener('pointermove', point, { passive: true });
  stage.addEventListener('pointerleave', resetPointer);

  if (!media.matches) stage.dataset.quietState = 'waiting';
  loadDeadline = window.setTimeout(failure, 7000);
  void Promise.all(artwork.map(loadImage)).then(() => {
    if (disposed || !loadDeadline) return;
    clearTimeout(loadDeadline);
    loadDeadline = undefined;
    ready = true;
    if (finished || media.matches) finish();
    else paint(0);
    onInteractive(!media.matches);
    sync();
  }).catch(() => {
    clearTimeout(loadDeadline);
    loadDeadline = undefined;
    failure();
  });

  return {
    replay,
    finish,
    dispose() {
      disposed = true;
      stopFrame();
      clearTimeout(loadDeadline);
      intersection.disconnect();
      document.removeEventListener('visibilitychange', sync);
      media.removeEventListener('change', useMotionPreference);
      stage.removeEventListener('pointermove', point);
      stage.removeEventListener('pointerleave', resetPointer);
    },
  };
}
