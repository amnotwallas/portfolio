import { Drafter, noteWidth, type Drawing, type Point } from './drafting.ts';
import type { Language, ProjectId } from './profile.ts';

/** Picks the caption for the current language. */
type Say = (en: string, es: string) => string;
const speaker = (language: Language): Say => (en, es) => (language === 'es' ? es : en);

const finish = (d: Drafter, width: number, height: number, description: string): Drawing => ({
  width,
  height,
  description,
  marks: [...d.crew().marks, ...d.pencils],
  ...(d.hotspots.length ? { hotspots: d.hotspots } : {}),
});

function heroDescription(say: Say): string {
  return say(
    'Blueprint of an agent system. The agent exchanges data with an API, a data store, and an evaluation step.',
    'Plano de un sistema con agentes. El agente intercambia datos con una API, un almacén de datos y una etapa de evaluación.',
  );
}

const robot = (d: Drafter, [x, y]: Point): void => {
  d.path(`M${x - 17} ${y - 5}Q${x - 17} ${y - 11} ${x - 11} ${y - 12}L${x + 12} ${y - 17}Q${x + 18} ${y - 18} ${x + 18} ${y - 12}V${y + 4}Q${x + 18} ${y + 9} ${x + 12} ${y + 10}L${x - 11} ${y + 15}Q${x - 17} ${y + 16} ${x - 17} ${y + 10}Z`, 'line', d.clock, 0.6);
  d.path(`M${x} ${y - 15}V${y - 25}M${x - 3} ${y - 28}a3 3 0 1 0 6 0a3 3 0 1 0 -6 0`, 'line', d.clock + 0.4, 0.3);
  d.path(`M${x - 7} ${y + 1}v3M${x + 7} ${y - 2}v3`, 'line', d.clock + 0.5, 0.2);
};

export function heroSketch(language: Language): Drawing {
  const say = speaker(language);
  const d = new Drafter(11);

  // Construction guides come first, as they would on paper.
  d.guide([[8, 352], [150, 300]]);
  d.guide([[8, 352], [280, 494], [404, 466]]);
  d.guide([[152, 150], [300, 112]], 0.1);
  d.guide([[540, 82], [590, 70], [740, 132]], 0.15);
  d.guide([[301, 250], [301, 370]], 0.2);
  d.guide([[558, 250], [558, 330]], 0.25);
  d.guide([[786, 296], [786, 372], [560, 422]], 0.3);

  // Four crosshairs outline the blocks together, each starting a moment after the last.
  d.clock = 0.4;
  d.belongsTo('agent').tone = 'ai';
  d.solid([350, 283], 208, 138, 58, '', { dims: 'right', trace: [300, 200] });
  d.text([446, 218], 'AGENT', 'title large', 1, '1 -0.22 0 1');
  d.clock = 1.25;
  robot(d, [492, 152]);
  d.clock = 0.52;
  d.belongsTo('api').tone = 'service';
  d.solid([90, 318], 160, 88, 42, '', { dims: 'left', trace: [30, 390] });
  d.text([143, 262], 'API', 'title', 1.12, '1 -0.22 0 1');
  d.path('M186 259l-11 13 11 7M212 253l11 7-11 12M204 248l-10 32', 'line', 1.42, 0.4);
  d.clock = 0.64;
  d.belongsTo('data').tone = 'data';
  d.solid([350, 465], 204, 82, 56, '', { trace: [290, 540] });
  d.text([486, 394], 'DATA', 'title', 1.24, '1 -0.22 0 1');
  d.path('M382 402a21 8 0 1 0 42 0a21 8 0 1 0 -42 0V436a21 8 0 0 0 42 0V402M382 414a21 8 0 0 0 42 0M382 425a21 8 0 0 0 42 0', 'line', 1.44, 0.7);
  d.clock = 0.76;
  d.belongsTo('eval').tone = 'check';
  d.solid([667, 316], 157, 84, 40, '', { dims: 'right', trace: [610, 390] });
  d.text([738, 238], 'EVAL', 'title', 1.36, '1 -0.22 0 1');
  d.path('M748 270l4 4 8-11M768 265l34-8M748 287l4 4 8-11M768 282l34-8', 'line', 1.66, 0.5);
  d.tone = undefined;

  d.clock = 2.2;
  d.belongsTo('api', 'agent').arrow([[258, 238], [326, 222]], { both: true, flow: true });
  d.belongsTo('agent', 'eval').arrow([[568, 250], [622, 263]], { both: true, flow: true });
  d.belongsTo('agent', 'data').arrow([[436, 268], [436, 322]], { both: true, flow: true });
  d.belongsTo('api', 'data').arrow([[160, 312], [160, 396], [288, 397]], { flow: true });
  d.belongsTo('data', 'eval').arrow([[560, 400], [716, 366], [716, 314]], { flow: true });
  d.belongsTo();

  // Four pencils fill in the margins, one per group of notes.
  d.clock = 2;
  // The notes restate the IBICARE work that the blocks and the About section describe.
  const done = [
    say('APIs connected', 'APIs conectadas'),
    say('roles enforced', 'permisos por rol'),
    say('evals in CI/CD', 'evals en CI/CD'),
  ];
  d.pickUp([44, 27]);
  done.forEach((text, i) => {
    const [x, y] = [44 + i * 4, 32 + i * 28];
    d.line([[x, y - 5], [x + 12, y - 7], [x + 13, y + 5], [x + 1, y + 7], [x, y - 5]], 'fine', d.clock, 0.2);
    d.line([[x + 3, y - 1], [x + 7, y + 4], [x + 17, y - 11]], 'line', d.clock, 0.15);
    d.note([x + 25, y], text, 'note', -0.1);
  });
  d.putDown();
  const incident = [
    say('wrong answer', 'mala respuesta'),
    say('GET, now POST', 'GET, ahora POST'),
    say('fixed the call', 'llamada reparada'),
    say('added tests', 'pruebas añadidas'),
  ];
  d.pickUp([6, 452], 1.7);
  incident.forEach((text, i) => d.note([6 + i * 2, 452 + i * 27], `– ${text}`, 'note', -0.1));
  d.pointer([172, 496], [214, 448], 14);
  d.putDown();

  d.pickUp([412, 556], 1.75);
  const loop: [string, number][] = [[say('build', 'crear'), 452], [say('test', 'probar'), 574], [say('iterate', 'iterar'), 702]];
  loop.forEach(([text, x], i) => {
    if (i) d.pointer([x - 78, 556], [x - 46, 555], 2);
    d.path(`M${x - 40} 556C${x - 40} 536 ${x + 40} 532 ${x + 41} 551C${x + 42} 574 ${x - 38} 578 ${x - 40} 556`, 'fine', d.clock, 0.35);
    d.text([x, 556], text, 'note centered');
  });
  d.line([[540, 592], [640, 587]], 'fine', d.clock, 0.2);
  d.putDown();

  d.clock = 3.4;
  d.pointer([816, 486], [816, 422], 0);
  d.pointer([816, 486], [872, 486], 0, 3.5);
  d.pointer([816, 486], [856, 456], 0, 3.6);
  d.text([830, 424], 'z', 'dimension', 3.8);
  d.text([872, 502], 'x', 'dimension', 3.9);
  d.text([868, 450], 'y', 'dimension', 4);

  // The stamp shares the color of the checks that passed.
  d.tone = 'check';
  d.pickUp([640, 26], 2.3);
  d.line([[640, 26], [862, 0]], 'fine', 3.9, 0.3);
  d.line([[640, 62], [874, 35]], 'fine', 4, 0.3);
  d.line([[652, 14], [656, 70]], 'fine', 4.1, 0.2);
  d.line([[858, -8], [863, 48]], 'fine', 4.15, 0.2);
  d.text([758, 31], say('IN PRODUCTION', 'EN PRODUCCIÓN'), 'stamp', d.clock, '1 -0.11 0.11 1');
  d.putDown();
  d.tone = undefined;

  return finish(d, 890, 604, heroDescription(say));
}

