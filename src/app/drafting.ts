/**
 * A small drafting kit. Each call records pencil marks with the moment they
 * should be drawn, so a diagram and its construction order are one description.
 */
export type Point = readonly [number, number];

/** Pencil colors, each with one meaning in every drawing. Everything else is white. */
export type Tone = 'ai' | 'data' | 'check' | 'service' | 'outside';

export interface Mark {
  kind: 'stroke' | 'fill' | 'text' | 'cursor' | 'pencil';
  /** Visual role, used as a CSS class. */
  role: string;
  tone?: Tone;
  /** Seconds after the drawing starts. */
  at: number;
  /** Seconds the mark takes to appear. */
  lasts: number;
  d?: string;
  text?: string;
  transform?: string;
  /** Parts of the system this mark belongs to. A link belongs to both of its ends. */
  parts?: string[];
  /** Belongs to the demonstration that plays once after the drawing is finished. */
  run?: boolean;
  /** Length of a token's route, in drawing units. */
  route?: number;
}

/** Area of a drawing that can be selected, in drawing units. */
export interface Hotspot {
  part: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Drawing {
  width: number;
  height: number;
  description: string;
  marks: Mark[];
  hotspots?: Hotspot[];
}

export interface Block {
  /** Point on the front face: u runs left to right, v runs bottom to top. */
  face(u: number, v: number): Point;
  /** Closed path around the block, used to light it up. */
  outline: string;
}

/** Crosshair centered on the origin, 38 units wide. */
export const crosshair = 'M-19 0H-5M5 0H19M0-19V-5M0 5V19M-9 0a9 9 0 1 0 18 0a9 9 0 1 0-18 0';

/** Oblique projection shared by every solid in the hero. */
const slope = -0.22;
const receding: Point = [-0.86, -0.5];

const round = (value: number) => Math.round(value * 10) / 10;
const pair = ([x, y]: Point) => `${round(x)} ${round(y)}`;
const closed = (points: Point[]) => `M${points.map(pair).join('L')}Z`;
const open = (points: Point[]) => `M${points.map(pair).join('L')}`;
const distance = (a: Point, b: Point) => Math.hypot(b[0] - a[0], b[1] - a[1]);

/** Approximate width of handwriting, in ems of Architects Daughter. */
function handWidth(text: string): number {
  return [...text].reduce((sum, letter) => {
    if (/[iíl1I.:,j!¡]/.test(letter)) return sum + 0.16;
    if (/[t –]/.test(letter)) return sum + 0.39;
    if (/[mwMW]/.test(letter)) return sum + 0.84;
    return sum + (/[A-Z0-9]/.test(letter) ? 0.65 : 0.53);
  }, 0);
}

/** Size and spacing of the handwritten roles, matching sketch.scss. */
const lettering = (role: string) => {
  if (role.includes('stamp')) return { size: 18, spacing: 0.06 };
  if (role.includes('splash')) return { size: 46, spacing: 0 };
  return { size: 17, spacing: 0 };
};
export const noteWidth = (text: string) => handWidth(text) * lettering('note').size;

/** Main contour of a block, which a crosshair can follow. */
interface Outline {
  at: number;
  lasts: number;
  d: string;
  from: Point;
  to: Point;
}

export class Drafter {
  readonly marks: Mark[] = [];
  readonly hotspots: Hotspot[] = [];
  clock = 0;
  /** Pencil color of the marks that follow. A block's own tone applies only to that block. */
  tone?: Tone;
  private parts?: string[];
  private running = false;
  private readonly outlines: Outline[] = [];
  /** Pencil in use: where its tip is and when it is free. */
  private held?: { free: number; point: Point };
  /** Movements of the pencils, kept apart so they are drawn over everything else. */
  readonly pencils: Mark[] = [];
  private seed: number;

  constructor(seed = 7) {
    this.seed = seed;
  }

  /** Assigns the marks that follow to these parts. Call without parts to stop. */
  belongsTo(...parts: string[]): this {
    this.parts = parts.length ? parts : undefined;
    return this;
  }

