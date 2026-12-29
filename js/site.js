{
  const $ = id => document.getElementById(id);
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let moving = !calm;

  // Pictures for the dot screens, drawn on a 100 x 100 square. a() is the main colour, b() the bright one, cut() erases.
  const MARK = 'M0-54H23V54H0ZM25.87-9.02L56.65-33.35A42.5 42.500 0 0 1 91.020-41.740L91.020-17.770A19.500 19.500 0 0 0 70.910-15.300L51.550 0L70.910 15.300A19.500 19.500 0 0 0 91.020 17.770L91.020 41.740A42.500 42.500 0 0 1 56.650 33.350L25.870 9.020A11.500 11.500 0 0 1 25.870-9.020Z';
  const CURVE = 'M90.620-41.810A42.500 42.500 0 0 1 90.620 41.810L90.620 17.950A19.500 19.500 0 0 0 90.620-17.950Z';
  const pictures100 = {
    mark: ({ a, b, c }) => { c.translate(3, 50); c.scale(.75, .75); a(MARK); b(CURVE); },
    site: ({ a, b, cut }) => { a('M4 16H96V86H4Z'); cut('M10 32H90V80H10Z'); b('M16 38H50V60H16Z'); a('M57 38H84V44H57ZM57 50H76V56H57ZM16 67H36V74H16ZM42 67H62V74H42Z'); b('M68 66H84V75H68Z'); },
    receipt: ({ a, b, cut }) => { a('M18 4H76V94L66.300 87L56.700 94L47 87L37.300 94L27.700 87L18 94Z'); cut('M27 16H52V23H27ZM27 32H66V37H27ZM27 45H66V50H27ZM27 58H48V63H27Z'); cut('M96 68A22 22 0 1 0 52 68A22 22 0 1 0 96 68Z'); b('M92 68A18 18 0 1 0 56 68A18 18 0 1 0 92 68Z'); cut('M63 68L67 64L72 69L82 59L86 63L72 77Z'); },
    chart: ({ a, b }) => { a('M8 66H24V92H8ZM31 54H47V92H31ZM54 60H70V92H54ZM77 38H93V92H77Z'); b('M8 48L34 27L54 38L78 15L70 9L95 5L91 30L84 22L56 49L35 37L12 55Z'); },
    data: ({ a, b, cut }) => { a('M12 22V78C12 98 88 98 88 78V22Z'); cut('M8 40C14 57 86 57 92 40V46C86 63 14 63 8 46ZM8 60C14 77 86 77 92 60V66C86 83 14 83 8 66Z'); cut('M8 20A42 18 0 0 0 92 20A42 18 0 0 0 8 20Z'); b('M12 18A38 13 0 0 0 88 18A38 13 0 0 0 12 18Z'); },
    bag: ({ a, b, cut }) => { b('M28 44V28A22 22 0 0 1 72 28V44H63V28A13 13 0 0 0 37 28V44Z'); a('M14 36H86L93 94H7Z'); cut('M28 36H37V50H28ZM63 36H72V50H63Z'); b('M30 38H35V50H30ZM65 38H70V50H65Z'); },
    bulb: ({ a, b }) => { b('M50 14A28 28 0 0 0 33 64V70H67V64A28 28 0 0 0 50 14Z'); a('M34 75H66V82H34ZM39 87H61V94H39ZM47 0H53V8H47ZM8 38H16V44H8ZM84 38H92V44H84ZM17 9L22 5L28 12L23 16ZM83 9L78 5L72 12L77 16Z'); },
    compass: ({ a, b, cut }) => { a('M50 4A46 46 0 1 0 50 96A46 46 0 1 0 50 4Z'); cut('M50 14A36 36 0 1 0 50 86A36 36 0 1 0 50 14Z'); b('M74 26L58 58L42 42Z'); a('M26 74L42 42L58 58Z'); },
  };

  // A screen made of dots. Each dot grows or shrinks towards the picture being shown.
  class Dots {
    constructor(canvas, { shape, across, pitch, live = false, box, colours = ['#ffffff', '#c8f542', '#2b312e'] }) {
      Object.assign(this, { canvas, across, pitch, live, box, colours, shape });
      this.ctx = canvas.getContext('2d');
      this.pointer = null; this.seen = false; this.running = false; this.time = 0; this.age = 1e9;
      new ResizeObserver(() => this.fit()).observe(canvas);
      new IntersectionObserver(([e]) => { this.seen = e.isIntersecting; this.wake(); }).observe(canvas);
    }
    fit() {
      const w = this.canvas.clientWidth, h = this.canvas.clientHeight;
      if (!w || !h || (w === this.w && h === this.h)) return;
      const ratio = Math.min(devicePixelRatio || 1, 2);
      this.w = w; this.h = h;
      this.canvas.width = w * ratio; this.canvas.height = h * ratio;
      this.ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      this.gap = this.across ? w / this.across : this.pitch(w);
      this.cols = Math.ceil(w / this.gap - .01); this.rows = Math.ceil(h / this.gap - .01);
      const n = this.cols * this.rows;
      for (const k of ['a', 'b', 'toA', 'toB', 'delay']) this[k] = new Float32Array(n);
      this.bits = Array.from({ length: this.live ? 9 : 0 }, () => ({ row: Math.random() * this.rows | 0, x: Math.random() * this.cols, v: 6 + Math.random() * 10 }));
      this.aim(this.shape);
      if (this.dark && moving) { this.dark = false; this.show(this.shape); return; }
      this.a.set(this.toA); this.b.set(this.toB);
      this.draw();
    }
    aim(name) {
      const k = 4, W = this.cols * k, H = this.rows * k, off = document.createElement('canvas');
      off.width = W; off.height = H;
      const c = off.getContext('2d', { willReadFrequently: true });
      const { x, y, size } = this.box ? this.box(this.w, this.h) : { x: 0, y: 0, size: this.w };
      const s = k / this.gap;
      c.setTransform(size / 100 * s, 0, 0, size / 100 * s, x * s, y * s);
      const fill = (style, op) => d => { c.globalCompositeOperation = op; c.fillStyle = style; c.fill(new Path2D(d)); };
      pictures100[name]({ c, a: fill('#f00', 'source-over'), b: fill('#0f0', 'source-over'), cut: fill('#000', 'destination-out') });
      const px = c.getImageData(0, 0, W, H).data;
      for (let r = 0, i = 0; r < this.rows; r++) for (let q = 0; q < this.cols; q++, i++) {
        let red = 0, green = 0;
        for (let v = 0; v < k; v++) for (let u = 0; u < k; u++) {
          const p = ((r * k + v) * W + q * k + u) * 4;
          if (px[p + 3]) px[p] > px[p + 1] ? red += px[p + 3] : green += px[p + 3];
        }
        const full = 255 * k * k, all = (red + green) / full, big = all > .12 ? Math.min(1, .35 + all * .65) : 0;
        this.toA[i] = red >= green ? big : 0; this.toB[i] = green > red ? big : 0;
      }
    }
    show(name) {
      this.shape = name;
      if (!this.w) return;
      this.aim(name);
      if (!moving) { this.a.set(this.toA); this.b.set(this.toB); this.draw(); return; }
      // the change sweeps across from the left, with a little scatter
      for (let i = 0; i < this.delay.length; i++) this.delay[i] = (i % this.cols) / this.cols * 520 + Math.random() * 260;
      this.age = 0; this.wake();
    }
    light() { if (!this.w) { this.dark = true; return; } this.a.fill(0); this.b.fill(0); this.show(this.shape); }
    wake() {
      if (this.running || !this.seen || !moving || !this.w || !(this.live || this.age < 2200)) return;
      this.running = true; this.last = 0;
      requestAnimationFrame(t => this.frame(t));
    }
    frame(now) {
      if (!moving || !this.seen) { this.running = false; return; }
      const dt = this.last ? Math.min(now - this.last, 50) : 16;
      this.last = now; this.time += dt; this.age += dt;
      const pull = 1 - Math.exp(-dt / 90);
      for (let i = 0; i < this.a.length; i++) if (this.age >= this.delay[i]) {
        this.a[i] += (this.toA[i] - this.a[i]) * pull; this.b[i] += (this.toB[i] - this.b[i]) * pull;
      }
      for (const b of this.bits) { b.x += b.v * dt / 1000; if (b.x > this.cols + 8) { b.x = -2; b.row = Math.random() * this.rows | 0; } }
      this.draw();
      if (this.live || this.age < 2200) requestAnimationFrame(t => this.frame(t)); else this.running = false;
    }
    draw() {
      const { ctx, gap, cols, rows, a, b, pointer } = this, half = gap / 2, R = gap * .43;
      const layers = [new Path2D(), new Path2D(), new Path2D()];
      const dot = (n, x, y, r) => { layers[n].moveTo(x + r, y); layers[n].arc(x, y, r, 0, 7); };
      for (let r = 0, i = 0; r < rows; r++) for (let q = 0; q < cols; q++, i++) {
        const x = q * gap + half, y = r * gap + half;
        let near = 0;
        if (pointer) { const d = Math.hypot(x - pointer.x, y - pointer.y); near = d < 110 ? (1 - d / 110) ** 2 : 0; }
        const wave = this.live ? 1 - .16 * (1 + Math.sin((q + r) * .28 - this.time * .0024)) : 1;
        const m = Math.max(a[i], b[i]);
        if (m < .22) dot(near > .25 ? 1 : 2, x, y, Math.max(1, gap * .085) + near * R * .8);
        else dot(b[i] > a[i] ? 1 : 0, x, y, R * m * (near ? wave + (1 - wave) * near : wave));
      }
      for (const { row, x } of this.bits) for (let t = 0; t < 6; t++) {
        const q = Math.floor(x) - t, i = row * cols + q;
        if (q >= 0 && q < cols && Math.max(a[i], b[i]) < .22) dot(1, q * gap + half, row * gap + half, gap * (.2 - t * .025));
      }
      ctx.clearRect(0, 0, this.w, this.h);
      for (const n of [2, 0, 1]) { ctx.fillStyle = this.colours[n]; ctx.fill(layers[n]); }
    }
  }

  // Hero: the logo becomes the things we make, then returns to the logo
  const small = matchMedia('(max-width:860px)');
  const screen = new Dots($('screen'), {
    shape: 'mark', live: true, pitch: w => small.matches ? 9 : Math.max(11, w / 74),
    box: (w, h) => small.matches ? { size: h * .84, x: (w - h * .84) / 2, y: h * .08 } : (size => ({ size, x: w - size - Math.max(w * .07, 24), y: (h - size) / 2 }))(Math.min(h * .82, w * .68)),
  });
  const turns = ['mark', 'site', 'receipt', 'chart', 'data'];
  let turn = 0;
  const next = () => {
    if (moving && screen.seen && !document.hidden) { turn = (turn + 1) % turns.length; screen.show(turns[turn]); }
    setTimeout(next, turn ? 2600 : 5200);
  };
  setTimeout(next, 4200);
  screen.light();
  const hero = document.querySelector('.hero');
  hero.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    const box = screen.canvas.getBoundingClientRect();
    screen.pointer = { x: e.clientX - box.left, y: e.clientY - box.top };
  });
  hero.addEventListener('pointerleave', () => { screen.pointer = null; });

  const still = $('still');
  still.hidden = calm;
  still.addEventListener('click', () => {
    moving = !moving;
    still.textContent = moving ? 'Pause animation' : 'Play animation';
    document.body.classList.toggle('quiet', !moving);
    if (moving) screen.wake();
  });

  // Service pictures light up when first reached and again when pointed at
  document.querySelectorAll('.rows li').forEach(row => {
    const canvas = row.querySelector('canvas');
    const dots = new Dots(canvas, { across: 20, shape: canvas.dataset.shape, colours: ['#101312', '#4c9900', '#c3cbb8'] });
    const first = new IntersectionObserver(([e]) => { if (e.isIntersecting) { first.disconnect(); if (moving) dots.light(); } }, { threshold: .6 });
    first.observe(canvas);
    row.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && moving) dots.light(); });
  });

  // Paying the invoice sends two signals through the K, one along each arm. They meet and update the books.
  let job = 0;
  const send = done => {
    const mine = ++job;
    const art = [...document.querySelectorAll('.stage .bits')].find(g => g.closest('svg').clientWidth);
    if (!moving || !art) return done();
    const dots = art.dataset.path.split('|').map(d => {
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('d', d);
      const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      dot.setAttribute('r', 13); dot.setAttribute('fill', '#4c9900'); dot.setAttribute('stroke', '#101312'); dot.setAttribute('stroke-width', 5);
      return { path, dot, length: path.getTotalLength() };
    });
    art.replaceChildren(...dots.map(d => d.dot));
    const start = performance.now();
    const step = now => {
      const p = Math.min(Math.max((now - start) / 1300, 0), 1), eased = p < .5 ? 2 * p * p : 1 - (2 - 2 * p) ** 2 / 2;
      if (mine !== job) return;
      for (const { path, dot, length } of dots) {
        const at = path.getPointAtLength(length * eased);
        dot.setAttribute('cx', at.x); dot.setAttribute('cy', at.y);
      }
      if (p < 1) requestAnimationFrame(step); else { art.replaceChildren(); done(); }
    };
    requestAnimationFrame(step);
  };

  const money = n => '₦' + Math.round(n).toLocaleString('en-NG');
  let paid = false, count = 0;
  const balance = to => {
    const id = ++count, from = Number($('bal').textContent.replace(/\D/g, '')), t0 = performance.now();
    if (!moving) { $('bal').textContent = money(to); return; }
    const tick = now => {
      if (id !== count) return;
      const p = Math.min(Math.max((now - t0) / 600, 0), 1);
      $('bal').textContent = money(from + (to - from) * (1 - (1 - p) ** 3));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  const books = () => {
    $('new').hidden = !paid;
    balance(1240000 + (paid ? 209625 : 0));
    $('owed').textContent = paid ? '0' : '1';
  };
  $('pay').addEventListener('click', () => {
    paid = !paid;
    if (!paid) { job++; document.querySelectorAll('.stage .bits').forEach(g => g.replaceChildren()); }
    $('stage').classList.toggle('paid', paid);
    $('state').textContent = paid ? 'Paid' : 'Unpaid';
    $('pay').textContent = paid ? 'Undo' : 'Mark as paid';
    paid ? send(books) : books();
  });

  // Thought in, system out
  const ideas = [
    ['“I want customers to order online.”', 'An online shop', 'Customers browse, order and pay from their phone, and each order reaches you ready to pack.', ['Shop website with your products and prices', 'Online payment and order alerts', 'Every sale recorded in your books'], 'Website'],
    ['“I lose track of who owes me.”', 'An invoicing system', 'Every invoice has a number, a due date and a clear status, so nobody’s debt is forgotten.', ['Professional invoices and receipts', 'A live list of paid and unpaid customers', 'Payments matched to your accounts'], 'Invoicing'],
    ['“Did I really make a profit this month?”', 'An accounting system', 'Money in, money out and what is left, on one page you can understand without an accountant beside you.', ['Income and expenses sorted by type', 'Monthly profit and cash reports', 'Records your team can keep up to date'], 'Accounting and bookkeeping'],
    ['“My stock never matches my records.”', 'A stock management system', 'Stock goes down when you sell and up when you buy, so the number on screen matches the shelf.', ['One list of items, quantities and prices', 'Low-stock warnings', 'Sales and purchases linked to stock'], 'Data management'],
    ['“People can’t find my business online.”', 'A company website', 'A fast, clear site that says who you are, what you offer and how to reach you.', ['Pages that work well on any phone', 'Set up so search engines can find it', 'Call, email and enquiry buttons'], 'Website'],
    ['“My idea isn’t on this list.”', 'Something made for you', 'Tell us what you have in mind. We will talk it through, plan it and tell you honestly what it takes.', ['A conversation about the idea', 'A plan in plain language', 'A system built around how you work'], 'Something else'],
  ];
  const pictures = ['bag', 'receipt', 'chart', 'data', 'site', 'bulb'];
  const madeScreen = new Dots($('made-screen'), { across: 26, shape: pictures[0] });
  const list = $('thoughts');
  let pick = 0;
  ideas.forEach(([thought], i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = thought; b.setAttribute('aria-pressed', i === 0);
    b.addEventListener('click', () => {
      pick = i;
      [...list.children].forEach((o, n) => o.setAttribute('aria-pressed', n === i));
      const [, name, text, parts] = ideas[i];
      $('m-name').textContent = name; $('m-text').textContent = text;
      $('m-parts').replaceChildren(...parts.map(t => Object.assign(document.createElement('li'), { textContent: t })));
      madeScreen.show(pictures[i]);
      if (matchMedia('(max-width:860px)').matches) $('made').scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' });
    });
    list.append(b);
  });
  $('m-ask').addEventListener('click', () => {
    $('need').value = ideas[pick][4];
    if (!$('msg').value.trim() || $('msg').dataset.auto === $('msg').value) {
      const t = pick === 5 ? '' : `I am interested in ${ideas[pick][1].replace(/^An? /, s => s.toLowerCase())}. `;
      $('msg').value = $('msg').dataset.auto = t;
    }
  });

  // The line through our four steps fills as you scroll
  const steps = document.querySelector('.how ol'), items = [...steps.children];
  const progress = () => {
    const box = steps.getBoundingClientRect(), tall = small.matches;
    const p = calm ? 1 : Math.min(Math.max((innerHeight * .8 - box.top) / (tall ? box.height : innerHeight * .45), 0), 1);
    steps.style.setProperty('--p', p.toFixed(3));
    items.forEach((li, i) => li.classList.toggle('on', p >= (tall ? li.offsetTop / box.height : i / items.length) && p > 0));
  };
  let queued = false;
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; progress(); }); } }, { passive: true });
  addEventListener('resize', progress);
  progress();

  // Phone contact bar: shown between the hero and the contact section
  const quick = $('quick'), near = new Set([document.querySelector('.hero')]);
  const bar = new IntersectionObserver(es => {
    es.forEach(e => near[e.isIntersecting ? 'add' : 'delete'](e.target));
    quick.hidden = near.size > 0;
  });
  document.querySelectorAll('.hero, .contact, body > footer').forEach(el => bar.observe(el));

  // Phone menu
  const nav = $('nav'), menu = $('menu');
  const toggle = on => { nav.classList.toggle('open', on); menu.setAttribute('aria-expanded', on); menu.textContent = on ? 'Close' : 'Menu'; };
  menu.addEventListener('click', () => toggle(!nav.classList.contains('open')));
  nav.addEventListener('click', e => e.target.closest('a') && toggle(false));
  addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { toggle(false); menu.focus(); } });

  // "Ask about…" links choose the matching option in the contact form
  document.querySelectorAll('[data-need]').forEach(l => l.addEventListener('click', () => { $('need').value = l.dataset.need; }));

  // There is no server: the form writes a WhatsApp message or an email for the visitor to send.
  $('form').addEventListener('submit', e => {
    e.preventDefault();
    const v = id => $(id).value.trim();
    const body = [v('msg'), '', `Name: ${v('name')}`, v('biz') ? `Business: ${v('biz')}` : false, `Need: ${v('need')}`].filter(t => t !== false && t !== undefined).join('\r\n');
    if (e.submitter?.value !== 'mail') {
      window.open(`https://wa.me/2348037602303?text=${encodeURIComponent(body.replace(/\r/g, ''))}`, '_blank', 'noopener');
      $('note').textContent = 'WhatsApp should now be open with the message ready. If nothing opened, message or call 0803 760 2303.';
      return;
    }
    location.href = `mailto:kwajafamusa@gmail.com?subject=${encodeURIComponent('Website enquiry: ' + v('need'))}&body=${encodeURIComponent(body)}`;
    $('note').textContent = 'Your email app should now be open with the message ready. If nothing opened, write to kwajafamusa@gmail.com or call 0803 760 2303.';
  });

  $('yr').textContent = new Date().getFullYear();
}