/** The same system, redrawn for a narrow sheet instead of scaled down. */
export function heroSketchCompact(language: Language): Drawing {
  const say = speaker(language);
  const d = new Drafter(5);
  d.guide([[14, 262], [180, 344], [346, 262]]);
  d.guide([[82, 112], [14, 130]], 0.1);
  d.guide([[250, 98], [346, 120]], 0.15);

  d.clock = 0.4;
  d.belongsTo('agent').solid([118, 148], 136, 84, 36, 'AGENT', { tone: 'ai', trace: [84, 186] });
  d.clock = 0.52;
  d.belongsTo('api').solid([40, 262], 98, 58, 26, 'API', { size: 'small', tone: 'service', trace: [10, 300] });
  d.clock = 0.64;
  d.belongsTo('data').solid([134, 372], 112, 58, 30, 'DATA', { size: 'small', tone: 'data', trace: [96, 390] });
  d.clock = 0.76;
  d.belongsTo('eval').solid([250, 262], 98, 58, 26, 'EVAL', { size: 'small', tone: 'check', trace: [220, 300] });

  d.clock = 2;
  d.belongsTo('api', 'agent').arrow([[56, 184], [56, 114], [82, 109]], { both: true, flow: true });
  d.belongsTo('agent', 'data').arrow([[186, 142], [186, 286]], { both: true, flow: true });
  d.belongsTo('agent', 'eval').arrow([[262, 116], [292, 116], [292, 174]], { both: true, flow: true });
  d.belongsTo('api', 'data').arrow([[82, 262], [82, 334], [102, 334]], { flow: true });
  d.belongsTo('data', 'eval').arrow([[252, 330], [300, 320], [300, 262]], { flow: true });
  d.belongsTo();

  d.pickUp([262, 34], 2.2).note([262, 34], say('in production', 'en producción'), 'note', -0.08);
  d.putDown().pickUp([6, 14], 2.4);
  [say('build,', 'crear,'), say('test,', 'probar,'), say('iterate', 'iterar')].forEach((text, i) =>
    d.note([6, 14 + i * 23], text, 'note', -0.08));
  d.line([[6, 78], [62, 73]], 'fine', d.clock, 0.2);
  d.putDown();
  return finish(d, 370, 392, heroDescription(say));
}