  /**
   * Picks up a pencil near a point. Until `putDown`, it makes every line and note
   * one after another, in the order of the calls and ignoring their own times.
   */
  pickUp([x, y]: Point, at = this.clock): this {
    const from: Point = [x + 34, y + 26];
    this.held = { free: at + 0.3, point: [x, y] };
    this.pencils.push({ kind: 'pencil', role: 'arriving', at, lasts: 0.3, d: open([from, [x, y]]) });
    return this;
  }

  putDown(): this {
    if (!this.held) return this;
    const { free, point: [x, y] } = this.held;
    this.pencils.push({ kind: 'pencil', role: 'leaving', at: free, lasts: 0.45, d: open([[x, y], [x + 30, y + 22]]) });
    this.held = undefined;
    this.clock = free;
    return this;
  }

  /** Moves the clock forward. */
  wait(seconds: number): this {
    this.clock += seconds;
    return this;
  }

  /** Continuous line through the points, with the slight bow of a hand-held pencil. */
  line(points: Point[], role = 'line', at = this.clock, lasts?: number): number {
    const length = points.slice(1).reduce((sum, point, i) => sum + distance(points[i], point), 0);
    const time = lasts ?? Math.min(0.85, Math.max(0.22, length / 420));
    this.add({ kind: 'stroke', role, at, lasts: time, d: this.wobble(points) });
    return at + time;
  }

  /** Contour of a block: a line that one of the crew's crosshairs follows. */
  contour(points: Point[], at = this.clock, lasts = 0.55): void {
    this.line(points, 'line', at, lasts);
    this.follow(points[0], points[points.length - 1], at, lasts);
  }

  /** Dashed construction guide. Guides fade in because their dashes are fixed. */
  guide(points: Point[], at = this.clock): void {
    this.add({ kind: 'fill', role: 'guide', at, lasts: 0.7, d: this.wobble(points) });
  }

  path(d: string, role = 'line', at = this.clock, lasts = 0.5): void {
    this.add({ kind: 'stroke', role, at, lasts, d });
  }

  area(points: Point[], role = 'face', at = this.clock): void {
    this.add({ kind: 'fill', role, at, lasts: 0.4, d: closed(points) });
  }

  text([x, y]: Point, text: string, role = 'label', at = this.clock, matrix = '1 0 0 1'): void {
    this.add({
      kind: 'text',
      role,
      at,
      lasts: Math.min(0.8, 0.25 + text.length * 0.025),
      text,
      transform: `matrix(${matrix} ${round(x)} ${round(y)})`,
    });
  }

  /** Handwritten annotation, tilted like a note in a sketchbook margin. */
  note(at: Point, text: string, role = 'note', tilt = -0.05, time = this.clock): void {
    this.text(at, text, role, time, `1 ${tilt} ${-tilt} 1`);
  }

  /** Pencil shading: one zigzag stroke that stays inside a convex face. */
  hatch(face: Point[], gap = 5, at = this.clock, lasts = 0.8): void {
    const normal: Point = [Math.SQRT1_2, Math.SQRT1_2];
    const depth = ([x, y]: Point) => x * normal[0] + y * normal[1];
    const depths = face.map(depth);
    const zigzag: Point[] = [];
    let flip = false;
    for (let level = Math.min(...depths) + gap; level < Math.max(...depths) - 1; level += gap) {
      const ends: Point[] = [];
      face.forEach((a, i) => {
        const b = face[(i + 1) % face.length];
        const [from, to] = [depth(a) - level, depth(b) - level];
        if (from < 0 === to < 0) return;
        const t = from / (from - to);
        ends.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
      });
      if (ends.length !== 2) continue;
      ends.sort((a, b) => a[0] - b[0]);
      zigzag.push(...(flip ? ends.reverse() : ends));
      flip = !flip;
    }
    if (zigzag.length > 1) {
      this.add({ kind: 'stroke', role: 'hatch', at, lasts, d: `M${zigzag.map(pair).join('L')}` });
    }
  }

