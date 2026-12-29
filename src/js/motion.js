/**
 * Motion that shows how things work: numbers count up, packets travel through
 * the architecture diagrams, "after" bars shrink from their "before" size, and
 * projects take turns on a pinned stage as the page scrolls.
 *
 * Pages are complete without this file. Nothing runs when the visitor asks for
 * reduced motion, and every sequence ends within five seconds.
 */

const EASE = 'cubic-bezier(0.2, 0.7, 0.2, 1)';
const SVG_NS = 'http://www.w3.org/2000/svg';
const PACKET_SPEED = 0.2; // diagram units per millisecond
const PACKET_WINDOW = 2200; // how long a diagram keeps sending packets, in ms

/** Calls onEnter each time the element scrolls into view, or once. */
function whenVisible(element, onEnter, { threshold = 0.5, once = false } = {}) {
  const observer = new IntersectionObserver(
    (entries) => {
      if (!entries.at(-1).isIntersecting) return;
      if (once) observer.disconnect();
      onEnter();
    },
    { threshold },
  );
  observer.observe(element);
}

/**
 * Runs onShow whenever the element comes on screen. Inside a scroll story that
 * is when its scene takes the stage (see initStory).
 */
function whenShown(element, onShow, { once = false, ...options } = {}) {
  const scene = element.closest('.story > article');
  if (scene) scene.addEventListener('scene:enter', onShow, { once });
  else whenVisible(element, onShow, { once, ...options });
}

/** Returns a function that counts the element's own number up from zero. */
function prepareCount(element) {
  const finalText = element.textContent;
  const target = Number(finalText.replace(/\D/g, ''));
  const format = (value) => finalText.replace(/[\d,]+/, Math.round(value).toLocaleString('en-US'));

  // Screen readers keep the real value. Text inside a diagram is already
  // covered by the diagram's description.
  let display = element;
  if (element instanceof HTMLElement) {
    const spoken = document.createElement('span');
    spoken.className = 'sr-only';
    spoken.textContent = finalText;
    display = document.createElement('span');
    display.setAttribute('aria-hidden', 'true');
    element.replaceChildren(spoken, display);
  }
  display.textContent = format(0);

  const finish = () => {
    element.textContent = finalText;
  };
  window.addEventListener('beforeprint', finish);

  return (duration) => {
    const start = performance.now();
    const step = (now) => {
      const progress = Math.min(Math.max((now - start) / duration, 0), 1);
      if (progress === 1) finish();
      else {
        display.textContent = format(target * (1 - (1 - progress) ** 3));
        requestAnimationFrame(step);
      }
    };
    requestAnimationFrame(step);
  };
}

/** Turns "M66 34H174V118" into keyframes that move at a constant speed. */
function parseRoute(route) {
  const points = [];
  for (const [, command, first, second] of route.matchAll(/([MHV])([\d.]+)(?: ([\d.]+))?/g)) {
    const [x, y] = points.at(-1) ?? [];
    if (command === 'M') points.push([Number(first), Number(second)]);
    else points.push(command === 'H' ? [Number(first), y] : [x, Number(first)]);
  }
  let length = 0;
  const travelled = points.map(([x, y], i) => {
    if (i) length += Math.abs(x - points[i - 1][0]) + Math.abs(y - points[i - 1][1]);
    return length;
  });
  return {
    length,
    keyframes: points.map(([x, y], i) => ({
      transform: `translate(${x}px, ${y}px)`,
      offset: travelled[i] / length,
    })),
  };
}

/**
 * data-flow lists routes separated by ";". Packets are drawn behind the boxes,
 * so they appear to pass through each service. A route that starts with "!" is
 * a refused request: its packets stop at the end and fade.
 */
