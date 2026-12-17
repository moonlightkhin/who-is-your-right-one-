'use strict';
/* ---------- helpers and state ---------- */
const rand = n => { if (window.crypto?.getRandomValues) { const a = new Uint32Array(1), max = 4294967296 - 4294967296 % n; do crypto.getRandomValues(a); while (a[0] >= max); return a[0] % n; } return Math.floor(Math.random() * n); };
const pick = a => a[rand(a.length)];
const app = document.getElementById('app');
let state = {}, timers = [];
const later = (fn, ms) => timers.push(setTimeout(fn, ms));

/* ---------- tarot database ---------- */
// name | personality | heart | communication | look | love | connection tags
const MAJOR = `The Fool|playful and brave|light-hearted and hopeful|says what pops into their head|bright, curious eyes|invites you on little adventures|n t o
The Magician|clever and resourceful|focused and passionate|speaks with easy charm|a sharp, lively gaze|turns your wishes into plans|w n o
The High Priestess|intuitive and private|deep and quietly sensitive|notices what you don't say|a calm, mysterious gaze|shares secrets only with you|k s o
The Empress|nurturing and graceful|warm and generous|comforts with kind words|an elegant, gentle air|makes sure you feel cared for|h f k
The Emperor|steady and responsible|composed and protective|is clear and direct|a tidy, confident posture|shows love by being dependable|w h f
The Hierophant|thoughtful and principled|patient and sincere|explains things kindly|a neat, classic charm|values promises and traditions|s f h
The Lovers|sweet and open-hearted|affectionate and honest|loves a real heart-to-heart|a soft, magnetic smile|chooses you on purpose|m f n
The Chariot|driven and determined|bold but self-controlled|gets straight to the point|an energetic, upright stance|makes real effort to see you|t d w
Strength|gentle yet courageous|patient and reassuring|stays calm in hard talks|a warm, quietly strong presence|supports you through messy days|k h r
The Hermit|wise and independent|reflective and calm|prefers meaningful talks|a quiet, thoughtful expression|gives you undivided attention|s o d
Wheel of Fortune|adaptable and lucky|optimistic and lively|tells great stories|a sparkle that changes with their mood|creates happy surprises|m t i
Justice|fair and honest|balanced and level-headed|listens to both sides|a clean, polished look|treats you as an equal|w s m
The Hanged Man|creative and unhurried|accepting and dreamy|sees things from a new angle|a relaxed, faraway look|waits patiently for you|d e r
Death|genuine and transformative|intense but loyal|dislikes pretending|a striking, memorable gaze|grows and changes alongside you|r n c
Temperance|balanced and kind|peaceful and patient|chooses words with care|a soft, harmonious style|keeps things calm and steady|i e f
The Devil|magnetic and witty|passionate and intense|flirts with clever teasing|a charming, mischievous grin|is very devoted, while learning healthy space|o w m
The Tower|unconventional and truthful|honest and spirited|never sugarcoats much|a look that stands out|shakes up your routine sweetly|n t c
The Star|hopeful and inspiring|serene and compassionate|encourages your dreams|a soft glow when they smile|helps you believe in yourself|i d o
The Moon|imaginative and mysterious|tender and changeable|opens up best at night|dreamy, soulful eyes|sends thoughtful late-night messages|o d k
The Sun|cheerful and generous|joyful and open|makes you laugh easily|a radiant, sunny smile|celebrates you out loud|h f m
Judgement|self-aware and sincere|forgiving and awake to feelings|talks things through honestly|a clear, earnest gaze|shows up when it counts|r c m
The World|worldly and well-rounded|content and secure|connects with all kinds of people|an easy, confident elegance|builds a shared future with you|i t c`.split('\n').map((l, i) => {
  const [name, p, h, c, look, love, tags] = l.split('|');
  return { name, p, h, c, look, love, tags: tags.split(' '), el: [4, 7, 11, 16, 19].includes(i) ? 'fire' : [2, 13, 18].includes(i) ? 'water' : '' };
});
const SUITS = [
  ['Wands', 'fire', ['confident', 'adventurous'], 'warm and enthusiastic', 'speaks with lively energy', 'a striking, expressive presence', 'plans exciting things to do together'],
  ['Cups', 'water', ['gentle', 'empathetic'], 'soft and emotionally open', 'listens with their whole heart', 'a soft, calming gaze', 'remembers the little things you love'],
  ['Swords', 'air', ['sharp-minded', 'honest'], 'calm and thoughtful', 'enjoys clever, honest talks', 'a neat, composed appearance', 'helps you solve what worries you'],
  ['Pentacles', 'earth', ['grounded', 'hard-working'], 'steady and patient', 'keeps their word', 'a cosy, well-kept charm', 'shows care through practical help and food']];