  /**
   * Solid block in oblique projection. `origin` is the front face's lower left corner.
   * With `trace`, a crosshair comes from that point to draw the front face.
   */
  solid(origin: Point, width: number, height: number, depth: number, title: string, options: { size?: string; dims?: 'left' | 'right'; trace?: Point; tone?: Tone } = {}): Block {
    const start = this.clock;
    const previous = this.tone;
    this.tone = options.tone ?? previous;
    const face = (u: number, v: number): Point => [origin[0] + width * u, origin[1] + width * u * slope - height * v];
    const back = ([x, y]: Point): Point => [x + receding[0] * depth, y + receding[1] * depth];
    const [bl, br, tr, tl] = [face(0, 0), face(1, 0), face(1, 1), face(0, 1)];
    const side = [bl, tl, back(tl), back(bl)];
    const top = [tl, tr, back(tr), back(tl)];

    this.area([bl, br, tr, back(tr), back(tl), back(bl)], 'face', start + 0.1);
    const outline = [bl, br, tr, tl, bl];
    const pace = options.trace ? 0.95 : 0.75;
    if (options.trace) this.trace(options.trace, outline, start, pace);
    this.line(outline, 'line', start, pace);
    this.line([bl, back(bl), back(tl), tl], 'line', start + 0.35, 0.5);
    this.line([back(tl), back(tr), tr], 'line', start + 0.55, 0.45);
    this.hatch(side, 5, start + 0.75, 0.8);
    this.hatch(top, 5, start + 0.95, 0.8);
    this.text(face(0.5, 0.5), title, `title ${options.size ?? ''}`.trim(), start + 0.6, `1 ${slope} 0 1`);
    this.tone = previous;

    if (this.parts?.length === 1) {
      const [x, y] = [back(bl)[0], back(tr)[1]];
      this.hotspots.push({ part: this.parts[0], x: round(x), y: round(y), width: round(br[0] - x), height: round(bl[1] - y) });
    }

    if (options.dims) {
      const lift = ([x, y]: Point): Point => [x, y - 17];
      const shift = ([x, y]: Point, by: number): Point => [x + by, y];
      this.dimension(lift(back(tl)), lift(back(tr)), `${width}`, start + 1.5);
      if (options.dims === 'left') this.dimension(shift(back(tl), -19), shift(back(bl), -19), `${height}`, start + 1.65, -1);
      if (options.dims === 'right') this.dimension(shift(tr, 19), shift(br, 19), `${height}`, start + 1.65);
    }
    return { face, outline: closed([bl, br, tr, back(tr), back(tl), back(bl)]) };
  }

  /** Flat component box with a shaded edge, for diagrams that need upright labels. */
  box([x, y]: Point, width: number, height: number, title: string, options: { role?: string; shade?: boolean; tone?: Tone } = {}): Block {
    const start = this.clock;
    const previous = this.tone;
    this.tone = options.tone ?? previous;
    const edge = 7;
    const outline: Point[] = [[x, y], [x + width, y], [x + width, y + height], [x, y + height], [x, y]];
    if (options.shade !== false) {
      const left: Point[] = [[x, y + height], [x, y], [x - edge, y - edge], [x - edge, y + height - edge]];
      const top: Point[] = [[x, y], [x + width, y], [x + width - edge, y - edge], [x - edge, y - edge]];
      this.area([...left, ...top], 'face', start + 0.1);
      this.line([[x, y + height], [x - edge, y + height - edge], [x - edge, y - edge], [x + width - edge, y - edge], [x + width, y]], 'fine', start + 0.3, 0.45);
      this.line([[x - edge, y - edge], [x, y]], 'fine', start + 0.6, 0.15);
      this.hatch(left, 3.6, start + 0.55, 0.45);
      this.hatch(top, 3.6, start + 0.65, 0.5);
    }
    this.area(outline, 'face', start + 0.1);
    this.contour(outline, start);
    this.text([x + width / 2, y + height / 2 + 1], title, options.role ?? 'label', start + 0.35);
    this.tone = previous;
    return { face: (u, v) => [x + width * u, y + height * (1 - v)], outline: closed(outline) };
  }

