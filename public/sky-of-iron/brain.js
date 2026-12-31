// A simplified copy of the game's tank rule (armorTactics), with its weights.
const engageRange = { runner: 300, guard: 430, chaser: 370 };
const byClass = { light: { hold: .25, flank: .5, press: .45 }, medium: { hold: .45, flank: .28, press: .4 }, heavy: { hold: .65, flank: .1, press: .35 } };
const words = {
  en: { advance: 'Press forward', hold: 'Hold and shoot', flank: 'Flank', cover: 'Seek cover', backoff: 'Back off', drive: 'Keep driving', does: 'This crew will', kind: 'Tank', role: 'Crew', health: 'Health', distance: 'Distance', seed: 'Seed', weights: 'Weights', far: 'The enemy is too far to matter.' },
  es: { advance: 'Avanzar', hold: 'Aguantar y disparar', flank: 'Flanquear', cover: 'Buscar cobertura', backoff: 'Retroceder', drive: 'Seguir su camino', does: 'Esta tripulación va a', kind: 'Tanque', role: 'Tripulación', health: 'Vida', distance: 'Distancia', seed: 'Semilla', weights: 'Pesos', far: 'El enemigo está demasiado lejos para importar.' },
};

function roll(seed, id, turn) {
  let n = Math.imul(seed ^ 0x51ed270b, 73856093) ^ Math.imul(id + 1, 19349663) ^ Math.imul(turn + 1, 83492791);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  n = Math.imul(n ^ (n >>> 16), 0x5bd1e995);
  return ((n ^ (n >>> 15)) >>> 0) / 4294967296;
}

function posture({ kind, nature, integrity, distance, capturing, hurt, fixing }, r) {
  const away = distance < 44 * 2.4 ? 'backoff' : 'cover';
  if (hurt && integrity < .48) return away;
  if (integrity < .5 / nature.aggression && r < .7) return away;
  if (distance < 44 * nature.range && kind !== 'light' && r < .5) return 'backoff';
  if (capturing) return hurt ? 'advance' : 'hold';
  const weights = byClass[kind];
  const hold = hurt ? 0 : weights.hold * nature.patience * (fixing ? .6 : 1) * (kind === 'heavy' ? 1.45 : 1);
  const flank = weights.flank * nature.aggression * (fixing ? 1.7 : 1);
  const press = weights.press * nature.aggression;
  const pick = r * (hold + flank + press);
  return pick < hold ? 'hold' : pick < hold + flank ? 'flank' : 'advance';
}

const form = document.querySelector('.brain');
const net = form.querySelector('.net');
const odds = form.querySelector('.odds');
const draw = (tag, attributes, text) => {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
  if (text !== undefined) node.textContent = text;
  return node;
};
let seed = 1944;

function update() {
  const say = words[document.documentElement.lang] ?? words.en;
  const { elements } = form;
  const vary = (turn) => 1 + (roll(seed, 1, turn) * 2 - 1) * .28;
  const situation = {
    kind: elements.kind.value,
    nature: { aggression: vary(901), patience: vary(902), range: vary(903) },
    integrity: elements.health.value / 100,
    distance: Number(elements.distance.value),
    capturing: elements.capturing.checked,
    hurt: elements.hurt.checked,
    fixing: elements.fixing.checked,
  };
  const engaged = situation.distance <= engageRange[elements.role.value] * situation.nature.range;
  const chosen = engaged ? posture(situation, roll(seed, 1, 1)) : 'drive';
  const count = { advance: 0, hold: 0, flank: 0, cover: 0, backoff: 0 };
  for (let i = 0; i < 1000; i++) if (engaged) count[posture(situation, (i + .5) / 1000)]++;

  elements.healthOut.value = `${elements.health.value}%`;
  elements.distanceOut.value = `${situation.distance} m`;
  elements.seedOut.value = `#${seed}`;
  form.querySelector('.verdict').textContent = engaged ? `${say.does}: ${say[chosen]}` : `${say.does}: ${say.drive}. ${say.far}`;
  // Inputs on the left, the weights in the middle, the actions on the right.
  const inputs = [
    [say.kind, elements.kind.selectedOptions[0].textContent],
    [say.role, elements.role.selectedOptions[0].textContent],
    [say.health, `${elements.health.value}%`],
    [say.distance, `${situation.distance} m`],
    [say.seed, `#${seed}`],
  ];
  const nodes = [];
  inputs.forEach(([name, value], i) => {
    const y = 36 + i * 66;
    nodes.push(
      draw('path', { class: 'wire', d: `M92 ${y}C140 ${y} 140 168 178 168`, 'stroke-width': 2, opacity: .5 }),
      draw('text', { x: 0, y: y - 4, class: 'dim' }, name),
      draw('text', { x: 0, y: y + 13 }, value),
    );
  });
  Object.entries(count).forEach(([name, n], i) => {
    const y = 36 + i * 66, on = name === chosen;
    const percent = `${Math.round(n / 10)}%`;
    nodes.push(
      draw('path', { class: on ? 'wire on' : 'wire', d: `M222 168C262 168 258 ${y} 294 ${y}`, 'stroke-width': 1 + n / 90, opacity: n ? (on ? 1 : .55) : .12 }),
      draw('text', { x: 300, y: y - 2, class: on ? 'on' : n ? '' : 'dim' }, say[name]),
      draw('text', { x: 300, y: y + 15, class: on ? 'on' : 'dim' }, percent),
    );
  });
  nodes.push(
    draw('circle', { cx: 200, cy: 168, r: 30 }),
    draw('text', { x: 200, y: 172, 'text-anchor': 'middle' }, say.weights),
  );
  net.replaceChildren(...nodes);
  odds.replaceChildren(...Object.entries(count).map(([name, n]) => Object.assign(document.createElement('li'), { textContent: `${say[name]} ${Math.round(n / 10)}%` })));
}

form.addEventListener('input', update);
form.elements.reseed.addEventListener('click', () => { seed += 1; update(); });
new MutationObserver(update).observe(document.documentElement, { attributeFilter: ['lang'] });
update();