/** Note above the name, with an arrow down to it. */
export function asideSketch(text: string): Drawing {
  const d = new Drafter(3);
  d.pickUp([46, 12], 0.3).note([46, 12], text, 'note', 0);
  d.pointer([40, 12], [9, 40], 16);
  d.putDown();
  return finish(d, Math.ceil(54 + noteWidth(text)), 21, text);
}

/** Nickname under the name, tilted like the splash text of a game's title screen. */
export function splashSketch(): Drawing {
  const d = new Drafter(5);
  // The arrow starts above the drawing, beside the end of the name.
  d.pickUp([116, -43], 2.2).pointer([116, -43], [136, 10], -22);
  d.text([80, 45], 'wallas!', 'splash', d.clock, '0.966 -0.259 0.259 0.966');
  d.putDown();
  return finish(d, 160, 79, 'wallas!');
}

/** A sentence written by hand, wrapped to a number of letters per line. */
export function writtenNote(text: string, letters: number, at: number): Drawing {
  const lines: string[] = [];
  for (const word of text.split(' ')) {
    const longer = `${lines[lines.length - 1] ?? ''} ${word}`;
    if (lines.length && longer.length <= letters) lines[lines.length - 1] = longer;
    else lines.push(word);
  }
  const d = new Drafter(9);
  d.pickUp([0, 13], at);
  lines.forEach((line, i) => d.note([0, 13 + i * 26], line, 'note', 0));
  d.putDown();
  return finish(d, Math.ceil(Math.max(...lines.map(noteWidth)) + 8), lines.length * 26, text);
}

type Sketcher = (say: Say) => Drawing;

const caseLens: Sketcher = (say) => {
  const d = new Drafter(21);
  d.page([14, 30], 54, 66);
  d.text([41, 114], 'PDF · DOCX', 'small');
  d.wait(0.3).box([114, 42], 154, 46, say('parse + chunk', 'extraer + dividir'), { tone: 'service' });
  d.wait(0.25).box([314, 42], 124, 46, 'embeddings', { tone: 'ai' });
  const store = d.wait(0.25).cylinder([312, 140], 116, 74, 'ChromaDB');
  const search = d.wait(0.25).box([122, 156], 104, 46, say('search', 'búsqueda'), { tone: 'service' });
  const decision = d.wait(0.25).box([108, 262], 136, 46, say('any excerpts?', '¿fragmentos?'), { tone: 'check' });
  const model = d.wait(0.2).box([290, 262], 58, 46, 'LLM', { tone: 'ai' });
  const answer = d.wait(0.2).page([386, 246], 52, 70, 4);
  d.wait(0.2);
  d.arrow([[70, 65], [104, 65]], { flow: true });
  d.arrow([[270, 65], [302, 65]], { flow: true });
  d.arrow([[370, 90], [370, 137]], { flow: true });
  d.arrow([[228, 179], [309, 179]], { both: true, flow: true });
  d.arrow([[68, 180], [112, 180]]);
  d.arrow([[174, 204], [174, 252]], { flow: true });
  d.arrow([[246, 286], [280, 286]], { flow: true });
  d.arrow([[350, 286], [383, 286]], { flow: true });
  d.arrow([[150, 310], [150, 340]], { dashed: true });
  d.note([2, 166], say('question', 'pregunta'));
  d.note([252, 252], say('yes', 'sí'));
  d.note([164, 330], say('no', 'no'));
  d.note([68, 362], say('stop: the model is not called', 'alto: no se llama al modelo'), 'note', -0.02);
  d.text([412, 336], '[1] [2] [3]', 'small', d.clock + 0.3);
  d.note([376, 362], say('citations', 'citas'), 'note', -0.05, d.clock + 0.5);

  // Two questions: one without excerpts stops early, one with excerpts gets a cited answer.
  const ask = () => d
    .send([[68, 180], [112, 180]], search)
    .send([[228, 179], [309, 179]], store)
    .send([[309, 179], [228, 179]], search)
    .send([[174, 204], [174, 252]]);
  d.startRun();
  ask().light(decision, 'fail').say([36, 286], say('none', 'no hay'), 'fail');
  d.send([[150, 310], [150, 340]], undefined, 'fail');
  d.line([[70, 376], [300, 371]], 'flash fail', d.clock, 1.3);
  d.wait(1.5);
  ask().light(decision).say([36, 286], say('found', 'sí hay'));
  d.send([[246, 286], [280, 286]], model).send([[350, 286], [383, 286]], answer);
  d.say([412, 336], '[1] [2] [3]', '', 1.8, 'small');
  return finish(d, 460, 380, say(
    'CaseLens architecture. PDF and DOCX files are parsed, split, embedded, and stored in ChromaDB. A question searches that store. If at least one excerpt is found, the model writes an answer with citations. Otherwise the model is not called.',
    'Arquitectura de CaseLens. Los archivos PDF y DOCX se extraen, se dividen, se convierten en embeddings y se guardan en ChromaDB. Una pregunta busca en ese almacén. Si hay al menos un fragmento, el modelo responde con citas. Si no, no se llama al modelo.',
  ));
};