  /** Data store, always in the data color. */
  cylinder([x, y]: Point, width: number, height: number, title: string): Block {
    const start = this.clock;
    const previous = this.tone;
    this.tone = 'data';
    const r = round(width / 2);
    const lip = round(Math.min(12, height / 5));
    const [bottom, right] = [round(y + height), round(x + width)];
    const body = `M${x} ${y + lip}A${r} ${lip} 0 0 1 ${right} ${y + lip}V${bottom - lip}A${r} ${lip} 0 0 1 ${x} ${bottom - lip}Z`;
    this.add({ kind: 'fill', role: 'face', at: start + 0.1, lasts: 0.4, d: body });
    this.path(`M${x} ${y + lip}A${r} ${lip} 0 0 1 ${right} ${y + lip}A${r} ${lip} 0 0 1 ${x} ${y + lip}`, 'line', start, 0.45);
    this.path(`M${x} ${y + lip}V${bottom - lip}A${r} ${lip} 0 0 0 ${right} ${bottom - lip}V${y + lip}`, 'line', start + 0.25, 0.5);
    this.follow([x, y + lip], [right, y + lip], start + 0.25, 0.5);
    this.text([x + width / 2, y + height / 2 + lip / 2 + 1], title, 'label', start + 0.45);
    this.tone = previous;
    return { face: (u, v) => [x + width * u, y + height * (1 - v)], outline: body };
  }

  /** Sheet of paper with a folded corner and lines of text. */
  page([x, y]: Point, width: number, height: number, lines = 4): Block {
    const start = this.clock;
    const fold = 12;
    const sheet: Point[] = [[x, y], [x + width - fold, y], [x + width, y + fold], [x + width, y + height], [x, y + height]];
    this.area(sheet, 'face', start);
    this.contour([[x + width - fold, y], [x, y], [x, y + height], [x + width, y + height], [x + width, y + fold], [x + width - fold, y], [x + width - fold, y + fold], [x + width, y + fold]], start, 0.6);
    for (let i = 0; i < lines; i++) {
      const row = y + fold + 9 + (i * (height - fold - 16)) / lines;
      this.line([[x + 8, row], [x + width - (i % 2 ? 18 : 9), row]], 'fine', start + 0.4 + i * 0.08, 0.2);
    }
    return { face: (u, v) => [x + width * u, y + height * (1 - v)], outline: closed(sheet) };
  }

  /** Dashed boundary around related parts, with a handwritten caption on its upper edge. */
  region([x, y]: Point, width: number, height: number, caption: string): void {
    this.guide([[x, y], [x + width, y], [x + width, y + height], [x, y + height], [x, y]]);
    this.note([x + 2, y - 8], caption, 'note', 0, this.clock + 0.2);
  }

  /** Connection with a drawn head. `flow` adds the pulse that travels along finished links. */
  arrow(points: Point[], options: { both?: boolean; flow?: boolean; dashed?: boolean } = {}): void {
    const start = this.clock;
    let end = start + 0.4;
    if (options.dashed) this.guide(points, start);
    else end = this.line(points, 'link', start);
    this.head(points[points.length - 2], points[points.length - 1], end - 0.08);
    if (options.both) this.head(points[1], points[0], end - 0.08);
    if (options.flow) {
      this.add({ kind: 'stroke', role: 'pulse', at: end + 0.8, lasts: 0, d: `M${points.map(pair).join('L')}` });
    }
    this.clock = start + 0.12;
  }

  /** Curved pointer from a note to the thing it explains. */
  pointer(from: Point, to: Point, bend = 18, at = this.clock): void {
    const middle: Point = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2];
    const length = distance(from, to) || 1;
    const control: Point = [
      middle[0] - ((to[1] - from[1]) / length) * bend,
      middle[1] + ((to[0] - from[0]) / length) * bend,
    ];
    this.path(`M${pair(from)}Q${pair(control)} ${pair(to)}`, 'fine', at, 0.35);
    this.head(control, to, at + 0.3, 'fine', 7);
  }

  tick([x, y]: Point, at = this.clock, role = 'line'): void {
    this.line([[x, y + 5], [x + 5, y + 10], [x + 14, y - 2]], role, at, 0.2);
  }