// rank | trait | connection tags
const RANKS = ['Ace|fresh-hearted|n o t', 'Two|cooperative|m f o', 'Three|sociable|f t i', 'Four|security-loving|h k f', 'Five|resilient|r c w', 'Six|generous|k r e', 'Seven|persistent|w d s', 'Eight|dedicated|s w c', 'Nine|self-assured|h e o', 'Ten|family-minded|f k i', 'Page|curious|s n o', 'Knight|devoted|t d n', 'Queen|caring|k w h', 'King|mature|w m c'];
const DECK = [...MAJOR, ...SUITS.flatMap(([suit, el, adj, h, c, look, love]) => RANKS.map(r => {
  const [rank, trait, tags] = r.split('|');
  return { name: `${rank} of ${suit}`, p: `${trait} and ${pick(adj)}`, h, c, look, love, el, tags: tags.split(' ') };
}))];
const MEET = {
  n: ['Your person may be someone new who arrives when you least expect it.', 'This feels like a fresh face and a brand-new chapter.'],
  k: ['You may already know this person. Look kindly at familiar faces.', 'A familiar friendship could slowly show a softer side.'],
  m: ['You may have crossed paths briefly before.', 'A second meeting could feel different from the first.'],
  f: ['A mutual friend may bring you together.', 'Your story could begin within a friend circle.'],
  w: ['Work or a shared project may connect you.', 'Teamwork could turn into something sweeter.'],
  s: ['A class or study space may play a part.', 'Learning something together could open the door.'],
  o: ['An online introduction may play a role in your story.', 'A little message or comment could start it all.'],
  t: ['A trip or journey may be where sparks appear.', 'Some travel, and a little distance, may be part of your story.'],
  r: ['Someone from your past may reconnect in a new way.', 'An old conversation could find a second chance.'],
  c: ['Your story may involve someone living in a different city.', 'Trips between two towns could become your little ritual.'],
  i: ['There is a hint of an international connection.', 'Your story may involve someone living in another city or country.'],
  h: ['Your person may be closer to your everyday surroundings than you expect.', 'A nearby, ordinary place could hold the magic.'],
  d: ['Distance could be part of your connection, making communication especially important.', 'Long-distance energy is strong here, so little calls may mean a lot.'],
  e: ['A little distance may appear, but it looks manageable.', 'Busy schedules or some miles may make meet-ups extra sweet.']
};
const HAIR = {
  male: ['soft, longer hair framing the face', 'a neatly swept hairstyle', 'a gentle parted fringe', 'a short, tidy crop', 'fluffy curls', 'playfully tousled hair'],
  female: ['bouncy short curls', 'a rounded bob', 'a short parted style', 'long hair with a neat fringe', 'long, flowing waves', 'sleek, shoulder-length hair']
};

/* ---------- tarot pairing and character ---------- */
function makeReading() {
  // fresh entropy first; the player's choices only shift it
  const seed = state.card * 7 + state.number * 13 + (state.me === 'male' ? 31 : 0);
  const a = (rand(78) + seed) % 78;
  const b = (a + 1 + (rand(77) + seed) % 77) % 78;
  const A = DECK[a], B = DECK[b], sex = state.like, hair = rand(6);
  const thickChance = { fire: 75, water: 30, air: 45, earth: 60 }[A.el] || 50;
  const c = 'assets/characters/';
  const layers = [
    `${c}body/body-${pick(['white', 'nude', 'brown'])}.png`,
    `${c}clothes/clothes-${sex}.png`,
    `${c}eyebrows/eyebrow-${rand(100) < thickChance ? 'thick' : 'thin'}.png`,
    `${c}hair/${sex}/hair-${sex}-0${hair + 1}.png`];
  if (rand(2)) layers.push(`${c}glasses/glasses-0${rand(2) + 1}.png`);
  const [x, y] = A.p.split(' and ');
  const facts = [
    ['🌷', 'Personality', pick([`They are ${A.p}, and someone who ${A.c}.`, `A ${x}, ${y || 'kind'} soul who ${A.c}.`])],
    ['🎀', 'Appearance', pick([`Picture ${HAIR[sex][hair]} and ${A.look}.`, `You might notice ${A.look}, plus ${HAIR[sex][hair]}.`])],
    ['🌙', 'Heart', pick([`Emotionally, they are ${A.h}.`, `Their feelings tend to be ${A.h}.`])],
    ['💌', 'Love language', pick([`This person ${A.love}.`, `In love, your person ${A.love}.`])],
    ['⭐', 'Your connection', pick(MEET[pick(B.tags)])]];
  return { title: `${A.name} Energy`, sub: pick([`A ${x} soul with a ${y || 'kind'} heart.`, `Someone ${A.p}, made for slow magic.`]), layers, facts };
}

