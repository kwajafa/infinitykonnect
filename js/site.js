{
  const $ = id => document.getElementById(id);
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

  // The logo's loop: two circles of radius r, a either side of the centre, joined by their shared tangents.
  // The ball is drawn twice, below and above the top strand, so it can dip under the crossing.
  const build = (a, r, w, ball) => {
    const L = Math.sqrt(a * a - r * r), x = L * L / a, y = L * r / a;
    const d = `M${-x} ${-y}L${x} ${y}A${r} ${r} 0 1 0 ${x} ${-y}L${-x} ${y}A${r} ${r} 0 1 1 ${-x} ${-y}Z`;
    const dot = c => `<g class="ball ${c}"><circle r="${ball * 1.45}" fill="#1c2fe0"/><circle r="${ball}" fill="#ff6033"/></g>`;
    const art = `<path class="strand" pathLength="1" d="${d}" stroke-width="${w}"/>${dot('low')}
      <path class="cut" d="M${-x * .6} ${-y * .6}L${x * .6} ${y * .6}" stroke-width="${w * 1.5}"/>
      <path class="over" d="M${-x * .7} ${-y * .7}L${x * .7} ${y * .7}" stroke-width="${w}"/>${dot('high')}`;
    const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    p.setAttribute('d', d);
    const total = p.getTotalLength(), n = 720;
    const pts = Array.from({ length: n + 1 }, (_, i) => p.getPointAtLength(total * i / n));
    const line = 2 * L / total, arc = .5 - line;      // shares of one lap
    const at = u => {
      const f = (u % 1) * n, i = Math.floor(f), t = f - i, [p, q] = [pts[i], pts[i + 1] || pts[0]];
      return [p.x + (q.x - p.x) * t, p.y + (q.y - p.y) * t];
    };
    // the lower strand runs from .5 to .5 + line; hide the upper ball while it is near the crossing
    const under = u => Math.abs(u % 1 - .5 - line / 2) < line * .3;
    return { art, at, under, line, arc };
  };
  const place = (geo, balls, u) => {
    const [x, y] = geo.at(u), low = geo.under(u);
    for (const b of balls) {
      b.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)})`);
      if (b.classList.contains('high')) b.style.visibility = low ? 'hidden' : '';
    }
  };

  const big = build(340, 225, 46, 33), mini = build(60, 36, 21, 13);
  for (const g of document.querySelectorAll('.loop svg g')) g.innerHTML = big.art;
  document.querySelector('.mini').innerHTML = mini.art;
  const bigBalls = document.querySelectorAll('.loop .ball'), miniBalls = document.querySelectorAll('.mini .ball');

  // Both start where the still logo has its dot: upper right of the right-hand loop.
  const home = geo => geo.line + geo.arc * (126.87 + 45) / 253.74;
  let u = home(big), m = home(mini), last = 0, wait = 1500, seen = true, moving = !calm, rush = null;
  place(big, bigBalls, u); place(mini, miniBalls, m);

  const LAP = 9000, MINI_LAP = 6000;
  const frame = now => {
    if (!moving) { last = 0; return; }
    const dt = last ? Math.min(now - last, 50) : 0;
    last = now;
    if (wait > 0 && !rush) wait -= dt;
    else {
      const step = rush ? rush.speed * dt : dt / LAP;
      if (rush && (rush.left -= step) <= 0) { const done = rush.done; rush = null; done(); }
      u = (u + step) % 1;
      if (seen) place(big, bigBalls, u);
      m = (m + dt / MINI_LAP) % 1;
      place(mini, miniBalls, m);
    }
    requestAnimationFrame(frame);
  };
  if (moving) requestAnimationFrame(frame);
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; }).observe($('loop'));

  const still = $('still');
  still.hidden = calm;
  still.addEventListener('click', () => {
    moving = !moving;
    still.textContent = moving ? 'Pause animation' : 'Play animation';
    if (moving) requestAnimationFrame(frame);
    else if (rush) { const done = rush.done; rush = null; done(); }
  });

  // Paying the invoice sends the ball racing into the books, which then update.
  const send = done => {
    if (!moving) return done();
    const left = (big.line + big.arc * .1 - u + 1) % 1;
    rush = { left, speed: Math.max(left, .25) / 900, done };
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
    rush = null;
    $('loop').classList.toggle('paid', paid);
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
      const card = $('made');
      card.classList.remove('swap'); void card.offsetWidth; card.classList.add('swap');
      if (matchMedia('(max-width:860px)').matches) card.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' });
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

  // Small drawings and the process line play once, when first reached
  if (!calm) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.replace('wait', 'play'); io.unobserve(e.target); }
    }), { threshold: .5 });
    document.querySelectorAll('.draw, .how ol').forEach(el => {
      const box = el.closest('svg') || el;
      box.classList.add('wait'); io.observe(box);
    });
  }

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