  cross([x, y]: Point, at = this.clock, role = 'line'): void {
    this.line([[x, y], [x + 11, y + 11]], role, at, 0.15);
    this.line([[x + 11, y], [x, y + 11]], role, at + 0.12, 0.15);
  }

  /**
   * Starts the demonstration once everything so far is drawn. It replaces the
   * looping pulses, so the diagram is quiet again after the run.
   */
  startRun(): this {
    const drawn = this.marks.filter((mark) => mark.role !== 'pulse');
    this.marks.splice(0, this.marks.length, ...drawn);
    this.clock = Math.max(...drawn.map((mark) => mark.at + mark.lasts)) + 0.4;
    this.running = true;
    return this;
  }

  /** Moves a token along a route, then lights up the block it reaches. */
  send(route: Point[], arrives?: Block, tone = ''): this {
    const length = route.slice(1).reduce((sum, point, i) => sum + distance(route[i], point), 0);
    const lasts = Math.max(0.4, length / 260);
    this.add({ kind: 'stroke', role: `token ${tone}`.trim(), at: this.clock, lasts, route: round(length), d: `M${route.map(pair).join('L')}` });
    this.clock += lasts;
    if (arrives) this.light(arrives, tone);
    return this;
  }

  light(block: Block, tone = ''): this {
    this.add({ kind: 'stroke', role: `flash ${tone}`.trim(), at: this.clock - 0.05, lasts: 0.8, d: block.outline });
    this.clock += 0.2;
    return this;
  }

  /** Text that appears only during the run. */
  say(at: Point, text: string, tone = '', lasts = 1.6, role = 'note'): this {
    this.add({ kind: 'text', role: `${role} cue ${tone}`.trim(), at: this.clock, lasts, text, transform: `matrix(1 0 0 1 ${round(at[0])} ${round(at[1])})` });
    return this;
  }

  /** A crosshair arrives, rides the tip of the outline as it is drawn, and fades out. */
  private trace(from: Point, outline: Point[], at: number, lasts: number): void {
    const [x, y] = outline[outline.length - 1];
    this.cursor(open([from, outline[0]]), at - 0.35, 0.35, 'arriving');
    this.cursor(open(outline), at, lasts, 'drawing');
    this.cursor(open([[x, y], [x + 14, y + 10]]), at + lasts, 0.4, 'leaving');
  }

  /**
   * Shares the recorded contours among up to four crosshairs. Each one moves on
   * to the next contour when it is free and leaves after its last. Call it once,
   * when the drawing is complete: everything shifts to give the first one time to arrive.
   */
  crew(size = 4): this {
    if (!this.outlines.length) return this;
    const arrival = 0.35;
    for (const mark of this.marks) mark.at += arrival;
    const crosshairs: { free: number; point: Point }[] = [];
    for (const outline of this.outlines.sort((a, b) => a.at - b.at)) {
      const at = outline.at + arrival;
      const [x, y] = outline.from;
      let next = crosshairs[0];
      if (crosshairs.length < size) {
        next = { free: at - arrival, point: [x - 38, y + 30] };
        crosshairs.push(next);
        this.cursor(open([next.point, outline.from]), next.free, arrival, 'arriving');
      } else {
        next = crosshairs.reduce((first, other) => (other.free < first.free ? other : first));
        if (at - next.free < 0.1) continue;
        this.cursor(open([next.point, outline.from]), next.free, at - next.free, 'moving');
      }
      this.cursor(outline.d, at, outline.lasts, 'drawing');
      next.free = at + outline.lasts;
      next.point = outline.to;
    }
    for (const { free, point: [x, y] } of crosshairs) {
      this.cursor(open([[x, y], [x + 14, y + 10]]), free, 0.4, 'leaving');
    }
    return this;
  }

  /** Records the mark just made as a contour for the crew. */
  private follow(from: Point, to: Point, at: number, lasts: number): void {
    this.outlines.push({ at, lasts, d: this.marks[this.marks.length - 1].d!, from, to });
  }

  private cursor(d: string, at: number, lasts: number, role: string): void {
    this.marks.push({ kind: 'cursor', role, at, lasts, d });
  }

