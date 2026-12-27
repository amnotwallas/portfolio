// The page is written in English; these replace it when Spanish is chosen.
const spanish = {
  pageTitle: 'yThread — para cuando lo difícil es empezar',
  language: 'Idioma',
  title: 'Para cuando lo difícil es empezar.',
  lead: 'yThread te da un paso a la vez, guarda lo que se te cruza por la mente y te espera donde te quedaste. Diseñada pensando en el TDAH.',
  source: 'Ver en GitHub',
  status: 'Un prototipo de código abierto para Android y iOS. Todavía no guarda tus tareas ni se puede descargar.',
  demo: 'Una tarea que puedes probar',
  write: 'Anotar algo',
  keep: 'Guardar',
  dayTitle: 'Hay días que empiezan así.',
  m1: 'No sabes por dónde empezar',
  m1Text: 'Hoy te muestra un solo paso, en letra grande. El resto del día espera más abajo.',
  m1Alt: 'La pantalla Hoy: Buscar el pasaporte viejo en la carpeta azul, con el caracol debajo.',
  m2: 'El paso se siente enorme',
  m2Text: '“Me trabé” te propone algo más pequeño, como levantarte y caminar al estante.',
  m2Alt: 'Tres pasos más pequeños y un botón para cambiar a una tarea más fácil.',
  m3: 'Se te cruza otra cosa',
  m3Text: 'Anótala con el + y queda guardada. Tu paso sigue donde estaba.',
  m3Alt: 'Comprar leche, escrito en un cabo suelto del hilo mientras el paso del pasaporte espera arriba.',
  m4: 'Te distrajiste',
  m4Text: 'El caracol está dormido justo donde paraste. Retomar lo despierta.',
  m4Alt: 'El mismo paso, en pausa, con el caracol dormido en su concha.',
  m5: 'Todo es demasiado',
  m5Text: 'Del enredo sale un solo hilo: una tarea fácil, y nada más en la pantalla.',
  m5Alt: 'Un enredo de hilo con una hebra suelta y una sola tarea: Regar las plantas del balcón.',
  snailTitle: '¿Por qué un caracol?',
  snailText: 'Porque se toma su tiempo y siempre lleva su lugar consigo. Avanza cuando terminas un paso, y nunca retrocede por llegar tarde.',
  withoutTitle: 'Lo que no vas a encontrar',
  w1: 'Rachas o puntos',
  w1Text: 'Un mal día no deja marca.',
  w2: 'Relojes que vencer',
  w2Text: 'Nada empieza por sí solo.',
  w3: 'Cuentas o anuncios',
  w3Text: 'Lo que escribes se queda en tu teléfono. La app no usa internet.',
  stateTitle: 'Cómo va hoy',
  works: 'Ya puedes probar',
  a1: 'Hoy, Agenda y Avisos',
  a2: 'Tareas con nota, pasos, día y hora',
  a3: 'Pasos más pequeños para cuando te trabas',
  a4: 'Español e inglés, claro y oscuro',
  coming: 'Todavía falta',
  b1: 'Guardar tus tareas en el teléfono',
  b2: 'Avisos que te lleguen',
  b3: 'Widgets en la pantalla de inicio',
  b4: 'Tareas que se repiten',
  by: 'hecha por',
  design: 'Notas de diseño',
  license: 'Licencia MIT',
  resume: 'Retomar',
  done: 'Paso listo',
  again: 'Otra vez',
  task: 'Ordenar el escritorio',
  of: 'de',
  s1: 'Llevar las tazas a la cocina',
  s2: 'Tirar los papeles sueltos',
  s3: 'Pasar un trapo',
  finished: 'Eso era todo',
};
const english = {
  pageTitle: document.title, resume: 'Resume', done: 'Step done', again: 'Again',
  task: 'Clear the desk', of: 'of', s1: 'Take the cups to the kitchen', s2: 'Throw away the loose papers', s3: 'Wipe it down', finished: 'That was all',
};
const $ = (id) => document.getElementById(id);
const still = matchMedia('(prefers-reduced-motion: reduce)');