const slidewise: Sketcher = (say) => {
  const d = new Drafter(37);
  // Trackpad with a zone on its right edge.
  const pad: Point[] = [[14, 34], [136, 34], [136, 108], [14, 108], [14, 34]];
  d.area(pad);
  d.contour(pad);
  const zone: Point[] = [[120, 44], [132, 44], [132, 98], [120, 98], [120, 44]];
  d.line(zone, 'fine', 0.5, 0.35);
  d.hatch(zone.slice(1), 4, 0.8, 0.4);
  d.pointer([106, 92], [106, 50], 0, 1);
  d.text([75, 126], 'trackpad', 'small', 0.4);
  d.wait(0.3).box([204, 48], 176, 46, 'MultitouchSupport', { tone: 'outside' });
  d.wait(0.25).box([222, 146], 140, 46, say('Swift input', 'entrada Swift'), { tone: 'service' });
  d.wait(0.2).box([18, 146], 130, 46, say('Rust engine', 'motor Rust'), { tone: 'service' });
  d.wait(0.2).box([406, 146], 56, 46, 'JSON', { tone: 'data' });
  d.wait(0.2).box([222, 240], 140, 46, say('Swift actions', 'acciones Swift'), { tone: 'service' });
  d.wait(0.2);
  [say('volume · light', 'volumen · brillo'), say('keys', 'teclas'), say('windows', 'ventanas')].forEach((output, i) => {
    d.box([[96, 262, 366][i], 332], [148, 86, 96][i], 36, output, { shade: false });
    d.wait(0.2);
  });
  d.wait(0.2);
  d.arrow([[138, 71], [194, 71]], { flow: true });
  d.arrow([[292, 96], [292, 136]], { flow: true });
  d.arrow([[150, 169], [212, 169]], { both: true, flow: true });
  d.arrow([[396, 169], [365, 169]]);
  d.arrow([[292, 194], [292, 230]], { flow: true });
  d.arrow([[250, 288], [180, 329]], { flow: true });
  d.arrow([[298, 288], [304, 329]]);
  d.arrow([[340, 288], [406, 329]]);
  d.note([204, 28], say('private macOS API', 'API privada de macOS'));
  d.note([404, 216], say('zones', 'zonas'), 'note', -0.05, d.clock + 0.2);
  d.note([18, 222], say('if it fails, events', 'si falla, los eventos'), 'note', -0.05, d.clock + 0.3);
  d.note([18, 246], say('pass through', 'siguen su curso'), 'note', -0.05, d.clock + 0.4);
  return finish(d, 470, 380, say(
    'Slidewise architecture. Finger positions come from the trackpad through MultitouchSupport, a private macOS framework. Swift receives them, reads the zones from a JSON file, and passes them to a gesture engine in Rust. Recognized gestures become Swift actions: volume and brightness, keys, or windows. If the engine fails, events pass through unchanged.',
    'Arquitectura de Slidewise. Las posiciones de los dedos llegan del trackpad mediante MultitouchSupport, un framework privado de macOS. Swift las recibe, lee las zonas de un archivo JSON y las pasa a un motor de gestos en Rust. Los gestos reconocidos se convierten en acciones de Swift: volumen y brillo, teclas o ventanas. Si el motor falla, los eventos siguen su curso sin cambios.',
  ));
};

const ythread: Sketcher = (say) => {
  const d = new Drafter(41);
  d.box([24, 46], 112, 44, say('Today', 'Hoy'));
  d.wait(0.2).box([170, 46], 112, 44, 'Agenda');
  d.wait(0.2).box([316, 46], 124, 44, say('Reminders', 'Avisos'));
  d.wait(0.25).box([116, 150], 188, 46, say('state in memory', 'estado en memoria'));
  d.wait(0.25).cylinder([350, 142], 112, 62, say('welcome', 'bienvenida'));
  d.wait(0.2).box([24, 246], 150, 46, 'CustomPainter');
  d.wait(0.2).box([244, 328], 92, 38, 'Android', { shade: false });
  d.wait(0.2).box([362, 328], 92, 38, 'iOS', { shade: false });
  d.wait(0.2);
  d.arrow([[80, 92], [148, 140]], { both: true, flow: true });
  d.arrow([[226, 92], [214, 140]], { both: true, flow: true });
  d.arrow([[378, 92], [280, 140]], { both: true, flow: true });
  d.arrow([[306, 173], [346, 173]]);
  d.arrow([[158, 198], [112, 236]], { flow: true });
  d.arrow([[290, 282], [290, 318]]);
  d.arrow([[408, 282], [408, 318]]);
  // The thread that the painter draws: a loop is something still to do.
  d.path('M14 344C52 344 92 348 112 338C132 326 122 304 106 308C90 312 96 340 122 344C150 348 182 344 214 344', 'line', d.clock, 0.9);
  d.note([244, 268], say('one Dart codebase', 'un solo código en Dart'), 'note', -0.02, d.clock + 0.2);
  d.note([312, 228], say('all it saves so far', 'lo único que guarda'), 'note', -0.02, d.clock + 0.3);
  d.note([14, 372], say('thread and snail', 'hilo y caracol'), 'note', -0.02, d.clock + 0.4);
  d.note([10, 150], say('no network', 'sin red'), 'note', -0.05, d.clock + 0.5);
  return finish(d, 470, 380, say(
    'yThread architecture. Three Flutter screens, Today, Agenda, and Reminders, read and change one state kept in memory. A CustomPainter draws the thread and the snail from that state. The only thing stored on the phone so far is that the welcome was seen. One Dart codebase builds the Android and iOS apps, and the app does not use the network.',
    'Arquitectura de yThread. Tres pantallas de Flutter, Hoy, Agenda y Avisos, leen y cambian un solo estado en memoria. Un CustomPainter dibuja el hilo y el caracol a partir de ese estado. Por ahora, lo único que se guarda en el teléfono es que ya se vio la bienvenida. Un solo código en Dart genera las apps de Android y iOS, y la app no usa la red.',
  ));
};