function initDiagram(svg) {
  const routes = svg.dataset.flow.split(';').map((route) => ({
    refused: route.startsWith('!'),
    ...parseRoute(route),
  }));
  const layer = document.createElementNS(SVG_NS, 'g');
  svg.insertBefore(layer, svg.querySelector('.dg-node'));

  const number = svg.querySelector('[data-count]');
  let count = number && prepareCount(number);
  const gap = number ? 200 : 550; // the repository move sends a dense stream
  let running = 0;

  const play = () => {
    if (running) return;
    count?.(PACKET_WINDOW + 1000);
    count = null;
    routes.forEach(({ length, keyframes, refused }, index) => {
      for (let delay = (index * gap) / routes.length; delay < PACKET_WINDOW; delay += gap) {
        const packet = document.createElementNS(SVG_NS, 'rect');
        packet.setAttribute('class', refused ? 'dg-packet dg-packet--no' : 'dg-packet');
        for (const [name, value] of Object.entries({ x: -4, y: -4, width: 8, height: 8, rx: 1.5 })) {
          packet.setAttribute(name, value);
        }
        layer.append(packet);
        running += 1;
        const travel = packet.animate(keyframes, {
          duration: length / PACKET_SPEED,
          delay,
          fill: 'both',
        });
        const done = () => {
          packet.remove();
          running -= 1;
        };
        travel.onfinish = () => {
          if (!refused) return done();
          packet.animate({ opacity: [1, 0] }, { duration: 300, fill: 'forwards' }).onfinish = done;
        };
      }
    });
  };

  whenShown(svg, play);
  (svg.closest('.project-item, .case') ?? svg).addEventListener('pointerenter', play);
}

/** Grows both bars to the "before" length, then cuts the "after" bar down. */
function initBars(bars) {
  const animations = [...bars.children].flatMap((group) => {
    const [before, after] = group.querySelectorAll('.bar__fill');
    const full = before.style.width;
    const grow = [{ width: '0%', easing: EASE }, { width: full, offset: 0.35 }];
    const options = { duration: 2000, fill: 'backwards' };
    return [
      before.animate([...grow, { width: full }], options),
      after.animate(
        [...grow, { width: full, offset: 0.5, easing: EASE }, { width: after.style.width }],
        options,
      ),
    ];
  });
  animations.forEach((animation) => animation.pause());
  whenShown(bars, () => animations.forEach((animation) => animation.play()), { once: true });
  window.addEventListener('beforeprint', () => animations.forEach((animation) => animation.finish()));
}

/**
 * A story pins one picture on screen while the text scrolls past, and changes
 * the picture with the text. The layout is in _motion.scss; the text always
 * stays in the page, so links, search and screen readers work as usual.
 */
function initStory(story) {
  const scenes = [...story.children];
  const texts = scenes.map((scene) => scene.querySelector('.story__text'));
  const visuals = scenes.map((scene) => scene.querySelector('.story__visual'));
  const onScreen = scenes.map(() => false);

  const rail = document.createElement('div');
  rail.className = 'story__rail';
  rail.setAttribute('aria-hidden', 'true');
  rail.append(...scenes.map(() => document.createElement('span')));
  story.append(rail);
  story.classList.add('is-live');

  const update = () => {
    const { position: layout, top } = getComputedStyle(visuals[0]);
    const pinned = layout === 'sticky';
    // On phones the picture sits above the text, so only the space below counts.
    const stacked = pinned && texts[0].offsetLeft === visuals[0].offsetLeft;
    const covered = stacked ? parseFloat(top) + visuals[0].offsetHeight : 0;
    const middle = (covered + window.innerHeight) / 2;
    const passed = texts.filter((text) => text.getBoundingClientRect().top <= middle).length;
    const current = Math.max(passed - 1, 0);

    scenes.forEach((scene, index) => {
      for (const element of [scene, rail.children[index]]) {
        element.classList.toggle('is-active', index === current);
        element.classList.toggle('is-past', index < current);
      }
      const box = visuals[index].getBoundingClientRect();
      const position = (box.top + box.height / 2) / window.innerHeight;
      const showing = (!pinned || index === current) && position > 0.12 && position < 0.88;
      if (showing && !onScreen[index]) scene.dispatchEvent(new Event('scene:enter'));
      onScreen[index] = showing;
    });
  };

  let queued = false;
  const queue = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      update();
    });
  };
  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', queue);
  update();
}

export function initMotion() {
  if (!window.matchMedia('(prefers-reduced-motion: no-preference)').matches) return;

  document.querySelectorAll('.results [data-count]').forEach((element) => {
    const count = prepareCount(element);
    whenVisible(element, () => count(1400), { once: true });
  });
  document.querySelectorAll('.diagram[data-flow]').forEach(initDiagram);
  document.querySelectorAll('.bars').forEach(initBars);
  document.querySelectorAll('.story').forEach(initStory);
  document.querySelectorAll('.timeline').forEach((timeline) => {
    timeline.classList.add('is-waiting');
    whenVisible(timeline, () => timeline.classList.replace('is-waiting', 'is-drawing'), {
      threshold: 0.3,
      once: true,
    });
  });
}