// --- Language, shared with the portfolio -----------------------------------
const languageKey = 'portfolio-language';
const texts = [...document.querySelectorAll('[data-t]')].map((element) => [element, element.dataset.t, (value) => (element.textContent = value), element.textContent]);
const labels = [...document.querySelectorAll('[data-label]')].map((element) => [element, element.dataset.label, (value) => element.setAttribute('aria-label', value), element.getAttribute('aria-label')]);
const images = [...document.querySelectorAll('[data-alt]')].map((element) => [element, element.dataset.alt, (value) => (element.alt = value), element.alt]);
let language = 'en';
const say = (key) => (language === 'es' ? spanish : english)[key];

function setLanguage(next) {
  language = next;
  document.documentElement.lang = next;
  document.title = say('pageTitle');
  for (const [, key, write, original] of [...texts, ...labels, ...images]) write(next === 'es' ? spanish[key] : original);
  for (const image of document.querySelectorAll('[data-shot]')) image.src = `/ythread/${image.dataset.shot}-${next}.webp`;
  for (const button of document.querySelectorAll('.languages button')) button.setAttribute('aria-pressed', String(button.lang === next));
  $('idea').placeholder = $('idea').getAttribute('aria-label');
  write();
}
for (const button of document.querySelectorAll('.languages button')) {
  button.addEventListener('click', () => {
    setLanguage(button.lang);
    try { localStorage.setItem(languageKey, button.lang); } catch { /* The choice just lasts for this visit. */ }
  });
}

// --- The snail, with the same outline and timing as in the app ----------------
const mix = (a, b, t) => a + (b - a) * t;
const span = (t, from, to) => Math.max(0, Math.min(1, (t - from) / (to - from)));
const ease = (t, from, to) => { const x = span(t, from, to); return x * x * (3 - 2 * x); };
const svg = (tag, attributes = {}, parent) => {
  const element = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, value);
  parent?.append(element);
  return element;
};
const shellPath = 'M160.7 222.98C177.99 221.82 194.55 215.34 207.66 204.97C220.78 194.6 230.4 180.4 235.15 165C239.9 149.61 239.77 133.09 235.14 118.3C230.51 103.5 221.41 90.49 209.68 81.3C197.95 72.12 183.66 66.79 169.4 65.92C155.13 65.05 140.96 68.62 129.24 75.69C117.52 82.75 108.31 93.27 102.93 105.19C97.55 117.11 96.02 130.38 98.27 142.65C100.52 154.92 106.51 166.14 114.91 174.52C123.32 182.91 134.08 188.42 145.17 190.42C156.26 192.41 167.62 190.89 177.31 186.44C187.01 182 195 174.68 200.11 166.01C205.22 157.34 207.45 147.38 206.71 137.94C205.98 128.5 202.32 119.64 196.68 112.8C191.04 105.95 183.46 101.15 175.48 98.96C167.49 96.78 159.14 97.21 151.92 99.85C144.7 102.49 138.63 107.32 134.63 113.2C130.63 119.07 128.7 125.96 128.9 132.5C129.1 139.04 131.42 145.19 135.13 149.9A10.5 10.5 0 0 0 151.61 136.88C150.69 135.72 149.96 133.97 149.89 131.86C149.83 129.74 150.45 127.28 151.99 125.02C153.53 122.76 155.99 120.72 159.14 119.57C162.28 118.42 166.11 118.17 169.93 119.22C173.76 120.26 177.56 122.62 180.47 126.15C183.38 129.68 185.38 134.39 185.78 139.56C186.18 144.73 184.97 150.35 182.02 155.35C179.08 160.34 174.4 164.68 168.57 167.35C162.74 170.02 155.79 170.99 148.88 169.75C141.97 168.51 135.15 165.04 129.75 159.66C124.35 154.27 120.41 146.97 118.93 138.87C117.44 130.77 118.43 121.89 122.07 113.83C125.71 105.76 131.99 98.55 140.09 93.67C148.19 88.78 158.07 86.26 168.12 86.88C178.16 87.49 188.33 91.25 196.73 97.84C205.13 104.42 211.73 113.8 215.1 124.57C218.47 135.34 218.59 147.45 215.08 158.81C211.57 170.18 204.45 180.74 194.64 188.5C184.83 196.25 172.38 201.15 159.3 202.02A10.5 10.5 0 0 0 160.7 222.98Z';
const asleep = [302, 224.5, 276, 222, 254, 196, 214, 192, 186, 189, 159, 190, 134, 192, 120, 193, 107, 196, 97, 201, 90, 204, 85, 208, 81, 212, 78, 215, 76, 217, 75.5, 219, 75, 221, 75, 222, 76, 223, 77, 224, 79, 224.5, 86, 224.5];
const reaching = [302, 224.5, 276, 222, 256, 199, 222, 193, 190, 188, 154, 196, 126, 190, 102, 184, 84, 171, 69, 161, 59, 154, 47, 150, 34, 152, 12, 155, 0, 169, 3, 186, 5, 199, 10, 207, 19, 213, 31, 221, 50, 224.5, 86, 224.5];
const upright = [302, 224.5, 276, 222, 258, 200, 226, 193, 190, 187, 154, 196, 128, 187, 102, 178, 90, 158, 80, 134, 73, 117, 60, 106, 43, 106, 22, 106, 9, 121, 11, 140, 13, 158, 19, 168, 24, 184, 31, 208, 48, 224.5, 86, 224.5];
const shellX = 160;
const ground = 224.5;
const back = 25;