const coffee: Sketcher = (say) => {
  const d = new Drafter(33);
  d.box([22, 40], 84, 46, say('client', 'cliente'));
  d.wait(0.25).box([164, 40], 136, 46, 'routers', { tone: 'service' });
  d.wait(0.2).box([164, 122], 136, 46, 'services', { tone: 'service' });
  d.wait(0.2).box([164, 204], 136, 46, 'repositories', { tone: 'service' });
  d.wait(0.2).cylinder([170, 292], 124, 74, 'PostgreSQL');
  d.wait(0.2).box([360, 40], 86, 46, 'Firebase', { tone: 'outside' });
  d.wait(0.15).box([360, 122], 86, 46, 'Groq', { tone: 'ai' });
  d.wait(0.2);
  d.arrow([[108, 63], [154, 63]], { flow: true });
  d.arrow([[232, 88], [232, 113]], { flow: true });
  d.arrow([[232, 170], [232, 195]], { flow: true });
  d.arrow([[232, 252], [232, 288]], { flow: true });
  d.arrow([[302, 63], [350, 63]]);
  d.arrow([[302, 145], [350, 145]]);
  d.note([314, 26], say('sign-in', 'acceso'));
  d.note([356, 194], say('assistant', 'asistente'));
  [say('catalog', 'catálogo'), say('carts', 'carritos'), say('orders', 'pedidos')].forEach((text, i) =>
    d.note([18, 122 + i * 25], `– ${text}`, 'note', -0.05, d.clock + i * 0.15));
  d.note([318, 256], say('checkout:', 'al pagar:'), 'note', -0.05, d.clock + 0.4);
  d.note([318, 280], say('one query for', 'una consulta,'), 'note', -0.05, d.clock + 0.5);
  d.note([318, 304], say('every product', 'todo el pedido'), 'note', -0.05, d.clock + 0.6);
  d.pointer([312, 268], [242, 270], 10, d.clock + 0.8);
  return finish(d, 460, 380, say(
    'The Casa Coffee API architecture. A client calls FastAPI routers, which pass through services and repositories to PostgreSQL. Firebase handles sign-in and Groq powers the assistant. Checkout loads every product in the order with one query.',
    'Arquitectura de The Casa Coffee API. Un cliente llama a los routers de FastAPI, que pasan por servicios y repositorios hasta PostgreSQL. Firebase gestiona el acceso y Groq da servicio al asistente. Al pagar, una sola consulta carga todos los productos del pedido.',
  ));
};

const sentinel: Sketcher = (say) => {
  const d = new Drafter(45);
  d.box([22, 40], 76, 46, 'React');
  const api = d.wait(0.2).box([152, 40], 96, 46, 'FastAPI', { tone: 'service' });
  const queue = d.wait(0.25).cylinder([142, 136], 116, 78, 'PostgreSQL');
  const worker = d.wait(0.25).box([330, 152], 100, 46, 'worker', { tone: 'service' });
  const target = d.wait(0.2).box([310, 40], 140, 46, say('API under test', 'API a probar'), { tone: 'outside' });
  const checks = d.wait(0.2).box([14, 262], 236, 42, say('assertions + baselines', 'aserciones + referencias'), { tone: 'check' });
  const tempo = d.wait(0.2).cylinder([336, 268], 88, 66, 'Tempo');
  for (let i = 0; i < 3; i++) {
    const x = 50 + i * 62;
    d.line([[x, 330], [x + 36, 330], [x + 36, 358], [x, 358], [x, 330]], 'line', d.clock + 0.3 + i * 0.15, 0.3);
  }
  d.wait(0.2);
  d.arrow([[100, 63], [142, 63]], { flow: true });
  d.arrow([[200, 88], [200, 132]], { both: true, flow: true });
  d.arrow([[261, 175], [320, 175]], { both: true, flow: true });
  d.arrow([[380, 142], [380, 90]], { flow: true });
  d.arrow([[348, 200], [348, 240], [290, 240], [290, 284], [253, 284]], { flow: true });
  d.arrow([[394, 200], [394, 264]], { dashed: true });
  d.note([20, 170], say('durable', 'cola de'), 'note', -0.05);
  d.note([20, 194], say('job queue', 'trabajos'), 'note', -0.05);
  d.pointer([106, 184], [138, 180], -8, d.clock + 0.3);
  d.note([404, 236], say('traces', 'trazas'), 'note', -0.05, d.clock + 0.3);
  d.note([290, 352], say('traces never', 'las trazas no'), 'note', -0.03, d.clock + 0.5);
  d.note([290, 374], say('set the verdict', 'cambian el veredicto'), 'note', -0.03, d.clock + 0.6);

  // One job: queued, sent to the API, checked, and marked result by result.
  d.startRun();
  d.send([[100, 63], [142, 63]], api).send([[200, 88], [200, 132]], queue).send([[261, 175], [320, 175]], worker);
  d.send([[380, 142], [380, 90]], target).send([[380, 90], [380, 142]], worker);
  const evaluated = d.clock;
  d.send([[394, 200], [394, 264]], tempo);
  d.clock = evaluated;
  d.send([[348, 200], [348, 240], [290, 240], [290, 284], [253, 284]], checks);
  d.wait(0.2).tick([61, 340]);
  d.wait(0.4).tick([123, 340]);
  d.wait(0.4).cross([187, 339], d.clock, 'line fail');
  return finish(d, 470, 380, say(
    'Sentinel architecture. A React client calls FastAPI, which stores work in a durable PostgreSQL queue. A worker sends requests to the API under test and evaluates responses against assertions and baselines. Its OpenTelemetry traces go to Tempo and never change the verdict.',
    'Arquitectura de Sentinel. Un cliente React llama a FastAPI, que guarda el trabajo en una cola durable de PostgreSQL. Un worker envía solicitudes a la API a probar y evalúa las respuestas con aserciones y referencias. Sus trazas de OpenTelemetry van a Tempo y nunca cambian el veredicto.',
  ));
};