  private add(mark: Mark): void {
    this.marks.push({ ...(this.held && mark.kind !== 'fill' ? this.byHand(mark, this.held) : mark), ...(this.parts && { parts: this.parts }), ...(this.tone && { tone: this.tone }), ...(this.running && { run: true }) });
  }

  /** Gives a mark to the held pencil: travel to its start, then draw or write it. */
  private byHand(mark: Mark, hand: { free: number; point: Point }): Mark {
    const writing = mark.kind === 'text';
    const { d, lasts } = writing ? this.handwriting(mark) : { d: mark.d!, lasts: mark.lasts };
    const numbers = d.match(/-?\d*\.?\d+/g)!.map(Number);
    const [start, end]: Point[] = [[numbers[0], numbers[1]], [numbers[numbers.length - 2], numbers[numbers.length - 1]]];
    const travel = Math.min(0.2, distance(hand.point, start) / 500);
    if (travel > 0.02) this.pencils.push({ kind: 'pencil', role: 'moving', at: hand.free, lasts: travel, d: open([hand.point, start]) });
    const at = hand.free + (travel > 0.02 ? travel : 0);
    this.pencils.push({ kind: 'pencil', role: writing ? 'writing' : 'drawing', at, lasts, d });
    hand.free = at + lasts;
    hand.point = end;
    return { ...mark, at, lasts };
  }

  /** Zigzag along a line of text, which the tip follows while the text is uncovered. */
  private handwriting({ text = '', role, transform = '' }: Mark): { d: string; lasts: number } {
    const [a, b, c, e, x, y] = transform.slice(7, -1).split(' ').map(Number);
    const { size, spacing } = lettering(role);
    const width = size * (handWidth(text) + spacing * text.length);
    const left = /centered|stamp|splash/.test(role) ? -width / 2 : 0;
    const steps = Math.max(2, Math.round(width / 13));
    const tip = (i: number): Point => {
      const [u, v] = [left + (width * i) / steps, i % 2 ? -4 : 5];
      return [x + u * a + v * c, y + u * b + v * e];
    };
    return { d: open(Array.from({ length: steps + 1 }, (_, i) => tip(i))), lasts: Math.max(0.2, width / 265) };
  }

  private dimension(from: Point, to: Point, label: string, at: number, outside = 1): void {
    const upright = Math.abs(to[0] - from[0]) < 2;
    const middle: Point = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2];
    this.line([from, to], 'fine', at, 0.4);
    for (const [x, y] of [from, to]) {
      this.line(upright ? [[x - 7, y], [x + 7, y]] : [[x, y - 7], [x, y + 7]], 'fine', at + 0.2, 0.15);
    }
    const place: Point = upright ? [middle[0] + 21 * outside, middle[1]] : [middle[0], middle[1] - 13];
    this.text(place, label, 'dimension', at + 0.35, upright ? undefined : `1 ${slope} 0 1`);
  }

  private head(from: Point, to: Point, at: number, role = 'link', size = 9): void {
    const angle = Math.atan2(to[1] - from[1], to[0] - from[0]);
    const barb = (turn: number): Point => [to[0] - size * Math.cos(angle + turn), to[1] - size * Math.sin(angle + turn)];
    this.add({ kind: 'stroke', role, at, lasts: 0.16, d: `M${pair(barb(0.48))}L${pair(to)}L${pair(barb(-0.48))}` });
  }

  private wobble(points: Point[]): string {
    return points.slice(1).reduce((d, to, i) => {
      const from = points[i];
      const length = distance(from, to) || 1;
      const bow = (this.random() - 0.5) * Math.min(2.4, length / 40);
      const control: Point = [
        (from[0] + to[0]) / 2 - ((to[1] - from[1]) / length) * bow,
        (from[1] + to[1]) / 2 + ((to[0] - from[0]) / length) * bow,
      ];
      return `${d}Q${pair(control)} ${pair(to)}`;
    }, `M${pair(points[0])}`);
  }

  /** Repeatable jitter: the same drawing keeps the same hand on every render. */
  private random(): number {
    this.seed = (this.seed * 16807) % 2147483647;
    return this.seed / 2147483647;
  }
}
