// The page is written in English; these replace it when Spanish is chosen.
const spanish = {
  pageTitle: 'Slidewise — controles en el trackpad de tu Mac',
  language: 'Idioma',
  title: 'Convierte los bordes del trackpad de tu Mac en controles.',
  lead: 'Desliza por un borde para el volumen y por otro para el brillo. O dibuja tus propias zonas y decide qué hacen.',
  source: 'Ver en GitHub',
  download: 'Descargar para Mac',
  buildLink: 'Compílala en tu Mac',
  status: 'Gratis, de código abierto y en una etapa temprana. Para Mac con Apple silicon y macOS 14 o posterior. macOS la bloquea la primera vez:',
  installLink: 'cómo abrirla',
  installTitle: 'Instálala',
  install1: 'Descarga el archivo .zip, ábrelo y mueve Slidewise a Aplicaciones.',
  install2: 'Abre Slidewise. macOS la va a bloquear, porque Apple no la ha notarizado.',
  install3: 'Si confías en ella, ve a Configuración del Sistema → Privacidad y seguridad y elige Abrir de todos modos.',
  demo: 'Trackpad que puedes probar',
  volume: 'Volumen',
  brightness: 'Brillo',
  next: 'Siguiente canción',
  center: 'el centro sigue siendo',
  center2: 'un trackpad normal',
  hint: 'Desliza los bordes. Toca dos veces la esquina.',
  again: 'Otra vez: son dos toques seguidos.',
  track: 'Canción',
  videoTitle: 'Míralo en un trackpad de verdad.',
  videoLink: 'Ver la demo en X',
  editorTitle: 'Dibuja tu trackpad como lo usas.',
  editorText: 'El editor lo muestra a escala, en milímetros, con cuadrícula, guías de alineación y deshacer. Arrastras componentes y acciones desde una bandeja: dibuja el recorrido de cada gesto y te avisa si no le queda espacio o si una zona choca con un gesto de macOS.',
  editorAlt: 'El editor de Slidewise: perfiles a la izquierda, un trackpad con zonas de colores sobre una bandeja de componentes y los gestos de la zona de controles multimedia a la derecha.',
  step1: 'Agrega una zona',
  step1Text: 'Arrastra una forma desde la bandeja, o dibújala, y colócala con precisión de milímetros.',
  step2: 'Elige una acción',
  step2Text: 'Arrastra una sobre la zona y ajusta el gesto y cuántos dedos usa.',
  step3: 'Desliza',
  step3Text: 'El modo de prueba muestra tus dedos y gestos sin ejecutar nada.',
  radialTitle: 'O abre un menú alrededor del puntero.',
  radialText: 'El menú radial reúne de 4 a 8 accesos: aplicaciones, copiar y pegar, multimedia, atajos de teclado, ventanas y clics. Cada aplicación puede tener el suyo. Escape o un clic fuera lo cierran sin ejecutar nada.',
  radialOpen: 'Ábrelo con un gesto en el trackpad. También puede abrirse con un atajo de teclado, aunque esa forma todavía no la he probado a mano.',
  radialAlt: 'El editor del menú radial: ocho accesos redondos en un anillo, entre ellos copiar, pegar, reproducir o pausar y Safari.',
  zonesTitle: 'Qué puedes configurar',
  gestures: 'Gestos',
  gesturesText: 'Deslizamientos, barridos, toques, dobles toques, pulsaciones largas y clics, con uno a cuatro dedos y teclas modificadoras opcionales. Una zona puede tener varios.',
  actions: 'Acciones',
  actionsText: 'Volumen, brillo, teclas multimedia, pestañas, atajos de teclado, copiar y pegar, clics, abrir aplicaciones, acomodar ventanas y el menú radial.',
  media: 'Controles multimedia',
  mediaText: 'Un conjunto opcional para una zona: desliza arriba o abajo para el volumen, barre a los lados para cambiar de canción y toca dos veces para reproducir o pausar.',
  profiles: 'Perfiles',
  profilesText: 'Uno para todo y otros que lo reemplazan mientras cierta aplicación está activa. Puedes exportarlos e importarlos.',
  numbers: 'En números',
  size: 'pesa la app',
  memory: 'de memoria en segundo plano, 19 MB con el menú radial listo',
  tests: 'pruebas automáticas',
  network: 'cuentas, telemetría o acceso a la red',
  insideTitle: 'De tu dedo al volumen',
  path1: 'informa dónde están tus dedos',
  path2: 'entrega cada toque al motor',
  path3: 'encuentra la zona y el gesto',
  path4: 'ejecuta la acción',
  note1: 'El uso normal va primero',
  note1Text: 'Slidewise solo escucha los eventos del puntero mientras un toque pueda necesitarlo. Si el motor falla, todos los eventos siguen su curso sin cambios.',
  note2: 'Construida sobre una API privada',
  note2Text: 'macOS no ofrece una forma pública de leer estos toques, así que primero estudié su framework privado con un prototipo. Si algo no coincide, la función se desactiva sola.',
  note3: 'El error que se comía los dobles toques',
  note3Text: 'Solo fallaban con el permiso de Accesibilidad. La app pausaba su propio detector entre los toques y confundía el aviso de macOS con una falla. Ahora los distingue.',
  buildTitle: 'Compílala en tu Mac',
  buildText: 'Necesitas una Mac con Apple silicon y macOS 14 o posterior, las Xcode Command Line Tools (Swift 6) y Rust 1.85 o posterior.',
  copy: 'Copiar',
  copied: 'Copiado',
  notCopied: 'No se pudo copiar',
  limits: 'Hasta ahora solo la he probado en una MacBook Air (M4) con macOS 27. Como depende de frameworks privados de macOS, una actualización del sistema puede romperla, y no puede estar en la Mac App Store. El menú radial no se ha probado con más de una pantalla.',
  testing: 'Ver qué funciona y qué falta comprobar',
  by: 'hecha por',
  architecture: 'Arquitectura',
  license: 'Licencia MIT',
};
const english = { pageTitle: document.title, again: 'Again: it takes two quick taps.', track: 'Track', copied: 'Copied', notCopied: 'Could not copy' };
const $ = (id) => document.getElementById(id);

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
  for (const button of document.querySelectorAll('.languages button')) button.setAttribute('aria-pressed', String(button.lang === next));
  $('track').textContent = `${say('track')} ${track}`;
}
for (const button of document.querySelectorAll('.languages button')) {
  button.addEventListener('click', () => {
    setLanguage(button.lang);
    try { localStorage.setItem(languageKey, button.lang); } catch { /* The choice just lasts for this visit. */ }
  });
}