const harness: Sketcher = (say) => {
  const d = new Drafter(57);
  d.box([22, 44], 84, 52, '');
  d.line([[36, 60], [46, 69], [36, 78]], 'line', 0.5, 0.25);
  d.line([[52, 80], [68, 80]], 'line', 0.7, 0.15);
  d.wait(0.25).box([164, 47], 98, 46, 'FastAPI', { tone: 'service' });
  d.wait(0.25).box([128, 150], 170, 60, say('agent runtime', 'agente'), { tone: 'ai' });
  d.wait(0.25).box([346, 157], 96, 46, 'llama.cpp', { tone: 'ai' });
  d.wait(0.25);
  d.region([22, 270], 420, 88, say('read-only tools', 'herramientas de solo lectura'));
  d.wait(0.2).box([28, 294], 138, 44, say('service health', 'servicios'), { shade: false });
  d.wait(0.12).box([178, 294], 112, 44, say('recent logs', 'logs'), { shade: false });
  d.wait(0.12).box([302, 294], 126, 44, say('incidents', 'incidentes'), { shade: false });
  d.wait(0.2);
  d.arrow([[108, 70], [154, 70]], { flow: true });
  d.arrow([[212, 95], [212, 141]], { flow: true });
  d.arrow([[300, 180], [336, 180]], { both: true, flow: true });
  d.arrow([[212, 212], [212, 268]], { both: true, flow: true });
  d.note([22, 118], say('client', 'cliente'));
  [say('autonomous', 'autónomo'), say('guided', 'guiado'), say('deterministic', 'determinista')].forEach((text, i) =>
    d.note([318, 40 + i * 25], `– ${text}`, 'note', -0.05, d.clock + i * 0.15));
  d.pointer([312, 76], [274, 140], 12, d.clock + 0.5);
  d.note([236, 246], say('sample data only', 'solo datos de ejemplo'), 'note', -0.03, d.clock + 0.4);
  return finish(d, 460, 380, say(
    'Local Agent Harness architecture. A client calls FastAPI, which runs the agent. The agent uses a local llama.cpp server and read-only tools for service health, recent logs, and incidents. The tools return sample data. The agent can run in autonomous, guided, or deterministic mode.',
    'Arquitectura de Local Agent Harness. Un cliente llama a FastAPI, que ejecuta el agente. El agente usa un servidor local de llama.cpp y herramientas de solo lectura para servicios, logs e incidentes. Las herramientas devuelven datos de ejemplo. El agente puede ejecutarse en modo autónomo, guiado o determinista.',
  ));
};

