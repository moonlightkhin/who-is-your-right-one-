'use strict';
/* ---------- helpers and state ---------- */
const rand = n => { if (window.crypto?.getRandomValues) { const a = new Uint32Array(1), max = 4294967296 - 4294967296 % n; do crypto.getRandomValues(a); while (a[0] >= max); return a[0] % n; } return Math.floor(Math.random() * n); };
const pick = a => a[rand(a.length)];
const app = document.getElementById('app');
let state = {}, timers = [];
const later = (fn, ms) => timers.push(setTimeout(fn, ms));

/* ---------- tarot database ---------- */
// name | personality | character | look | love | shadow | element
const MAJOR = `The Fool|adventurous and playful|loves trying new things and brings fresh excitement|bright eyes and a relaxed, effortless style|keeps love fun with spontaneous little adventures|can act on impulse and dodge serious talks|f
The Magician|clever and confident|turns ideas into action and takes the first step|expressive eyes and a well put-together look|charms you, then follows through with plans|can be a bit calculating and promise more than they deliver|a
The High Priestess|quiet and intuitive|is private, perceptive and careful about who to trust|calm eyes and an elegant, understated style|loves deep talks far more than small talk|can hide their feelings and seem hard to read|w
The Empress|warm and nurturing|is generous and shows care through thoughtful gestures|a warm smile and a graceful look|looks after you with sweet, thoughtful gestures|can give too much and lean on reassurance|e
The Emperor|steady and responsible|is dependable, protective and serious about commitment|a strong, mature presence and a neat, classic style|shows love by being steady and taking responsibility|can be stubborn and shy about showing vulnerability|e
The Hierophant|thoughtful and principled|values loyalty, family and shared values|a neat, classic look and a composed expression|builds love on loyalty and shared values|can be rigid and care too much about expectations|e
The Lovers|romantic and charming|values real connection and equal effort|a lovely smile and a harmonious, charming style|gives you warm attention and loves sharing everything|can be indecisive and dodge hard choices to keep the peace|a
The Chariot|determined and independent|is goal-driven and building a bright future|an energetic look and a confident posture|makes real effort to find time for you|can be impatient and too busy to slow down and listen|f
Strength|patient and courageous|stays steady and protective without being controlling|warm eyes and a gentle, approachable smile|shows love through steady, patient care|can hide their struggles behind a calm face|f
The Hermit|thoughtful and independent|treasures quiet time and a small circle of trusted people|a thoughtful gaze and a quiet presence|gives you deep attention in quiet moments|can withdraw and overthink instead of sharing|e
Wheel of Fortune|optimistic and adaptable|welcomes change and happy surprises|a bright smile and a lively, distinctive style|keeps love fresh with happy surprises|can feel restless and unpredictable when life gets routine|f
Justice|fair and honest|values honesty, equality and clear talks|balanced features and a refined, minimalist style|treats you as an equal and talks things through clearly|can analyse feelings instead of simply feeling them|a
The Hanged Man|patient and dreamy|sees things from a fresh angle|dreamy eyes and a relaxed, unconventional style|gives you time, understanding and patience|can get lost in thought and put off decisions|w
Death|deep and resilient|has grown through change and learned from hard lessons|striking features and a memorable presence|loves with deep loyalty once they trust you|can hold on to the past and guard their heart|w
Temperance|calm and gentle|is a peacemaker who understands both sides|a warm smile and a clean, comfy style|keeps love calm, balanced and kind|can avoid needed conflict and keep worries to themselves|w
The Devil|magnetic and passionate|is confident and knows what they want|magnetic eyes and a bold, memorable style|loves intensely and with strong devotion|can get jealous or possessive when boundaries blur|f
The Tower|bold and outspoken|is honest, unconventional and unafraid of change|distinctive features and a style all their own|shakes up your routine in a refreshing way|can speak too bluntly without thinking how it lands|f
The Star|hopeful and kind|inspires others and keeps an optimistic outlook|bright eyes and a fresh, graceful look|encourages your dreams with honest emotion|can be too idealistic and hope without acting|a
The Moon|dreamy and intuitive|feels deeply and has a rich imagination|dreamy eyes and a soft, artistic style|is romantic and tender, especially at night|can get anxious and mix up fears with reality|w
The Sun|cheerful and generous|is warm, funny and puts everyone at ease|a radiant smile and a bright, casual style|celebrates you and fills your days with laughter|can crave attention and feel down when unappreciated|f
Judgement|honest and self-aware|learns from the past and believes in second chances|a mature look and a composed, polished style|takes love seriously and offers second chances|can be too hard on themselves or slow to forgive|f
The World|open-minded and accomplished|loves different cultures and fresh perspectives|a polished look and a confident posture|values independence and a true partnership|can be restless or ask too much of themselves|e`.split('\n').map(l => {
  const [name, p, c, look, love, shadow, el] = l.split('|');
  return { name, p, c, look, love, shadow, el };
});
// minor cards only drive the connection energy: rank | tags
const RANKS = ['Ace|n o t', 'Two|m f o', 'Three|f t i', 'Four|h k f', 'Five|r c w', 'Six|k r e', 'Seven|w d s', 'Eight|s w c', 'Nine|h e o', 'Ten|f k i', 'Page|s n o', 'Knight|t d n', 'Queen|k w h', 'King|w m c'];
const MINOR = ['Wands', 'Cups', 'Swords', 'Pentacles'].flatMap(suit => RANKS.map(r => {
  const [rank, tags] = r.split('|'); return { name: `${rank} of ${suit}`, tags: tags.split(' ') };
}));
const SUIT = {
  Wands: { h: 'warm, passionate', s: 'when stressed they may flare up quickly' },
  Cups: { h: 'tender, feeling', s: 'when hurt they may turn moody or quiet' },
  Swords: { h: 'cool-headed, thoughtful', s: 'when worried they may overthink or turn blunt' },
  Pentacles: { h: 'steady, loyal', s: 'when pressured they may get stubborn or overwork' }
};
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
  const A = MAJOR[(rand(22) + seed) % 22], B = MINOR[(rand(56) + seed * 3) % 56], sex = state.like, hair = rand(6);
  const thickChance = { f: 75, w: 30, a: 45, e: 60 }[A.el];
  const c = 'assets/characters/';
  const layers = [
    `${c}body/body-${pick(['white', 'nude', 'brown'])}.png`,
    `${c}clothes/clothes-${sex}.png`,
    `${c}eyebrows/eyebrow-${rand(100) < thickChance ? 'thick' : 'thin'}.png`,
    `${c}hair/${sex}/hair-${sex}-0${hair + 1}.png`];
  if (rand(2)) layers.push(`${c}glasses/glasses-0${rand(2) + 1}.png`);
  const S = SUIT[B.name.split(' of ')[1]], [x, y] = A.p.split(' and ');
  const facts = [
    ['🌷', 'Personality', pick([`Your person feels ${A.p}. Their shadow side: they ${A.shadow}, and ${S.s}.`, `A ${A.p} soul. Gently, they ${A.shadow}, and ${S.s}.`])],
    ['🎀', 'Appearance', pick([`Picture ${HAIR[sex][hair]}, plus ${A.look}.`, `You may notice ${A.look}, along with ${HAIR[sex][hair]}.`])],
    ['🌙', 'Heart', pick([`Deep down, they are someone who ${A.c}, with a ${S.h} heart.`, `Emotionally, this person ${A.c}, with a ${S.h} heart.`])],
    ['💌', 'In love', pick([`In love, they ${A.love}.`, `Your person ${A.love}.`])],
    ['⭐', 'Your connection', pick(MEET[pick(B.tags)])]];
  return { title: `${A.name} + ${B.name} Energy`, sub: `${/^[aeiou]/.test(x) ? 'An' : 'A'} ${x} soul with ${/^[aeiou]/.test(y) ? 'an' : 'a'} ${y} heart.`, layers, facts };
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
  const text = (t, y, size, font = 'DotGothic16') => { do g.font = `${size--}px "${font}", sans-serif`; while (g.measureText(t).width > 980); g.fillStyle = '#5b4a6b'; g.fillText(t, 540, y); };
  box(0, 0, 1080, 1350, '#d9c8f2'); box(24, 24, 1032, 1302, '#fffaf0');
  g.textAlign = 'center';
  [['✦', 70, 90], ['☾', 1000, 100], ['✦', 960, 440], ['☾', 110, 470], ['✦', 150, 230], ['✦', 920, 250]].forEach(([s, x, y]) => { g.font = '48px serif'; g.fillStyle = '#b79be0'; g.fillText(s, x, y); });
  text('WHO IS YOUR RIGHT PERSON?', 90, 48); text(r.title, 148, 42); text(r.sub, 190, 27, 'Nunito');
  g.font = '24px Nunito'; drawCharacter(g, imgs, 320, 190, 440);
  r.facts.forEach(([icon, head, body], n) => {
    const y = 646 + n * 119;
    box(60, y, 960, 112, n % 2 ? '#fff0f5' : '#eef8ff');
    g.textAlign = 'left'; g.fillStyle = '#5b4a6b';
    g.font = '26px "DotGothic16", sans-serif'; g.fillText(`${icon} ${head}`, 82, y + 29);
    g.font = '20px Nunito, sans-serif'; wrap(g, body, 82, y + 58, 915, 24);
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