// --- Trackpad ---------------------------------------------------------------
const levels = { volume: 40, brightness: 80 };
const travel = { volume: [525, 314], brightness: [525, 299] };
const finger = $('finger');
let track = 1;
let playing = true;

// Ruler: one tick every 2 mm, on a trackpad 122 mm wide.
$('ticks').setAttribute('d', Array.from({ length: 62 }, (_, i) => `M${20 + (i * 1200) / 122} 228v${i % 10 ? -7 : -13}`).join(''));

function setLevel(name, value) {
  levels[name] = Math.max(0, Math.min(100, value));
  const shown = Math.round(levels[name]);
  $(`${name}-bar`).setAttribute('d', `M200 ${name === 'volume' ? 94 : 142}H${200 + 3.1 * levels[name]}`);
  $(`${name}-text`).textContent = `${shown}%`;
  $(name).setAttribute('aria-valuenow', shown);
  $(name).setAttribute('aria-valuetext', `${shown}%`);
  if (name === 'brightness') $('screen').style.opacity = 0.35 + levels.brightness * 0.0065;
}
function nextTrack() {
  track = (track % 3) + 1;
  $('track').textContent = `${say('track')} ${track}`;
}
function point(x, y) {
  finger.setAttribute('transform', `translate(${x} ${y})`);
  finger.classList.add('shown');
}
const lift = () => finger.classList.remove('shown');
function takeOver() {
  playing = false;
  document.querySelectorAll('.zone.on').forEach((zone) => zone.classList.remove('on'));
}

for (const name of ['volume', 'brightness']) {
  const zone = $(name);
  const [bottom, top] = travel[name];
  const x = name === 'volume' ? 589 : 51;
  const height = (event) => {
    const box = zone.ownerSVGElement.getBoundingClientRect();
    return ((event.clientY - box.top) * 612) / box.height;
  };
  let from;
  zone.addEventListener('pointerdown', (event) => {
    if (event.button) return;
    takeOver();
    zone.setPointerCapture(event.pointerId);
    zone.classList.add('on');
    from = { y: height(event), level: levels[name] };
    point(x, Math.max(top, Math.min(bottom, from.y)));
  });
  zone.addEventListener('pointermove', (event) => {
    if (!from) return;
    const y = height(event);
    // As in the app, what counts is how far the finger moves, not where it starts.
    setLevel(name, from.level + ((from.y - y) / (bottom - top)) * 100);
    point(x, Math.max(top, Math.min(bottom, y)));
  });
  for (const end of ['pointerup', 'pointercancel']) {
    zone.addEventListener(end, () => {
      from = undefined;
      zone.classList.remove('on');
      lift();
    });
  }
  zone.addEventListener('keydown', (event) => {
    const value = { ArrowUp: levels[name] + 5, ArrowRight: levels[name] + 5, ArrowDown: levels[name] - 5, ArrowLeft: levels[name] - 5, Home: 0, End: 100 }[event.key];
    if (value === undefined) return;
    event.preventDefault();
    takeOver();
    lift();
    setLevel(name, value);
  });
}