function makeSnail(parent, scale) {
  const group = svg('g', {}, parent);
  const shell = svg('g', { fill: 'var(--shell)' }, group);
  svg('path', { d: shellPath, transform: 'translate(-160 -212.5)' }, shell);
  const body = svg('path', { fill: 'var(--green)' }, group);
  const horns = [0, 1].map(() => [svg('path', { fill: 'none', stroke: 'var(--green)', 'stroke-linecap': 'round' }, group), svg('circle', { fill: 'var(--green)' }, group)]);
  const show = (p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
  /** `along` takes [how far ahead of the shell, how high over the ground] to a point of the drawing. */
  return ({ out = 1, low = 0, horns: long = 1, roll = 0, stretch = 0 }, along, side = 1, facing = 1) => {
    const place = ([x, y]) => along((shellX - x) * scale, (ground - y) * scale);
    const point = (i) => {
      const at = (j) => {
        const b = reaching[j], c = mix(upright[j], b, low), u = 1 - out;
        return u * u * asleep[j] + 2 * u * out * (2 * b - (asleep[j] + c) / 2) + out * out * c;
      };
      const x = at(i * 2);
      return [x - stretch * (1 - span(x, 86, 150)), Math.min(at(i * 2 + 1), ground)];
    };
    const rest = place([shellX, ground - back]);
    const before = place([shellX + 10, ground - back]), after = place([shellX - 10, ground - back]);
    const angle = Math.atan2(after[1] - before[1], after[0] - before[0]);
    shell.setAttribute('transform', `translate(${show(rest)}) rotate(${(angle * 180) / Math.PI}) scale(${-scale * Math.abs(facing)} ${scale * side * Math.sign(facing)}) rotate(${(roll * 180) / Math.PI})`);
    let d = `M${show(place(point(0)))}`;
    for (let i = 1; i < 22; i += 3) d += `C${show(place(point(i)))} ${show(place(point(i + 1)))} ${show(place(point(i + 2)))}`;
    body.setAttribute('d', `${d}Z`);
    const top = point(12), front = point(15);
    const base = [mix(top[0], front[0], .28) + 4, mix(top[1], front[1], .28) + 13];
    const turn = -.5 * (1 - out * (1 - low)), c = Math.cos(turn), s = Math.sin(turn);
    [[27, -66, 12, -28, 0], [-33, -60, -7, -26, .22]].forEach(([x, y, bx, by, late], i) => {
      const t = ease(long * 1.22 - late, 0, 1);
      const turned = (px, py) => place([base[0] + (px * c - py * s) * t, base[1] + (px * s + py * c) * t]);
      const [line, tip] = horns[i], end = turned(x, y);
      line.setAttribute('d', `M${show(place(base))}Q${show(turned(bx, by))} ${show(end)}`);
      line.setAttribute('stroke-width', t ? mix(9, 12, t) * scale : 0);
      tip.setAttribute('cx', end[0]); tip.setAttribute('cy', end[1]); tip.setAttribute('r', t ? mix(6, 12.5, t) * scale : 0);
    });
  };
}

/** A smooth line through the points. */
function curve(points) {
  let d = `M${points[0]}`;
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[Math.max(i - 1, 0)], b = points[i], c = points[i + 1], e = points[Math.min(i + 2, points.length - 1)];
    d += `C${b[0] + (c[0] - a[0]) / 6} ${b[1] + (c[1] - a[1]) / 6} ${c[0] - (e[0] - b[0]) / 6} ${c[1] - (e[1] - b[1]) / 6} ${c}`;
  }
  return d;
}
/** Places along a path, measured once so that following it is cheap. */
function measure(path) {
  const length = path.getTotalLength(), gap = 3, points = [];
  for (let at = 0; at <= length; at += gap) { const p = path.getPointAtLength(at); points.push([p.x, p.y]); }
  const place = (at) => {
    const i = Math.max(0, Math.min(points.length - 2, Math.floor(at / gap))), t = at / gap - i;
    const a = points[i], b = points[i + 1];
    return [mix(a[0], b[0], t), mix(a[1], b[1], t)];
  };
  return {
    length, points, gap,
    // It turns as a whole: its body is longer than some loops are wide.
    along: (at, side, reach) => {
      const a = place(at - reach), b = place(at + reach), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const c = (b[0] - a[0]) / l, s = (b[1] - a[1]) / l, p = place(at);
      return (ahead, up) => [p[0] + c * ahead + s * up * side, p[1] + s * ahead - c * up * side];
    },
  };
}

