const spanish = {
  language: 'Idioma',
  tour: 'Secciones',
  back: 'Portafolio de Walter',
  tabFile: 'Expediente 1944',
  stamp: 'Desclasificado',
  title: 'Batallas por aire y tierra en tu navegador.',
  lead: 'Vuela sobre el valle o cruza el río en un tanque, con tripulaciones de IA en ambos bandos.',
  play: 'Jugar ahora',
  status: 'Gratis. Sin instalar nada. Mejor con teclado.',
  film: 'Cámara de tiro, filmada en el juego',
  tabA: 'Prueba A',
  battle: 'Una batalla, dos formas de entrar',
  size: 'Siete banderas, hasta 15 contra 15 y 500 puntos por bando.',
  flightAlt: 'Un P-51 volando sobre campos y pueblos marcados con banderas',
  flight: 'Foto 1 · sobre el valle',
  airTitle: 'Por aire',
  air: 'Cazas, un avión de ataque y bombarderos. Cubre a tu equipo y golpea a quien tenga una bandera.',
  bridgeAlt: 'Un tanque T-34 cruzando un puente con aviones aliados arriba',
  ground: 'Foto 2 · el puente',
  groundTitle: 'Por tierra',
  groundText: 'Tanques, antiaéreo y reconocimiento. Captura las banderas y defiéndelas.',
  hangarTitle: 'Inspecciona las máquinas',
  drag: 'Es el juego mismo: elige un vehículo y arrástralo para girarlo.',
  hangarAlt: 'El hangar del juego con un P-51 y la lista de vehículos',
  open: 'Abrir el hangar en vivo',
  tabB: 'Prueba B',
  brainTitle: 'Cómo decide la tripulación de un tanque',
  brainLead: 'Sin red neuronal: pesos, la situación y un número al azar que sale de la semilla de la partida. Cambia la situación y mira cómo se mueven las probabilidades.',
  kindLabel: 'Tanque',
  light: 'Ligero',
  medium: 'Mediano',
  heavy: 'Pesado',
  roleLabel: 'Temperamento de la tripulación',
  runner: 'Corredor',
  guard: 'Guardián',
  chaser: 'Cazador',
  healthLabel: 'Vida del vehículo',
  distanceLabel: 'Distancia al enemigo',
  capturing: 'Está capturando una bandera',
  hurt: 'Acaba de recibir un golpe estando quieto',
  fixing: 'Un compañero ya lo está atacando',
  reseed: 'Otra partida',
  brainNote: 'Copia simplificada de la regla del juego. La misma semilla y situación siempre dan la misma respuesta.',
  tabC: 'Prueba C',
  caseTitle: 'Los combates terminaban demasiado pronto',
  caseLead: 'Los motores fallaban enseguida y hasta los bombarderos pesados caían rápido. Bajé el daño y reforcé los bombarderos, y después corrí 80 partidas de IA por dificultad para comparar. Aviones y vehículos perdidos por partida, en promedio:',
  difficulty: 'Dificultad y pérdida',
  before: 'Antes',
  after: 'Después',
  airNormal: 'Normal · aviones',
  airHard: 'Difícil · aviones',
  heavyNormal: 'Normal · bombarderos pesados',
  heavyHard: 'Difícil · bombarderos pesados',
  groundNormal: 'Normal · vehículos',
  groundHard: 'Difícil · vehículos',
  clockTitle: 'Un reloj propio',
  clock: 'El juego avanza en pasos fijos, 60 por segundo, sin importar lo que dibuje la pantalla.',
  seedTitle: 'Partidas que se repiten',
  seed: 'Las decisiones de la IA salen de la semilla, así que una batalla se puede repetir sin pantalla.',
  botsTitle: 'Tripulaciones que reaccionan',
  bots: 'Esquivan cuando las atacan, trabajan en pareja y eligen objetivos según cómo va la batalla.',
  testsTitle: 'Probado y medido',
  tests: 'Más de 450 pruebas automáticas, y rendimiento comparado antes y después de los cambios.',
  postLink: 'Ver el post en X',
  ready: 'Listo para el servicio',
  endTitle: 'Te toca',
  stack: 'Hecho con Three.js, TypeScript y Vite. El código es privado por ahora.',
  by: 'Un juego de',
};

const nodes = document.querySelectorAll('[data-t]');
const labels = document.querySelectorAll('[data-label]');
const images = document.querySelectorAll('[data-alt]');
const english = new Map([
  ...[...nodes].map((node) => [node, node.textContent]),
  ...[...labels].map((node) => [node, node.getAttribute('aria-label')]),
  ...[...images].map((node) => [node, node.alt]),
]);
const buttons = document.querySelectorAll('.languages button');

function show(language) {
  const es = language === 'es';
  document.documentElement.lang = language;
  for (const node of nodes) node.textContent = es ? spanish[node.dataset.t] : english.get(node);
  for (const node of labels) node.setAttribute('aria-label', es ? spanish[node.dataset.label] : english.get(node));
  for (const node of images) node.alt = es ? spanish[node.dataset.alt] : english.get(node);
  for (const button of buttons) button.setAttribute('aria-pressed', String(button.lang === language));
}

for (const button of buttons) {
  button.addEventListener('click', () => {
    show(button.lang);
    try { localStorage.setItem('portfolio-language', button.lang); } catch { /* the choice lasts for this visit */ }
  });
}
let saved;
try { saved = localStorage.getItem('portfolio-language'); } catch { /* storage is blocked */ }
show(saved === 'es' ? 'es' : 'en');
