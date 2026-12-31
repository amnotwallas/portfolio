// The tour: stops captured along the way, sections that arrive, and the hangar.
const sections = [...document.querySelectorAll('[data-flag]')];
const stops = [...document.querySelectorAll('.route a')];
function follow() {
  const bottom = scrollY + innerHeight >= document.documentElement.scrollHeight - 4;
  let here = 0;
  sections.forEach((section, i) => { if (section.getBoundingClientRect().top < innerHeight * .5) here = i; });
  if (bottom) here = sections.length - 1;
  stops.forEach((stop, i) => {
    if (i <= here) stop.classList.add('taken');
    stop.classList.toggle('here', i === here);
  });
}
addEventListener('scroll', follow, { passive: true });
follow();

const arriving = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    entry.target.classList.add('in');
    arriving.unobserve(entry.target);
  }
}, { rootMargin: '0px 0px -12% 0px' });
for (const section of document.querySelectorAll('main > section:not(.hero)')) {
  section.classList.add('arrive');
  arriving.observe(section);
}

// The hangar is the game itself, loaded only when asked for: it is the heavy part of the page.
const stage = document.querySelector('.stage');
stage.querySelector('.open').addEventListener('click', (event) => {
  // A phone is too narrow to hold the game in a frame, so it gets the whole screen.
  if (matchMedia('(max-width: 600px)').matches) return location.assign('https://sky-of-iron.wallas.dev/');
  const game = document.createElement('iframe');
  game.src = 'https://sky-of-iron.wallas.dev/';
  game.title = 'Sky of Iron';
  game.allow = 'fullscreen; autoplay';
  // A wide hangar is drawn at desktop size and scaled down, so its menus keep their layout.
  new ResizeObserver(() => {
    const { width, height } = stage.getBoundingClientRect();
    const scale = width / 1280;
    Object.assign(game.style, { width: `${width / scale}px`, height: `${height / scale}px`, transform: `scale(${scale})` });
  }).observe(stage);
  event.currentTarget.remove();
  stage.append(game);
});

// The clip behind the title plays only while it is on screen, and not at all with reduced motion.
const clip = document.querySelector('video.sky');
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) clip.play().catch(() => {});
    else clip.pause();
  }).observe(clip);
}