// --- The task you can try. Nothing in it starts by itself. ----------------------
const stage = $('stage');
const demo = { step: 0, awake: false, idea: '' };
const ahead = svg('path', { fill: 'none', stroke: 'var(--loose)', 'stroke-width': 2 }, stage);
const trail = svg('path', { fill: 'none', stroke: 'var(--green)', 'stroke-width': 3 }, stage);
const loose = svg('path', { fill: 'none', stroke: 'var(--shell)', 'stroke-width': 3, 'stroke-linecap': 'round' }, stage);
const looseEnd = svg('circle', { fill: 'var(--shell)', r: 0 }, stage);
const drawDemo = makeSnail(stage, .42);
let mood = { out: 0, horns: 0, low: 0, roll: 0, stretch: 0 };
let walked = 0;
let ends = 0;
let running = 0;

function write() {
  const finished = demo.step === 3;
  $('place').textContent = finished ? say('task') : `${say('task')}, ${demo.step + 1} ${say('of')} 3`;
  $('step').textContent = finished ? say('finished') : say(`s${demo.step + 1}`);
  $('main').textContent = finished ? say('again') : demo.awake ? say('done') : say('resume');
  $('kept').textContent = demo.idea;
}
function paint() {
  const w = stage.clientWidth, h = stage.clientHeight;
  if (!w) return;
  const x = w < 420 ? 34 : 42, y = h - 232, first = x + 96, last = w - 92;
  const at = mix(first, last, walked);
  trail.setAttribute('d', `M${x} -4V${y - 70}C${x} ${y - 22} ${x + 18} ${y} ${x + 62} ${y}H${at + 20}`);
  const open = 1 - walked, m = mix(at, last, .45);
  ahead.setAttribute('d', curve([[at, y], [mix(at, w, .5), y], [w - 46, y - 1], [w - 26, y + 14], [w - 42, y + 36], [w - 96, y + 42], [m - 10, y + 44], [m - 44, y + 44 - 8 * open], [m - 56, y + 44 - 26 * open], [m - 38, y + 44 - 36 * open], [m - 22, y + 44 - 24 * open], [m - 36, y + 44 - 4 * open], [mix(m - 36, x + 40, .5), y + 45], [x + 40, y + 38], [x + 6, y + 54], [x, y + 92], [x, h + 6]]));
  const ey = h - 142;
  loose.setAttribute('d', `M${x} ${ey - 40}C${x} ${ey - 14} ${x + 6} ${ey} ${x + 24} ${ey}`);
  const l = loose.getTotalLength();
  loose.setAttribute('stroke-dasharray', `${l * ends} ${l + 9}`);
  loose.setAttribute('opacity', ends ? 1 : 0);
  looseEnd.setAttribute('cx', x + 24); looseEnd.setAttribute('cy', ey); looseEnd.setAttribute('r', 6 * ease(ends, .7, 1));
  drawDemo(mood, (forward, up) => [at + forward, y + 1.5 - up]);
}
function run(seconds, frame) {
  const turn = ++running;
  if (still.matches) { frame(seconds); paint(); return Promise.resolve(true); }
  const began = performance.now();
  return new Promise((done) => {
    const tick = (now) => {
      if (turn !== running) return done(false);
      const t = Math.min(seconds, Math.max(0, (now - began) / 1000));
      frame(t);
      paint();
      t < seconds ? requestAnimationFrame(tick) : done(true);
    };
    requestAnimationFrame(tick);
  });
}
const wake = (t, from) => ({ ...from, low: 0, stretch: 0, out: mix(mix(from.out, Math.max(from.out, .42), ease(t, .1, .95)), 1, ease(t, .85, 2.2)), horns: mix(from.horns, 1, ease(t, .7, 1.8)), roll: .05 * (ease(t, .05, .5) - ease(t, .5, 1.3)) });
const sleep = (t, from) => ({ ...from, out: from.out * (1 - .5 * ease(t, .1, 1)) * (1 - ease(t, .7, 1.9)), horns: from.horns * (1 - ease(t, 0, .75)), roll: -.04 * (ease(t, 1, 1.4) - ease(t, 1.4, 1.9)) });
let writing;
function changeText() {
  clearTimeout(writing);
  if (still.matches) return write();
  $('now').classList.add('changing');
  writing = setTimeout(() => { write(); $('now').classList.remove('changing'); }, 300);
}