/* ---------- images ---------- */
const load = src => new Promise(done => { const i = new Image(); i.onload = () => done(i); i.onerror = () => { console.warn('Missing asset:', src); done(null); }; i.src = src; });
function wrap(g, text, x, y, w, lh) {
  let line = '';
  for (const word of text.split(' ')) {
    if (line && g.measureText(line + word).width > w) { g.fillText(line, x, y); y += lh; line = ''; }
    line += word + ' ';
  }
  g.fillText(line, x, y);
}
function drawCharacter(g, imgs, x, y, size) {
  imgs.forEach(i => i && g.drawImage(i, x, y, size, size));
  if (imgs.includes(null)) { g.fillStyle = '#7d6692'; g.fillText('some art is missing', x + size / 2, y + size - 8); }
}
async function makePhoto(r, imgs) {
  await document.fonts?.ready;
  const v = document.createElement('canvas'); v.width = 1080; v.height = 1350;
  const g = v.getContext('2d');
  const box = (x, y, w, h, color) => { g.fillStyle = color; g.fillRect(x, y, w, h); };
  const text = (t, y, size, font = 'Pixelify Sans') => { g.font = `${size}px "${font}", sans-serif`; g.fillStyle = '#5b4a6b'; g.fillText(t, 540, y); };
  box(0, 0, 1080, 1350, '#d9c8f2'); box(24, 24, 1032, 1302, '#fffaf0');
  g.textAlign = 'center';
  [['✦', 70, 90], ['☾', 1000, 100], ['✦', 960, 440], ['☾', 110, 470], ['✦', 150, 230], ['✦', 920, 250]].forEach(([s, x, y]) => { g.font = '48px serif'; g.fillStyle = '#b79be0'; g.fillText(s, x, y); });
  text('WHO IS YOUR RIGHT PERSON?', 90, 48); text(r.title, 148, 42); text(r.sub, 190, 27, 'Nunito');
  g.font = '24px Nunito'; drawCharacter(g, imgs, 320, 190, 440);
  r.facts.forEach(([icon, head, body], n) => {
    const y = 646 + n * 119;
    box(60, y, 960, 109, n % 2 ? '#fff0f5' : '#eef8ff');
    g.textAlign = 'left'; g.fillStyle = '#5b4a6b';
    g.font = '26px "DotGothic16", sans-serif'; g.fillText(`${icon} ${head}`, 82, y + 33);
    g.font = '23px Nunito, sans-serif'; wrap(g, body, 82, y + 66, 915, 29);
  });
  g.textAlign = 'center';
  text('The right person is someone who shows you genuine love and effort. ✨', 1268, 23, 'Nunito');
  text('Just for fun · a little magic by Moonie ☾', 1305, 23);
  return new Promise(done => v.toBlob(done, 'image/png'));
}

/* ---------- screens ---------- */
function show(html) { app.innerHTML = `<section class="screen"><div class="deco" aria-hidden="true">${['🌙','✨','💗','✨','⭐'].map((s, i) => `<b style="--i:${i * 3}">${s}</b>`).join('')}</div>${html}</section>`;
  app.querySelectorAll('.card, .num, .facts li').forEach((e, i) => e.style.setProperty('--i', i % 9)); scrollTo(0, 0); }
