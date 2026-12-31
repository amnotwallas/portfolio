import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { profile, translations } from '../src/app/profile.ts';
import { asideSketch, splashSketch, experienceSketches, heroSketch, heroSketchCompact, projectSketch, writtenNote } from '../src/app/sketches.ts';

test('contact destinations, the CV, and both language copies are present', () => {
  assert.ok(existsSync(`public/${profile.cvUrl}`));
  assert.match(profile.email, /^[^@]+@[^@]+\.[^@]+$/);
  assert.match(profile.linkedinUrl, /^https:\/\/www\.linkedin\.com\//);
  assert.equal(profile.cvUrl, 'cv/Walter-Ambriz-CV.pdf');
  assert.deepEqual(Object.keys(translations.en), Object.keys(translations.es));
});

test('both languages present the same projects with public sources and a separate IBICARE case', () => {
  for (const language of ['en', 'es']) {
    const copy = translations[language];
    assert.match(copy.summary ?? '', /IBICARE.*Neuroa/);
    assert.deepEqual(copy.work.map((entry) => entry.id), ['caseLens', 'sentinel', 'harness', 'slidewise', 'ythread', 'skyofiron', 'factory', 'coffee', 'kern']);
    assert.equal(copy.experienceHighlights.length, 3);
    assert.match(copy.experienceHighlights[0].summary, /MLflow.*400/);
    assert.match(copy.experienceHighlights[1].summary, /GET.*POST/);
    for (const entry of copy.work) {
      assert.ok(entry.title && entry.summary && entry.evidence);
      const { repository, evidence } = profile.projectLinks[entry.id];
      // Sky of Iron keeps its repository private.
      if (entry.id !== 'skyofiron') assert.equal(new URL(repository).origin, 'https://github.com');
      assert.notEqual(evidence, repository);
      if (entry.id !== 'skyofiron') assert.ok(evidence.startsWith(`${repository}/`) || evidence.startsWith(`${repository}#`));
    }
  }
});

test('the initial HTML exposes the profile and contact links without JavaScript', () => {
  const html = readFileSync('src/index.html', 'utf8');
  assert.match(html, /<link rel="canonical" href="https:\/\//);
  assert.match(html, /property="og:title"/);
  assert.match(html, /name="twitter:card"/);
  assert.match(html, /application\/ld\+json/);
  assert.match(html, /<app-root>[\s\S]*<h1>Walter Ambriz/);
  assert.match(html, /href="mailto:hello@wallas\.dev"/);
  assert.match(html, /href="https:\/\/www\.linkedin\.com\/in\/walterambriz"/);
});

test('the production site uses the custom domain root and keeps its Pages domain file', () => {
  const html = readFileSync('src/index.html', 'utf8');
  const workflow = readFileSync('.github/workflows/deploy.yml', 'utf8');
  const cname = readFileSync('public/CNAME', 'utf8').trim();

  assert.match(html, /<base href="\/"\s*\/>/);
  assert.doesNotMatch(workflow, /--base-href\s+.*repository\.name/);
  assert.equal(cname, 'wallas.dev');
  assert.match(html, /rel="canonical" href="https:\/\/wallas\.dev\/"/);
  assert.match(html, /property="og:url" content="https:\/\/wallas\.dev\/"/);
  assert.match(html, /property="og:image" content="https:\/\/wallas\.dev\/blueprint-share\.png"/);
  assert.match(html, /name="twitter:image" content="https:\/\/wallas\.dev\/blueprint-share\.png"/);
  assert.ok(existsSync('public/blueprint-share.png'));
  assert.match(html, /"url": "https:\/\/wallas\.dev\/"/);
  assert.doesNotMatch(html, /amnotwallas\.github\.io\/portfolio/);
});

test('every project and experience highlight has a described drawing in both languages', () => {
  for (const language of ['en', 'es']) {
    const copy = translations[language];
    const drawings = [
      heroSketch(language),
      heroSketchCompact(language),
      ...copy.work.map((entry) => projectSketch(entry.id, language)),
      ...experienceSketches(language),
    ];
    assert.equal(experienceSketches(language).length, copy.experienceHighlights.length);
    for (const { description, marks, width, height } of drawings) {
      assert.ok(description.length > 30);
      assert.ok(marks.length > 0 && width > 0 && height > 0);
      assert.ok(marks.every((mark) => (mark.kind === 'text' ? mark.transform : mark.d) !== undefined));
      assert.doesNotMatch(marks.map((mark) => `${mark.d}${mark.transform}`).join(), /NaN|Infinity/);
      // A drawing should finish quickly enough to be read, not waited for.
      const ends = (list) => Math.max(...list.map((mark) => mark.at + mark.lasts));
      assert.ok(ends(marks.filter((mark) => !mark.run && mark.kind !== 'pencil')) < 5.5);
      assert.ok(ends(marks) < 15);
    }
  }
  assert.notEqual(projectSketch('caseLens', 'en').description, projectSketch('caseLens', 'es').description);
});

test('drawings are identical on every render', () => {
  assert.deepEqual(heroSketch('en'), heroSketch('en'));
});

test('sections, carousel controls, and the pause control are reachable', () => {
  const page = readFileSync('src/app/app.html', 'utf8');
  const sheets = readFileSync('src/app/project-sheets.html', 'utf8');
  for (const id of ['home', 'work', 'about', 'contact']) assert.match(page, new RegExp(`id="${id}"`));
  assert.match(page, /class="motion-toggle" \[attr\.aria-label\]="paused\(\) \? copy\(\)\.play : copy\(\)\.pause"/);
  assert.match(sheets, /tabindex="0"/);
  assert.match(sheets, /\[attr\.aria-label\]="copy\(\)\.previous"/);
  assert.match(sheets, /\[attr\.aria-label\]="copy\(\)\.next"/);
  assert.match(sheets, /aria-live="polite"/);
});

test('every hero block can be selected and has a note in both languages', () => {
  for (const language of ['en', 'es']) {
    const { parts } = translations[language].system;
    for (const drawing of [heroSketch(language), heroSketchCompact(language)]) {
      assert.deepEqual(drawing.hotspots.map((spot) => spot.part).sort(), Object.keys(parts).sort());
      for (const { x, y, width, height } of drawing.hotspots) {
        assert.ok(x >= 0 && y >= 0 && x + width <= drawing.width && y + height <= drawing.height);
      }
      for (const { part } of drawing.hotspots) {
        assert.ok(drawing.marks.some((mark) => mark.parts?.length === 2 && mark.parts.includes(part)));
      }
    }
  }
});

test('three diagrams act out their flow once instead of looping', () => {
  for (const id of ['caseLens', 'sentinel', 'factory']) {
    const { marks } = projectSketch(id, 'en');
    const run = marks.filter((mark) => mark.run);
    const drawn = Math.max(...marks.filter((mark) => !mark.run).map((mark) => mark.at + mark.lasts));
    assert.ok(run.some((mark) => mark.role.startsWith('token')));
    assert.ok(run.some((mark) => mark.role.includes('fail')));
    assert.ok(run.every((mark) => mark.at >= drawn));
    assert.ok(!marks.some((mark) => mark.role === 'pulse'));
  }
});

test('each hero block has its own crosshair that arrives, draws, and leaves without gaps', () => {
  for (const drawing of [heroSketch('en'), heroSketchCompact('en')]) {
    const steps = drawing.marks.filter((mark) => mark.kind === 'cursor');
    assert.equal(steps.length, drawing.hotspots.length * 3);
    for (let i = 0; i < steps.length; i += 3) {
      const crew = steps.slice(i, i + 3);
      assert.deepEqual(crew.map((step) => step.role), ['arriving', 'drawing', 'leaving']);
      crew.slice(1).forEach((step, k) => {
        assert.ok(Math.abs(step.at - (crew[k].at + crew[k].lasts)) < 1e-6);
        assert.equal(step.d.match(/^M([^L]+)/)[1], crew[k].d.match(/L([^L]+)$/)[1]);
      });
    }
    const drawingSteps = steps.filter((step) => step.role === 'drawing');
    const lastStart = Math.max(...drawingSteps.map((step) => step.at));
    assert.ok(drawingSteps.every((step) => step.at + step.lasts > lastStart), 'all four draw at once');
  }
});

test('up to four crosshairs share the blocks of every other drawing', () => {
  const blocks = { caseLens: 8, slidewise: 9, ythread: 8, skyofiron: 7, coffee: 7, sentinel: 7, harness: 7, factory: 5, kern: 7 };
  const drawings = [
    ...Object.entries(blocks).map(([id, count]) => [projectSketch(id, 'en'), count]),
    ...experienceSketches('en').map((drawing, i) => [drawing, [1, 2, 1][i]]),
  ];
  for (const [{ marks }, count] of drawings) {
    const steps = marks.filter((mark) => mark.kind === 'cursor');
    assert.equal(steps.filter((step) => step.role === 'drawing').length, count);
    assert.equal(steps.filter((step) => step.role === 'arriving').length, Math.min(4, count));
    assert.equal(steps.filter((step) => step.role === 'leaving').length, Math.min(4, count));
    assert.ok(steps.every((step) => step.at >= 0 && step.lasts > 0));
    // Each crosshair rides a stroke that is drawn at the same moment and pace.
    for (const step of steps.filter(({ role }) => role === 'drawing')) {
      assert.ok(marks.some((mark) => mark.kind === 'stroke' && mark.d === step.d && mark.at === step.at && mark.lasts === step.lasts));
    }
    for (const { at } of steps) {
      assert.ok(steps.filter((step) => step.at <= at + 1e-6 && step.at + step.lasts > at + 1e-6).length <= 4);
    }
  }
});

test('pencil colors mark only the blocks they describe', () => {
  const toned = (drawing, tone) => drawing.marks.filter((mark) => mark.tone === tone);
  for (const drawing of [heroSketch('en'), heroSketchCompact('en')]) {
    for (const [part, tone] of [['agent', 'ai'], ['api', 'service'], ['data', 'data'], ['eval', 'check']]) {
      // The stamp belongs to no block and borrows the color of the checks.
      const onBlocks = toned(drawing, tone).filter((mark) => mark.parts);
      assert.ok(onBlocks.length > 0);
      assert.ok(onBlocks.every((mark) => mark.parts.length === 1 && mark.parts[0] === part));
      const loose = toned(drawing, tone).filter((mark) => !mark.parts).flatMap((mark) => mark.text || []);
      assert.deepEqual(loose, tone === 'check' && drawing.width > 500 ? ['IN PRODUCTION'] : []);
    }
  }
  const labels = (id, tone) => toned(projectSketch(id, 'en'), tone).flatMap((mark) => mark.text || []);
  assert.deepEqual(labels('factory', 'ai'), ['planner', 'coder']);
  assert.deepEqual(labels('factory', 'check'), ['independent tests']);
  assert.deepEqual(labels('sentinel', 'data'), ['PostgreSQL', 'Tempo']);
  assert.deepEqual(labels('caseLens', 'check'), ['any excerpts?']);
  assert.deepEqual(labels('sentinel', 'outside'), ['API under test']);
  assert.deepEqual(labels('coffee', 'service'), ['routers', 'services', 'repositories']);
  // Every color in use is explained in the key.
  for (const id of ['caseLens', 'slidewise', 'ythread', 'skyofiron', 'coffee', 'sentinel', 'harness', 'factory', 'kern']) {
    for (const { tone } of projectSketch(id, 'es').marks) assert.ok(!tone || translations.es.colorKey[tone]);
  }
});

test('each pencil writes one thing at a time and stays on what it writes', () => {
  for (const language of ['en', 'es']) {
    const { heroNote, system } = translations[language];
    const drawings = [[heroSketch(language), 4], [heroSketchCompact(language), 2], [asideSketch(heroNote), 1], [splashSketch(), 1], [writtenNote(system.hint, 34, 3), 1]];
    for (const [{ marks }, pencils] of drawings) {
      const steps = marks.filter((mark) => mark.kind === 'pencil');
      assert.equal(steps.filter((step) => step.role === 'arriving').length, pencils);
      assert.equal(steps.filter((step) => step.role === 'leaving').length, pencils);
      steps.forEach((step, i) => {
        assert.doesNotMatch(step.d, /NaN/);
        if (step.role !== 'arriving') assert.ok(step.at >= steps[i - 1].at + steps[i - 1].lasts - 1e-6);
        if (step.role === 'writing') assert.ok(marks.some((mark) => mark.kind === 'text' && mark.at === step.at && mark.lasts === step.lasts));
        if (step.role === 'drawing') assert.ok(marks.some((mark) => mark.kind === 'stroke' && mark.at === step.at && mark.d === step.d));
      });
    }
    // Wrapping keeps every word of the hint.
    assert.equal(writtenNote(system.hint, 34, 3).marks.flatMap((mark) => mark.text || []).join(' '), system.hint);
  }
});

for (const [name, id, folder = id] of [['Slidewise', 'slidewise'], ['yThread', 'ythread'], ['Sky of Iron', 'skyofiron', 'sky-of-iron']]) {
  test(`the ${name} page is complete in both languages and linked from its sheet`, () => {
    const html = readFileSync(`public/${folder}/index.html`, 'utf8');
    const script = readFileSync(`public/${folder}/page.js`, 'utf8');
    const spanish = script.match(/const spanish = \{([\s\S]*?)\n\};/)[1];
    for (const [, key] of html.matchAll(/data-(?:t|label|alt)="(\w+)"/g)) assert.match(spanish, new RegExp(`^  ${key}: '.+',$`, 'm'), key);
    assert.ok(html.includes(`rel="canonical" href="https://wallas.dev/${folder}/"`));
    for (const [, file] of html.matchAll(/(?:src|href|content)="(?:https:\/\/wallas\.dev)?(\/[\w/-]+\.\w+)"/g)) assert.ok(existsSync(`public${file}`), file);
    assert.equal(profile.productPages[id], `${folder}/`);
    assert.match(readFileSync('src/app/project-sheets.html', 'utf8'), /\[href\]="page"/);
  });
}

test('every yThread screenshot exists in both languages', () => {
  const html = readFileSync('public/ythread/index.html', 'utf8');
  const shots = [...html.matchAll(/data-shot="(\w+)"/g)];
  assert.equal(shots.length, 5);
  for (const [, shot] of shots) for (const language of ['en', 'es']) assert.ok(existsSync(`public/ythread/${shot}-${language}.webp`), shot);
});