$('main').addEventListener('click', () => {
  const from = mood, start = walked;
  if (demo.step === 3) {
    Object.assign(demo, { step: 0, awake: false, idea: '' });
    changeText();
    run(1.6, (t) => { walked = mix(start, 0, ease(t, 0, 1.6)); ends = Math.min(ends, 1 - ease(t, 0, .6)); });
  } else if (!demo.awake) {
    demo.awake = true;
    write();
    run(2.2, (t) => (mood = wake(t, from)));
  } else {
    demo.step++;
    const to = demo.step / 3, finished = demo.step === 3;
    if (finished) demo.awake = false;
    changeText();
    run(finished ? 5.4 : 4, (t) => {
      // The front of its body leads and the shell catches up.
      const front = mix(start, to, ease(t, .25, 2.95)), shell = mix(start, to, ease(t, .57, 3.35));
      walked = shell;
      const awake = { ...wake(Math.min(2.2, t + .8), from), low: .8 * (ease(t, .05, 1.1) - ease(t, 2.3, 3.5)), roll: .09 * (ease(t, .2, .9) - ease(t, .9, 2)) - .06 * (ease(t, 2.5, 3.2) - ease(t, 3.2, 4)), stretch: ((front - shell) * (stage.clientWidth - 230)) / .42 };
      mood = finished && t > 3.4 ? sleep(t - 3.4, awake) : awake;
    });
  }
});
$('add').addEventListener('click', () => { $('buttons').hidden = true; $('form').hidden = false; $('idea').focus({ preventScroll: true }); });
function closeForm() { $('form').hidden = true; $('buttons').hidden = false; $('add').focus({ preventScroll: true }); }
$('form').addEventListener('submit', (event) => {
  event.preventDefault();
  const idea = $('idea').value.trim();
  $('idea').value = '';
  closeForm();
  if (!idea) return;
  demo.idea = idea;
  write();
  // Its own clock, so the snail is not interrupted.
  const began = performance.now();
  const grow = (now) => { ends = still.matches ? 1 : ease((now - began) / 1000, 0, .9); paint(); if (ends < 1) requestAnimationFrame(grow); };
  requestAnimationFrame(grow);
});
$('form').addEventListener('keydown', (event) => { if (event.key === 'Escape') closeForm(); });