function choose(selector, fn) {
  let locked = false;
  app.querySelectorAll(selector).forEach(b => b.onclick = () => { if (locked) return; locked = true; b.classList.add('picked'); later(() => fn(b), 550); });
}
function img(src, cls, fallback) {
  const i = new Image(); i.className = cls; i.alt = fallback;
  i.onerror = () => { console.warn('Missing asset:', src); i.replaceWith(Object.assign(document.createElement('p'), { textContent: fallback })); };
  i.src = src; return i;
}
function welcome() {
  timers.forEach(clearTimeout); timers = []; state = {};
  show(`<h1>WHO IS YOUR RIGHT PERSON?</h1><div id="art"></div><button class="go">START</button>
  <p class="note">Just for fun! Your right person isn't defined by a tarot card. It's someone who respects you, chooses you and shows genuine effort through their actions.</p>`);
  document.getElementById('art').append(img('assets/reader.png', 'reader', '🔮 Moonie'), img('assets/tagline.png', 'tagline', 'a little magic by Moonie'));
  const h = app.querySelector('h1'); let i = 0;
  h.setAttribute('aria-label', h.textContent);
  h.innerHTML = h.textContent.split(' ').map(w => `<span style="--i:${i++ * 2}">${w}</span>`).join(' ');
  choose('.go', cards);
}
function cards() {
  show('<h2>Choose one card</h2><div class="grid"></div>');
  for (let n = 0; n < 9; n++) {
    const b = document.createElement('button'); b.className = 'card'; b.dataset.n = n + 1; b.style.setProperty('--i', n); b.setAttribute('aria-label', `Card ${n + 1}`);
    b.append(img('assets/card-back.png', '', '☾')); app.querySelector('.grid').append(b);
  }
  choose('.card', b => { state.card = +b.dataset.n; numbers(); });
}
function numbers() {
  const set = new Set(); while (set.size < 9) set.add(rand(99) + 1);
  show(`<h2>Pick a number</h2><div class="grid">${[...set].map(n => `<button class="num">${n}</button>`).join('')}</div>`);
  choose('.num', b => { state.number = +b.textContent; ask('me', 'Are you male or female?', () => ask('like', 'Who are you attracted to?', loading)); });
}
function ask(key, question, next) {
  show(`<h2>${question}</h2><div class="row"><button data-v="male">Male</button><button data-v="female">Female</button></div>`);
  choose('[data-v]', b => { state[key] = b.dataset.v; next(); });
}
async function loading() {
  const lines = ['A little magic is on its way...', 'Moonie is connecting the stars...', "Someone's little story is unfolding...", "Let's see who the universe has in mind...", 'Your mystery person is almost here!', 'The stars are arranging something special...'];
  show(`<div class="orbit"><div class="magic">🌙</div><div class="ring"><b>⭐</b><b>💗</b></div></div><div class="bar"><i></i></div><h2>Moonie is working her magic...</h2><p>Moonie will reveal a little glimpse of your right person!</p><p class="note" id="msg">${pick(lines)}</p>`);
  [1300, 2600].forEach(t => later(() => document.getElementById('msg').textContent = pick(lines), t));
  const r = makeReading(), mine = state;
  const [imgs] = await Promise.all([Promise.all(r.layers.map(load)), new Promise(d => later(d, 4000))]);
  if (mine === state) result(r, imgs);
}
function result(r, imgs) {
  show(`<h1>YOUR RIGHT PERSON</h1><h2>${r.title}</h2><p>${r.sub}</p><canvas class="who" width="500" height="500" role="img" aria-label="Your person"></canvas>
  <h3>5 little secrets about your person</h3><ul class="facts">${r.facts.map(([i, h, t]) => `<li><h3>${i} ${h}</h3>${t}</li>`).join('')}</ul>
  <p class="note">The right person is someone who shows you genuine love and effort. ✨</p>
  <div class="row"><button id="save" disabled>SAVE RESULT</button><button id="again">PLAY AGAIN</button></div><p class="note" id="status"></p>`);
  const g = app.querySelector('canvas').getContext('2d'); g.textAlign = 'center'; g.font = '22px sans-serif'; drawCharacter(g, imgs, 0, 0, 500);
  later(() => burst(innerWidth / 2, innerHeight / 3, 30), 400);
  document.getElementById('again').onclick = welcome;
  const save = document.getElementById('save'), status = document.getElementById('status');
  const fail = e => { console.warn(e); status.textContent = 'Could not save here. Open the game from its web link, or take a screenshot.'; };
  // prepared early so phones allow sharing straight from the tap
  makePhoto(r, imgs).then(blob => {
    save.disabled = false;
    save.onclick = () => {
      const file = new File([blob], 'my-right-person.png', { type: 'image/png' });
      if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({ files: [file] })) return navigator.share({ files: [file] }).catch(e => e.name !== 'AbortError' && fail(e));
      const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: file.name });
      document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    };
  }).catch(fail);
}

/* ---------- sparkle bursts ---------- */
function burst(x, y, count) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  for (let n = 0; n < count; n++) {
    const s = document.createElement('span'); s.className = 'bit'; s.textContent = pick(['✦', '♥', '★', '✿']);
    s.style.cssText = `left:${x}px;top:${y}px;color:${pick(['#e889ad', '#9d7fd1', '#e5b52e', '#5fbf9b'])}`;
    document.body.append(s);
    s.animate([{ transform: 'translate(-50%,-50%)', opacity: 1 }, { transform: `translate(${rand(161) - 80}px,${rand(161) - 80}px) rotate(180deg)`, opacity: 0 }], { duration: 700 + rand(400), easing: 'ease-out' }).onfinish = () => s.remove();
  }
}
addEventListener('pointerdown', e => burst(e.clientX, e.clientY, 7));

/* ---------- start ---------- */
for (let n = 0; n < 18; n++) {
  const s = document.createElement('i'); s.textContent = pick(['✦', '✧', '☾', '♡']);
  s.style.cssText = `left:${rand(96)}%;top:${rand(96)}%;animation-delay:-${rand(30) / 10}s`;
  document.getElementById('sky').append(s);
}
for (let n = 0; n < 9; n++) {
  const s = document.createElement('i'); s.className = n ? 'up' : 'shoot'; s.textContent = n ? pick(['♡', '✿', '♥']) : '★';
  if (n) s.style.cssText = `left:${rand(95)}%;animation-delay:-${rand(90) / 10}s`;
  document.getElementById('sky').append(s);
}
welcome();