const factory: Sketcher = (say) => {
  const d = new Drafter(69);
  d.page([20, 34], 52, 62);
  d.text([46, 114], 'issue', 'small');
  const planner = d.wait(0.25).box([130, 42], 96, 46, 'planner', { tone: 'ai' });
  const coder = d.wait(0.25).box([290, 42], 86, 46, 'coder', { tone: 'ai' });
  d.wait(0.3);
  d.region([158, 160], 232, 92, say('Docker, no network', 'Docker, sin red'));
  const tests = d.wait(0.2).box([198, 184], 170, 46, say('independent tests', 'pruebas externas'), { tone: 'check' });
  const inspector = d.wait(0.3).box([222, 306], 120, 46, 'inspector', { tone: 'service' });
  d.wait(0.2);
  d.arrow([[74, 65], [120, 65]], { flow: true });
  d.arrow([[228, 65], [280, 65]], { flow: true });
  d.arrow([[356, 90], [356, 174]], { flow: true });
  d.arrow([[370, 207], [426, 207], [426, 65], [380, 65]], { flow: true });
  d.arrow([[282, 232], [282, 296]], { flow: true });
  d.note([398, 252], say('retry', 'reintento'), 'note', -0.05, d.clock + 0.2);
  d.note([18, 176], say('local models', 'modelos locales'), 'note', -0.05, d.clock + 0.2);
  d.note([18, 200], say('propose,', 'proponen,'), 'note', -0.05, d.clock + 0.3);
  d.note([18, 224], say('tests decide', 'pruebas deciden'), 'note', -0.05, d.clock + 0.4);
  d.note([24, 326], say('every attempt', 'cada intento'), 'note', -0.05, d.clock + 0.5);
  d.note([24, 350], say('is recorded', 'queda registrado'), 'note', -0.05, d.clock + 0.6);
  d.pointer([158, 326], [210, 328], -8, d.clock + 0.8);

  // One issue: the first change fails its tests, the second passes and is recorded.
  d.startRun();
  d.send([[74, 65], [120, 65]], planner).send([[228, 65], [280, 65]], coder);
  d.send([[356, 90], [356, 174]]).light(tests, 'fail').cross([406, 218], d.clock, 'line fail');
  d.wait(0.4).send([[370, 207], [426, 207], [426, 65], [380, 65]], coder, 'fail');
  d.wait(0.2).send([[356, 90], [356, 174]], tests).tick([294, 272]);
  d.wait(0.3).send([[282, 232], [282, 296]], inspector);
  return finish(d, 470, 380, say(
    'Agentic Factory workflow. An issue goes to a planner and then to a coder, both using local models. Independent tests run in Docker without network access. A failure returns to the coder for another attempt, and the inspector records the results.',
    'Flujo de Agentic Factory. Un issue pasa por un planner y luego por un coder, ambos con modelos locales. Las pruebas independientes corren en Docker sin red. Un fallo vuelve al coder para otro intento y el inspector registra los resultados.',
  ));
};

const kern: Sketcher = (say) => {
  const d = new Drafter(81);
  d.box([12, 116], 122, 50, say('MCP client', 'cliente MCP'));
  d.wait(0.25).box([194, 108], 98, 66, 'Kern MCP', { tone: 'service' });
  d.wait(0.3);
  d.region([336, 46], 126, 206, say('Linux host', 'equipo Linux'));
  ['CPU · RAM', say('processes', 'procesos'), say('sensors', 'sensores'), 'systemd'].forEach((unit, i) => {
    d.box([346, 60 + i * 46], 106, 36, unit, { shade: false });
    d.wait(0.14);
  });
  d.wait(0.2).box([184, 280], 112, 46, 'llama.cpp', { tone: 'ai' });
  d.wait(0.3);
  d.arrow([[136, 141], [184, 141]], { both: true, flow: true });
  d.arrow([[294, 141], [333, 141]], { flow: true });
  d.arrow([[240, 176], [240, 270]], { dashed: true });
  d.note([140, 98], 'stdio');
  d.note([208, 36], say('read-only', 'solo lectura'));
  d.pointer([290, 48], [312, 132], -14, d.clock + 0.3);
  d.note([252, 232], say('optional', 'opcional'), 'note', -0.05, d.clock + 0.3);
  d.note([20, 218], say('"which services', '«¿qué servicios'), 'note', -0.05, d.clock + 0.4);
  d.note([20, 242], say('are failing?"', 'están fallando?»'), 'note', -0.05, d.clock + 0.5);
  d.pointer([72, 200], [74, 172], 6, d.clock + 0.7);
  return finish(d, 470, 380, say(
    'Kern MCP architecture. An MCP client connects over stdio. Kern MCP reads CPU, memory, processes, temperature sensors, and systemd services from a Linux host. A llama.cpp integration is optional.',
    'Arquitectura de Kern MCP. Un cliente MCP se conecta por stdio. Kern MCP lee CPU, memoria, procesos, sensores de temperatura y servicios de systemd de un equipo Linux. La integración con llama.cpp es opcional.',
  ));
};