// --- The thread of the day: gray ahead, green where the snail has passed --------
const day = $('day');
const thread = $('thread');
const tangle = svg('path', { fill: 'none', stroke: '#a7aeaa', 'stroke-width': 2 }, thread);
const halo = svg('path', { fill: 'none', stroke: 'var(--ground)', 'stroke-width': 9 }, thread);
const untouched = svg('path', { fill: 'none', stroke: 'var(--loose)', 'stroke-width': 2.5 }, thread);
const passed = svg('path', { fill: 'none', stroke: 'var(--green)', 'stroke-width': 4 }, thread);
const drawWalker = [.46, .26].map((scale) => { const g = svg('g', {}, thread); return { g, draw: makeSnail(g, scale) }; });
// Every loop is different, as in the app: [sideways, down], in units of its size.
const loops = [
  [[.05, -1.5], [.55, -.7], [.75, .1], [.2, .62], [-.42, .3], [-.3, -.38], [.25, -.4], [.42, .25], [.1, 1.3]],
  [[-.1, -1.4], [-.5, -.5], [-.35, .4], [.35, .55], [.7, 0], [.3, -.45], [-.15, -.1], [-.2, .7], [0, 1.4]],
  [[.1, -1.6], [.6, -.9], [.6, -.3], [.05, -.15], [-.1, -.6], [.3, -.85], [.55, -.1], [.45, .5], [-.1, .75], [-.4, .4], [-.05, .1], [.2, .6], [.05, 1.5]],
  [[-.1, -1.4], [-.45, -.6], [-.5, .15], [0, .6], [.55, .35], [.5, -.3], [-.05, -.35], [-.25, .3], [-.05, 1.3]],
  [[.1, -1.5], [.5, -.9], [.85, -.1], [.55, .6], [-.1, .6], [-.35, 0], [.1, -.35], [.5, .1], [.25, .8], [0, 1.5]],
];
let route;
let reached = 0;
// The trail stays where it has been, even when it comes back.
let farthest = 0;
// 1 on its way down, -1 on its way up. In between, it is turning around in its shell.
let facing = 1;
let heading = 1;
let walking = 0;

