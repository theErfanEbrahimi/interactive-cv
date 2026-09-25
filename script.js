/* ============================================================
   Erfan Ebrahimi — CV  ·  plain JS, no frameworks
   ============================================================ */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const rand = (a, b) => Math.random() * (b - a) + a;
  const pick = arr => arr[Math.floor(Math.random() * arr.length)];
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch { /* private mode */ } },
  };

  /* ---------- toast ---------- */
  const toastEl = $('#toast');
  let toastTimer;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2600);
  }

  /* ---------- confetti ---------- */
  const cvs = $('#confetti');
  const ctx = cvs.getContext('2d');
  let parts = [];
  let raf = null;
  function sizeCanvas() { cvs.width = innerWidth * devicePixelRatio; cvs.height = innerHeight * devicePixelRatio; ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0); }
  sizeCanvas();
  addEventListener('resize', sizeCanvas);
  const colors = ['#7c5cff', '#00e0b8', '#ff5c8a', '#ffc857', '#4cc9f0'];
  function confetti(x = innerWidth / 2, y = innerHeight / 3, n = 120) {
    for (let i = 0; i < n; i++) {
      parts.push({ x, y, vx: rand(-7, 7), vy: rand(-12, -3), s: rand(5, 10), r: rand(0, 6.28), vr: rand(-.3, .3), c: pick(colors), life: 0 });
    }
    if (!raf) loop();
  }
  function loop() {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    parts.forEach(p => {
      p.vy += .3; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.r += p.vr; p.life++;
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c;
      ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); ctx.restore();
    });
    parts = parts.filter(p => p.y < innerHeight + 40 && p.life < 300);
    raf = parts.length ? requestAnimationFrame(loop) : (ctx.clearRect(0, 0, innerWidth, innerHeight), null);
  }

  /* ---------- theme ---------- */
  const root = document.documentElement;
  const themeBtn = $('#themeBtn');
  const saved = store.get('theme');
  const initial = saved || (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
  function setTheme(t) { root.dataset.theme = t; themeBtn.textContent = t === 'dark' ? '🌙' : '☀️'; store.set('theme', t); }
  setTheme(initial);
  themeBtn.addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    toast(next === 'light' ? '☀️ Light mode: my eyes! …just kidding, looks great.' : '🌙 Welcome back to the dark side.');
  });

  /* ---------- nav ---------- */
  const nav = $('#nav'), burger = $('#burger'), links = $('#navLinks'), progress = $('#progress');
  burger.addEventListener('click', () => {
    const open = links.classList.toggle('open');
    burger.setAttribute('aria-expanded', open);
  });
  $$('a', links).forEach(a => a.addEventListener('click', () => { links.classList.remove('open'); burger.setAttribute('aria-expanded', false); }));
  const sections = $$('main section[id]');
  function onScroll() {
    const y = scrollY;
    nav.classList.toggle('scrolled', y > 30);
    const h = document.documentElement.scrollHeight - innerHeight;
    progress.style.width = (h > 0 ? (y / h) * 100 : 0) + '%';
    let current = '';
    sections.forEach(s => { if (y >= s.offsetTop - 140) current = s.id; });
    $$('a', links).forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + current));
  }
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- hero name letters ---------- */
  const nameEl = $('.wave-letters');
  nameEl.innerHTML = nameEl.textContent.trim().split(' ').map(word =>
    `<span class="word" aria-hidden="true">${[...word].map(c => `<span class="ch">${c}</span>`).join('')}</span>`
  ).join(' ');

  /* ---------- typed roles ---------- */
  const roles = [
    'Engineering Manager 👔',
    'Digital HR Transformer 🔄',
    'AI & Automation Enthusiast 🤖',
    'Ex-Tech Lead (still reviews PRs) 👀',
    'Software Architect 🏗️',
    'Professional Bug Exterminator 🐞',
    'Coffee → Code Compiler ☕',
  ];
  const typed = $('#typed');
  let ri = 0, ci = 0, deleting = false;
  (function type() {
    const word = roles[ri];
    typed.textContent = word.slice(0, ci);
    if (!deleting && ci < word.length) { ci++; setTimeout(type, 70); }
    else if (!deleting) { deleting = true; setTimeout(type, 1600); }
    else if (ci > 0) { ci--; setTimeout(type, 35); }
    else { deleting = false; ri = (ri + 1) % roles.length; setTimeout(type, 300); }
  })();

  /* ---------- googly-eyed avatar ---------- */
  const face = $('#face'), pupils = $$('.pupil'), eyes = $$('.eye'), speech = $('#speech'), mouth = $('#mouth');
  function lookAt(x, y) {
    pupils.forEach(p => {
      const r = p.parentElement.getBoundingClientRect();
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      const ang = Math.atan2(y - cy, x - cx);
      const d = Math.min(r.width * .22, Math.hypot(x - cx, y - cy) / 12);
      p.style.transform = `translate(${Math.cos(ang) * d}px, ${Math.sin(ang) * d}px)`;
    });
  }
  addEventListener('pointermove', e => lookAt(e.clientX, e.clientY), { passive: true });
  setInterval(() => { eyes.forEach(e => { e.classList.remove('blinking'); void e.offsetWidth; e.classList.add('blinking'); }); }, 3800);

  const lines = [
    "Ouch! That's not in my job description. 😅",
    "I'm a manager now. Please book a meeting first. 📅",
    "Did you just poke an Engineering Manager?! 😳",
    "Fun fact: I still write code. Secretly. At night. 🌙",
    "My calendar has more blocks than Minecraft. 🧱",
    "It works on my machine. ¯\\_(ツ)_/¯",
    "I turned HR processes into APIs. HR is now RESTful. 😌",
    "Have you tried turning it off and on again? 🔌",
    "Promoted! Now I say 'let's align' unironically. 🤝",
    "Hiring? Scroll down. Poking? Keep going. 👇",
    "404: Free time not found.",
    "I asked the AI to do my 1:1s. It said 'no'. 🤖",
  ];
  let pokes = 0;
  face.addEventListener('click', e => {
    pokes++;
    face.classList.remove('shake'); void face.offsetWidth; face.classList.add('shake');
    mouth.classList.add('o'); setTimeout(() => mouth.classList.remove('o'), 600);
    speech.textContent = pokes === 10 ? '10 pokes! You unlocked… nothing. But I respect the persistence. 🏅' : pick(lines);
    speech.classList.remove('bump'); void speech.offsetWidth; speech.classList.add('bump');
    const r = face.getBoundingClientRect();
    confetti(r.left + r.width / 2, r.top + r.height / 2, pokes === 10 ? 250 : 40);
  });
  $('#levelBadge').addEventListener('click', e => { confetti(e.clientX, e.clientY, 180); toast('🎉 +1000 XP · New title: Engineering Manager'); });

  /* ---------- counters ---------- */
  function countUp(el) {
    const target = +el.dataset.count; let n = 0;
    const step = () => { n++; el.textContent = n; if (n < target) setTimeout(step, 90); };
    step();
  }
  const coffeeEl = $('#coffee'); let coffee = 0;
  setInterval(() => { coffee++; coffeeEl.textContent = coffee; }, 6000);

  /* ---------- reveal on scroll ---------- */
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      const el = en.target;
      el.classList.add('in');
      if (el.dataset.count) countUp(el);
      if (el.classList.contains('xp')) fillXP();
      io.unobserve(el);
    });
  }, { threshold: .15 });
  $$('.reveal, [data-count]').forEach(el => io.observe(el));

  function fillXP() {
    $('#xpFill').style.width = '78%';
    const txt = $('#xpText'); let v = 0; const goal = 7020;
    const t = setInterval(() => { v = Math.min(goal, v + 117); txt.textContent = `${v.toLocaleString()} / 9,000 XP`; if (v >= goal) clearInterval(t); }, 30);
  }

  /* ---------- mood ---------- */
  const moods = ['"☕ caffeinated"', '"🧠 in deep focus"', '"📅 in a meeting"', '"🚀 shipping"', '"🤖 prompting"', '"🐞 debugging"', '"😎 aligned"', '"🍕 lunch break"'];
  $('#moodBtn').addEventListener('click', () => { $('#mood').textContent = pick(moods); });

  /* ---------- timeline tap (mobile) ---------- */
  $$('.lvl').forEach(l => l.addEventListener('click', () => l.classList.toggle('open')));

  /* ---------- projects ---------- */
  $$('.card').forEach(card => {
    const flip = e => { if (e.target.closest('a')) return; card.classList.toggle('flipped'); };
    card.addEventListener('click', flip);
    card.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(e); } });
  });
  $$('#projFilters .chip').forEach(chip => chip.addEventListener('click', () => {
    $$('#projFilters .chip').forEach(c => c.classList.toggle('active', c === chip));
    const f = chip.dataset.f;
    $$('.card').forEach(card => card.classList.toggle('hide', f !== 'all' && !card.dataset.cat.split(' ').includes(f)));
  }));

  /* ---------- skills equip ---------- */
  const skillBtns = $$('.skill-list button');
  const eqCount = $('#equipCount');
  $('#equipTotal').textContent = skillBtns.length;
  let collected = false;
  skillBtns.forEach(b => b.addEventListener('click', e => {
    b.classList.toggle('on');
    const n = $$('.skill-list button.on').length;
    eqCount.textContent = n;
    if (n === skillBtns.length && !collected) {
      collected = true; confetti(innerWidth / 2, innerHeight / 2, 300);
      toast('🏆 Gotta catch ’em all! Full stack AND full skill set. Hire this person.');
    }
  }));

  /* ---------- terminal ---------- */
  const termBody = $('#termBody'), termIn = $('#termIn'), termForm = $('#termForm');
  const history = []; let hIdx = 0;
  const jokes = [
    'Why do programmers prefer dark mode? Because light attracts bugs. 🐛',
    'A manager is someone who thinks 9 women can deliver a baby in 1 month. (I promise I don\'t.) 👶',
    'There are 10 kinds of people: those who understand binary and those who don\'t.',
    'I told my team to "move fast and break things". Production took it personally.',
    '"It\'s just a small change" — famous last words before a 3-day refactor.',
    'My code doesn\'t have bugs. It has surprise features. 🎁',
    'Kubernetes: because one container wasn\'t confusing enough. 🐳',
  ];
  const cmds = {
    help: () => `Available commands:
  whoami      who is this guy?
  role        current position
  experience  career quest log
  skills      equipment list
  projects    things that shipped
  education   degrees & GPA
  contact     how to reach me
  joke        dad jokes, engineer edition
  coffee      refill ☕
  sudo hire erfan   you know you want to
  theme       toggle dark/light
  party       🎉
  clear       clear screen`,
    whoami: () => 'Erfan Ebrahimi — Engineering Manager @ Digikala. Tehran, Iran.\nLeads digital transformation across HR with tech, automation, data & AI.',
    role: () => '👔 Engineering Manager @ Digikala (2026 — present)\n   previously: Tech Lead & Senior Software Engineer @ Digikala (2022 — 2026)',
    experience: () => `LVL 7  Engineering Manager         Digikala      2026 — now
LVL 6  Tech Lead & Senior SWE      Digikala      2022 — 2026
LVL 5  Tech Lead                   T-Learning    2021 — 2022
LVL 4  Senior Software Engineer    Tritapp       2020 — 2022
LVL 3  Software Engineer           Doria         2019 — 2020
LVL 2  Software Engineer           Boomiro       2017 — 2018`,
    skills: () => 'leadership: engineering mgmt, team dev, mentoring, digital transformation\nbackend: Node.js, TypeScript, PHP, Java, Python, Fastify, Express\ndata: PostgreSQL, MongoDB, Redis, Qdrant\nops: Docker, Kubernetes, Jenkins, CI/CD, Linux\nai: RAG, embeddings, prompt engineering, automation',
    projects: () => 'Digikala · Talent Club · Zigo (AI chatbot) · Masir · Tritapp & T-Learning · Heoma',
    education: () => 'M.Sc. Software Architecture — Amirkabir Univ. (Tehran Polytechnic), GPA 17.5/20\nB.Sc. Software Engineering — Kharazmi Univ., GPA 16.99/20',
    contact: () => '📧 ce.erfanebrahimi@gmail.com\n🔗 linkedin.com/in/erfan-ebrahimi-162948186\n🐙 github.com/theErfanEbrahimi\n𝕏  @ir_erf',
    joke: () => pick(jokes),
    coffee: () => { coffee++; coffeeEl.textContent = coffee; return `☕ Brewing… done. Coffee #${coffee}. Productivity +15%.`; },
    ls: () => 'about.md  experience/  projects/  skills.json  secret_plans.txt',
    'cat secret_plans.txt': () => '1. Automate all the HR things\n2. Make employees happy\n3. ???\n4. Profit (in employee experience) 📈',
    pwd: () => '/home/erfan/career/level-7',
    date: () => new Date().toString(),
    theme: () => { themeBtn.click(); return 'Theme toggled.'; },
    party: () => { document.body.classList.toggle('party'); confetti(); return document.body.classList.contains('party') ? '🎉 PARTY MODE ON' : 'Party is over. Back to work.'; },
    'sudo hire erfan': () => { confetti(innerWidth / 2, innerHeight / 2, 260); setTimeout(() => { location.href = 'mailto:ce.erfanebrahimi@gmail.com?subject=Let%27s%20work%20together'; }, 1200); return { cls: 'ok', text: '[sudo] password for guest: ********\n✅ Permission granted. Opening your mail client… excellent decision.' }; },
    'hire erfan': () => ({ cls: 'err', text: 'Permission denied. Try with sudo 😉' }),
    'sudo rm -rf /': () => ({ cls: 'err', text: 'Nice try. This incident has been reported to the Engineering Manager (me). 🚨' }),
    exit: () => 'You can check out any time you like, but you can never leave. 🎸',
    vim: () => ({ cls: 'err', text: 'You are now trapped in vim. Just kidding. Type :q to… no wait, that doesn\'t work here either.' }),
    hello: () => 'Hey there! 👋', hi: () => 'Hey there! 👋',
  };
  function print(text, cls = '') {
    const div = document.createElement('div');
    if (cls) div.className = cls;
    div.textContent = text;
    termBody.appendChild(div);
    termBody.scrollTop = termBody.scrollHeight;
  }
  function run(raw) {
    const cmd = raw.trim(); if (!cmd) return;
    history.push(cmd); hIdx = history.length;
    print('guest@erfan:~$ ' + cmd, 'cmd');
    const key = cmd.toLowerCase();
    if (key === 'clear') { termBody.innerHTML = ''; return; }
    const fn = cmds[key];
    if (!fn) { print(`command not found: ${cmd}. Type 'help' — even managers need docs.`, 'err'); return; }
    const out = fn();
    if (typeof out === 'object') print(out.text, out.cls); else print(out);
  }
  termForm.addEventListener('submit', e => { e.preventDefault(); run(termIn.value); termIn.value = ''; });
  termIn.addEventListener('keydown', e => {
    if (e.key === 'ArrowUp' && hIdx > 0) { hIdx--; termIn.value = history[hIdx]; e.preventDefault(); }
    if (e.key === 'ArrowDown') { hIdx = Math.min(history.length, hIdx + 1); termIn.value = history[hIdx] || ''; e.preventDefault(); }
    if (e.key === 'Tab') {
      e.preventDefault();
      const m = Object.keys(cmds).concat('clear').find(k => k.startsWith(termIn.value.toLowerCase()) && termIn.value);
      if (m) termIn.value = m;
    }
  });
  $$('.term-quick button').forEach(b => b.addEventListener('click', () => run(b.dataset.cmd)));
  $('#term').addEventListener('click', e => { if (!e.target.closest('button') && matchMedia('(pointer:fine)').matches) termIn.focus(); });
  print("Welcome to ErfanOS v7.0 (Engineering Manager Edition) 🚀\nType 'help' to see what I can do.", 'ok');

  /* ---------- bug squash game ---------- */
  const field = $('#field'), scoreEl = $('#score'), timerEl = $('#timer'), bestEl = $('#best');
  let best = +(store.get('bestBugs') || 0); bestEl.textContent = best;
  let score = 0, timeLeft = 15, gameTimer, spawnTimer, playing = false;
  const bugTypes = ['🐞', '🐛', '🪲', '🦗', '🕷️'];
  function startGame() {
    field.innerHTML = ''; score = 0; timeLeft = 15; playing = true;
    scoreEl.textContent = 0; timerEl.textContent = 15;
    spawnTimer = setInterval(spawnBug, 550);
    gameTimer = setInterval(() => { timeLeft--; timerEl.textContent = timeLeft; if (timeLeft <= 0) endGame(); }, 1000);
    spawnBug(); spawnBug();
  }
  function spawnBug() {
    if (!playing) return;
    const b = document.createElement('button');
    b.className = 'bug'; b.setAttribute('aria-label', 'bug');
    const isFeature = Math.random() < .12;
    b.textContent = isFeature ? '✨' : pick(bugTypes);
    b.dataset.feature = isFeature;
    const W = field.clientWidth - 40, H = field.clientHeight - 40;
    b.style.left = rand(0, W) + 'px'; b.style.top = rand(0, H) + 'px';
    field.appendChild(b);
    const wander = setInterval(() => { b.style.left = rand(0, W) + 'px'; b.style.top = rand(0, H) + 'px'; }, 1200);
    setTimeout(() => { clearInterval(wander); b.remove(); }, 3200);
    b.addEventListener('pointerdown', e => {
      e.preventDefault();
      clearInterval(wander);
      const s = document.createElement('span');
      s.className = 'splat'; s.style.left = b.style.left; s.style.top = b.style.top;
      if (b.dataset.feature === 'true') { score = Math.max(0, score - 3); s.textContent = '😱'; toast("That was a feature, not a bug! −3"); }
      else { score++; s.textContent = '💥'; }
      scoreEl.textContent = score;
      field.appendChild(s); setTimeout(() => s.remove(), 600);
      b.remove();
    });
  }
  function endGame() {
    playing = false; clearInterval(gameTimer); clearInterval(spawnTimer);
    field.innerHTML = '';
    if (score > best) { best = score; store.set('bestBugs', best); bestEl.textContent = best; confetti(); }
    const verdict = score >= 25 ? 'Promoted to Principal Bug Hunter! 🏆' : score >= 15 ? 'Solid on-call shift. The team sleeps tonight. 😴' : score >= 8 ? 'Production survived… barely. 😅' : 'The bugs have formed a union. 🪧';
    const div = document.createElement('div');
    div.className = 'game-over';
    div.innerHTML = `<h3>${score} bugs squashed</h3><p>${verdict}</p>`;
    const again = document.createElement('button');
    again.className = 'btn primary'; again.textContent = 'Another shift 🔁';
    again.addEventListener('click', startGame);
    div.appendChild(again); field.appendChild(div);
  }
  $('#startGame').addEventListener('click', startGame);

  /* ---------- copy email ---------- */
  $('#copyEmail').addEventListener('click', async e => {
    const email = 'ce.erfanebrahimi@gmail.com';
    try { await navigator.clipboard.writeText(email); toast('📋 Email copied! My inbox is ready.'); }
    catch { location.href = 'mailto:' + email; }
    confetti(e.clientX, e.clientY, 60);
  });

  /* ---------- konami ---------- */
  const code = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
  let k = 0;
  addEventListener('keydown', e => {
    if (e.target === termIn) return;
    k = (e.key.toLowerCase() === code[k].toLowerCase()) ? k + 1 : (e.key === code[0] ? 1 : 0);
    if (k === code.length) { k = 0; document.body.classList.toggle('party'); confetti(innerWidth / 2, innerHeight / 2, 300); toast('🕹️ Konami! +30 lives. Party mode toggled.'); }
  });

  $('#year').textContent = new Date().getFullYear();

  /* ---------- console easter egg ---------- */
  console.log('%c👋 Hey, fellow dev!', 'font-size:20px;font-weight:bold;color:#7c5cff');
  console.log('%cPoking around the console? We should talk → ce.erfanebrahimi@gmail.com', 'font-size:13px;color:#00e0b8');
})();