const corner = $('next');
let lastTap = -1000;
let hintTimer;
function skip() {
  nextTrack();
  $('spoken').textContent = $('track').textContent;
}
corner.addEventListener('pointerdown', (event) => {
  if (event.button) return;
  takeOver();
  corner.classList.add('on');
  point(563, 271);
  setTimeout(() => { corner.classList.remove('on'); lift(); }, 160);
  clearTimeout(hintTimer);
  if (event.timeStamp - lastTap < 400) {
    lastTap = -1000;
    skip();
    return;
  }
  lastTap = event.timeStamp;
  hintTimer = setTimeout(() => ($('hint').textContent = say('again')), 450);
});
corner.addEventListener('keydown', (event) => {
  if (event.key !== 'Enter' && event.key !== ' ') return;
  event.preventDefault();
  takeOver();
  lift();
  skip();
});
// Screen readers activate buttons with a click that has no pointer behind it.
corner.addEventListener('click', (event) => {
  if (event.detail === 0) skip();
});

// --- Shown once, until the visitor takes over ---------------------------------
const wait = (time) => new Promise((done) => setTimeout(done, time));
async function slide(name, to) {
  const zone = $(name);
  const start = levels[name];
  const [bottom, top] = travel[name];
  const x = name === 'volume' ? 589 : 51;
  const y = (level) => bottom - 24 - (level / 100) * (bottom - top - 48);
  zone.classList.add('on');
  point(x, y(start));
  await wait(350);
  const began = performance.now();
  while (playing) {
    const t = Math.min(1, (performance.now() - began) / 1300);
    const level = start + (to - start) * t * t * (3 - 2 * t);
    setLevel(name, level);
    point(x, y(level));
    if (t === 1) break;
    await new Promise(requestAnimationFrame);
  }
  if (!playing) return;
  zone.classList.remove('on');
  lift();
  await wait(500);
}
async function show() {
  await wait(900);
  if (playing) await slide('volume', 75);
  if (playing) await slide('brightness', 45);
  if (playing) await slide('brightness', 90);
  for (let tap = 0; tap < 2 && playing; tap++) {
    corner.classList.add('on');
    point(563, 271);
    await wait(130);
    if (!playing) return;
    corner.classList.remove('on');
    lift();
    await wait(170);
  }
  if (playing) nextTrack();
}

setLevel('volume', 40);
setLevel('brightness', 80);
try { if (localStorage.getItem(languageKey) === 'es') setLanguage('es'); } catch { /* English stays. */ }
if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
  setLevel('volume', 75);
  point(589, 385);
  $('volume').classList.add('on');
} else show();

// --- Cards that pile up: each stops a little lower, or once its end is visible ---
const cards = [...document.querySelectorAll('.card')];
function placeCards() {
  cards.forEach((card, i) => card.style.setProperty('--stop', `${Math.min(24 + i * 16, innerHeight - card.offsetHeight - 20)}px`));
}
const resized = new ResizeObserver(placeCards);
cards.forEach((card) => resized.observe(card));
addEventListener('resize', placeCards);

// --- Figures: they start far off and settle on the real value, once -----------
const figures = [...document.querySelectorAll('.facts strong')].map((element) => {
  const [value, unit = ''] = element.textContent.split(' ');
  const decimals = (value.split('.')[1] || '').length;
  const write = (number) => (element.textContent = `${number.toFixed(decimals)} ${unit}`.trim());
  return { from: Number(element.dataset.from), to: Number(value), write };
});
function settle() {
  const began = performance.now();
  const step = (now) => {
    let moving = false;
    figures.forEach(({ from, to, write }, i) => {
      const t = Math.max(0, Math.min(1, (now - began - i * 80) / 900));
      write(to + (from - to) * (1 - t) ** 3);
      moving ||= t < 1;
    });
    if (moving) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
/** Calls `seen` when the card enters the screen and `placed` once it rests on the pile, or when the page cannot scroll any further. */
function follow(card, seen, placed) {
  let entered = false;
  const check = () => {
    const { top } = card.getBoundingClientRect();
    if (top > innerHeight) return;
    if (!entered) seen();
    entered = true;
    const rest = Math.max(24, parseFloat(card.style.getPropertyValue('--stop')) || 0);
    if (top > rest + 12 && scrollY + innerHeight < document.documentElement.scrollHeight - 4) return;
    removeEventListener('scroll', check);
    placed();
  };
  addEventListener('scroll', check, { passive: true });
  check();
}
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  follow(document.querySelector('.facts'), () => figures.forEach(({ from, write }) => write(from)), settle);
  const path = document.querySelector('.path');
  follow(document.querySelector('.inside'), () => path.classList.add('waiting'), () => path.classList.replace('waiting', 'run'));
}

// --- Copy the commands --------------------------------------------------------
$('copy').addEventListener('click', async () => {
  let done = 'copied';
  try { await navigator.clipboard.writeText($('code').textContent); } catch { done = 'notCopied'; }
  $('copy').textContent = say(done);
  $('spoken').textContent = say(done);
  setTimeout(() => ($('copy').textContent = language === 'es' ? spanish.copy : 'Copy'), 2000);
});