function layThread() {
  const box = day.getBoundingClientRect(), w = box.width, wide = w >= 760;
  const y = (element, part = 0) => { const r = element.getBoundingClientRect(); return r.top - box.top + r.height * part; };
  const style = parseFloat(getComputedStyle(day).paddingLeft);
  const x = style + (wide ? 62 : 6), size = wide ? 74 : 34;
  const knotted = day.querySelector('.knotted');
  const top = y(knotted), high = knotted.clientHeight;
  // The tangle of the app: one loop after another on a slow way around the middle.
  const middle = wide ? [style + (w - 2 * style) * .73, top + high * .46] : [w * .56, top + high * .6];
  const reach = wide ? [Math.min(265, w * .2), 205] : [Math.min(150, w * .38), 135];
  const at = ([a, b]) => [middle[0] + a * reach[0], middle[1] + b * reach[1]];
  const around = [];
  for (let u = 0; u < 14.1; u += .19) {
    const loop = .38 + .11 * Math.sin(1.7 * u + 1), way = .54 + .08 * Math.sin(2.3 * u);
    around.push(at([way * Math.cos(u - 2) + loop * Math.cos(4.4 * u), way * Math.sin(u - 2) + loop * Math.sin(4.4 * u)]));
  }
  tangle.setAttribute('d', curve(around));
  const free = [[.30, -.30], [.60, -.66], [.92, -.24], [.70, .36], [.20, .44], [-.10, .06], [.16, -.32], [.46, -.04], [.24, .42], [-.24, .66], [-.66, .82]].map(at);
  const moments = [...day.querySelectorAll('.moment')], firsts = [];
  const start = y(moments[0]);
  const line = [...free, ...(wide ? [[mix(x, middle[0], .45), start - 34], [x + 96, start - 8]] : [[x + 60, start - 14]]), [x + (wide ? 22 : 12), start + 30]];
  moments.forEach((moment, i) => {
    const middleOf = y(moment, .5);
    const loop = loops[i].map(([a, b]) => [x + a * size, middleOf + b * size]);
    firsts.push(loop[0]);
    line.push(...loop);
    line.push([x, mix(middleOf + 1.5 * size, y(moment, 1), .7)]);
  });
  // It ends on top of the next section, which is ground to rest on.
  const floor = box.height - 1.5, stop = wide ? x + 330 : w - 96;
  line.push([x, floor - 150], [x, floor - 76], [x + 9, floor - 30], [x + 34, floor - 6], [x + 78, floor]);
  for (let along = x + 130; along < stop; along += 50) line.push([along, floor]);
  line.push([stop, floor], [stop + (wide ? 30 : 16), floor]);
  const d = curve(line);
  for (const path of [halo, untouched, passed]) path.setAttribute('d', d);
  route = measure(untouched);
  const small = wide ? 0 : 1;
  drawWalker.forEach(({ g }, i) => (g.style.display = i === small ? '' : 'none'));
  route.draw = drawWalker[small].draw;
  route.reach = wide ? 24 : 16;
  // How far down the page the thread has been, for each place on it.
  let deepest = 0;
  route.depth = route.points.map((p) => (deepest = Math.max(deepest, p[1])));
  // It waits inside the tangle, where the strand comes loose.
  route.first = wide ? measureTo(at([-.24, .66])) + 30 : measureTo([x + 12, start + 30]);
  // Upright on its way out of the tangle; on a phone it stays on the side with room.
  route.side = wide ? -1 : 1;
  route.last = measureTo([stop, floor]);
  // Before the floor it goes around the thread, to arrive on its feet.
  route.around = measureTo([x, floor - 150]) - 130;
  route.loops = moments.map((_, i) => line.indexOf(firsts[i])).map((at, i) => [measureTo(line[at]) - 20, measureTo(line[at + loops[i].length - 1]) + (wide ? 60 : 40)]);
  reached = Math.max(route.first, Math.min(reached, route.last));
  if (still.matches) reached = route.last;
  farthest = still.matches ? reached : Math.max(reached, Math.min(farthest, route.last));
  place(0);
  follow();
}
function measureTo(point) {
  let best = 0, near = Infinity;
  route.points.forEach((p, i) => { const l = Math.hypot(p[0] - point[0], p[1] - point[1]); if (l < near) { near = l; best = i; } });
  return best * route.gap;
}
function goal() {
  const line = innerHeight * .56 - day.getBoundingClientRect().top;
  const i = route.depth.findIndex((depth) => depth >= line);
  const at = Math.max(route.first, Math.min(route.last, i < 0 ? route.last : i * route.gap));
  // It does not stop halfway around a loop.
  const loop = route.loops.find(([from, to]) => at > from && at < to);
  return loop ? loop[1] : at;
}
function place(hurry) {
  const side = mix(route.side, 1, ease(reached, route.around, route.around + 110));
  farthest = Math.max(farthest, reached);
  const done = 1 - ease(route.last - farthest, 0, 120);
  passed.setAttribute('stroke-dasharray', `${farthest + 40 * done} ${route.length + 90}`);
  // It rests at the end of the day, and draws in to turn around.
  const out = ease(route.last - reached, 0, 120) * ease(Math.abs(facing), .1, 1);
  const flat = Math.sign(facing || 1) * Math.max(.12, span(Math.abs(facing), 0, .35));
  const along = route.along(reached, side, route.reach);
  route.draw({ out, horns: out, low: .8 * hurry * out, roll: .05 * hurry }, (ahead, up) => along(ahead * flat, up), side, flat);
}
/** The snail follows the reader at its own pace, down the page and back up. */
function follow() {
  if (walking || still.matches || !route) return;
  let before = performance.now(), hurry = 0;
  const step = (now) => {
    const dt = Math.min(.05, (now - before) / 1000);
    before = now;
    const left = goal() - reached, far = Math.abs(left);
    // A small move back is not worth turning around for.
    if (far > 50) heading = Math.sign(left);
    const turning = facing !== heading;
    if (turning) facing = heading > 0 ? Math.min(1, facing + dt * 2.2) : Math.max(-1, facing - dt * 2.2);
    if (left * heading < .5) {
      hurry *= 1 - dt * 5;
      if (hurry < .02 && !turning) { walking = 0; place(0); return; }
    } else if (!turning) {
      reached += left * (1 - Math.exp(-dt * 1.9));
      hurry += (Math.min(1, far / 160) - hurry) * dt * 4;
    }
    place(hurry);
    walking = requestAnimationFrame(step);
  };
  walking = requestAnimationFrame(step);
}
addEventListener('scroll', follow, { passive: true });

write();
try { if (localStorage.getItem(languageKey) === 'es') setLanguage('es'); } catch { /* English stays. */ }
new ResizeObserver(paint).observe(stage);
new ResizeObserver(layThread).observe(day);