const forest: Sketcher = (say) => {
  const d = new Drafter(93);
  d.page([20, 40], 92, 104, 0);
  d.path('M64 132C60 116 74 108 66 92C62 84 54 82 50 78M66 96C72 86 82 88 88 80', 'line', 0.4, 0.5);
  d.path('M36 78q-4 -12 10 -14q6 -10 18 -4q10 -6 14 4M74 80q2 -10 12 -8q12 -2 10 8q-6 8 -18 4zM36 78q12 8 26 2', 'line', 0.7, 0.6);
  d.wait(0.4).box([176, 68], 114, 48, say('extractor', 'extractor'), { tone: 'service' });
  d.wait(0.3);
  for (let i = 0; i < 42; i++) {
    const [column, row] = [i % 7, Math.floor(i / 7)];
    const x = 350 + column * 13 + ((i * 5) % 7);
    const y = 54 + row * 14 + ((i * 3) % 6);
    d.path(`M${x} ${y}h.1`, 'dot', d.clock + ((i * 11) % 42) * 0.018, 0.1);
  }
  d.wait(0.3);
  const plate = (x: number, y: number, at: number) => {
    const corners: Point[] = [[x, y], [x + 150, y - 24], [x + 210, y + 8], [x + 60, y + 34]];
    d.area(corners, 'face', at);
    d.contour([...corners, corners[0]], at, 0.5);
  };
  plate(196, 292, d.clock);
  plate(196, 262, d.clock + 0.3);
  plate(196, 232, d.clock + 0.6);
  d.hatch([[196, 232], [346, 208], [406, 240], [256, 266]], 9, d.clock + 0.9, 0.8);
  d.wait(0.4);
  d.arrow([[114, 92], [166, 92]], { flow: true });
  d.arrow([[292, 92], [342, 92]], { flow: true });
  d.arrow([[394, 142], [394, 196]], { flow: true });
  d.text([66, 164], say('artwork', 'ilustración'), 'small');
  d.text([233, 136], 'Python', 'small');
  d.text([398, 34], say('points', 'puntos'), 'small');
  d.note([28, 250], say('cached Canvas', 'capas Canvas'), 'note', -0.05, d.clock + 0.3);
  d.note([28, 274], say('layers', 'en caché'), 'note', -0.05, d.clock + 0.4);
  d.pointer([146, 262], [188, 262], -8, d.clock + 0.6);
  d.note([28, 362], say('no full redraw per frame', 'sin redibujar todo en cada cuadro'), 'note', -0.02, d.clock + 0.6);
  return finish(d, 470, 380, say(
    'Living Forest rendering. A Python extractor turns the artwork into points. The browser paints them into cached Canvas layers, so it does not redraw every point on each frame.',
    'Renderizado de Bosque vivo. Un extractor en Python convierte la ilustración en puntos. El navegador los pinta en capas de Canvas en caché y evita redibujar cada punto en cada cuadro.',
  ));
};

const projects: Record<ProjectId, Sketcher> = { caseLens, slidewise, ythread, coffee, sentinel, harness, factory, kern, forest };

export const projectSketch = (id: ProjectId, language: Language): Drawing => projects[id](speaker(language));

/** Three details from the IBICARE work, in the order of `experienceHighlights`. */
const details: Sketcher[] = [
  (say) => {
    const d = new Drafter(105);
    d.region([108, 44], 124, 84, 'CI/CD');
    d.wait(0.2).box([124, 64], 94, 46, 'MLflow', { tone: 'check' });
    d.wait(0.3);
    d.note([4, 82], 'prompt');
    d.arrow([[66, 87], [112, 87]], { flow: true });
    d.arrow([[220, 76], [262, 56]], { flow: true });
    d.arrow([[220, 100], [262, 122]]);
    d.tick([270, 48], d.clock + 0.3);
    d.cross([270, 118], d.clock + 0.3, 'line fail');
    return finish(d, 300, 160, say('A prompt passes through an MLflow check in CI/CD before deployment.', 'Un prompt pasa por una prueba de MLflow en CI/CD antes del despliegue.'));
  },
  (say) => {
    const d = new Drafter(117);
    d.box([12, 56], 78, 48, 'Neuroa', { tone: 'ai' });
    d.wait(0.2).box([178, 56], 116, 48, say('external API', 'API externa'), { tone: 'outside' });
    d.wait(0.3);
    d.arrow([[92, 82], [168, 82]], { flow: true });
    d.note([112, 62], 'GET', 'note', 0);
    d.line([[106, 66], [150, 56]], 'line', d.clock + 0.5, 0.25);
    d.note([104, 106], 'POST', 'note strong', 0, d.clock + 0.8);
    return finish(d, 300, 160, say('Neuroa calls an external API. The method GET is crossed out and replaced with POST.', 'Neuroa llama a una API externa. El método GET está tachado y se reemplaza por POST.'));
  },
  (say) => {
    const d = new Drafter(129);
    [say('user', 'usuario'), 'admin', say('health pro', 'salud')].forEach((role, i) => {
      const y = 36 + i * 46;
      d.path(`M10 ${y - 5}a5 5 0 1 0 10 0a5 5 0 1 0 -10 0M6 ${y + 11}q9 -14 18 0`, 'line', i * 0.15, 0.4);
      d.note([32, y], role, 'note', 0, 0.2 + i * 0.15);
      d.line([[120, y], [140, 82]], 'fine', 0.7 + i * 0.12, 0.3);
    });
    d.wait(0.7).box([150, 58], 62, 48, say('role', 'rol'), { tone: 'check' });
    d.wait(0.3);
    d.arrow([[214, 74], [244, 54]], { flow: true });
    d.arrow([[214, 92], [244, 114]], { flow: true });
    d.note([250, 50], 'app', 'note', 0);
    d.note([242, 130], 'Neuroa', 'note', 0);
    return finish(d, 300, 160, say('Users, administrators, and health professionals pass a role check before reaching the app or Neuroa.', 'Usuarios, administradores y profesionales de salud pasan por una validación de rol antes de llegar a la app o a Neuroa.'));
  },
];

export const experienceSketches = (language: Language): Drawing[] => details.map((sketch) => sketch(speaker(language)));
