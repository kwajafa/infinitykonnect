{
  const $ = id => document.getElementById(id);
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

  // Hero strand: the logo's infinity loop, drawn wide on desktop and upright on phones.
  // Circles of radius 225 sit 340 either side of the centre; the straights are their shared tangents.
  const [a, r] = [340, 225];
  const L = Math.sqrt(a * a - r * r), c = L / a, s = r / a;
  const x = L * c, y = L * s;
  const loop = `M${-x} ${-y}L${x} ${y}A${r} ${r} 0 1 0 ${x} ${-y}L${-x} ${y}A${r} ${r} 0 1 1 ${-x} ${-y}Z`;
  const nx = a + r * Math.SQRT1_2, ny = -r * Math.SQRT1_2;
  const art = `<path class="under" d="${loop}"/>
    <path class="cut" d="M${-x * .6} ${-y * .6}L${x * .6} ${y * .6}"/>
    <path class="over" d="M${-x * .7} ${-y * .7}L${x * .7} ${y * .7}"/>
    <circle cx="${nx}" cy="${ny}" r="48" fill="#1c2fe0"/><circle cx="${nx}" cy="${ny}" r="33" fill="#ff6033"/>
    <circle class="pulse" r="17" fill="#ff6033" opacity="0"/>`;
  const views = [['.wide', 'translate(600 260)'], ['.tall', 'translate(260 600) rotate(90)']];
  for (const [q, t] of views) {
    const g = document.querySelector(`${q} g`);
    g.innerHTML = art;
    g.setAttribute('transform', t);
  }

  // Send a dot from the invoice, across the join, into the books.
  const send = done => {
    if (calm) return done();
    const dots = document.querySelectorAll('.pulse'), t0 = performance.now(), ms = 700;
    const step = now => {
      const p = Math.min((now - t0) / ms, 1), k = p * 2 - 1;
      dots.forEach(d => { d.setAttribute('cx', k * x); d.setAttribute('cy', k * y); d.setAttribute('opacity', p < 1 ? 1 : 0); });
      p < 1 ? requestAnimationFrame(step) : done();
    };
    requestAnimationFrame(step);
  };

  const money = n => '₦' + n.toLocaleString('en-NG');
  let paid = false;
  const show = () => {
    $('loop').classList.toggle('paid', paid);
    $('state').textContent = paid ? 'Paid' : 'Unpaid';
    $('pay').textContent = paid ? 'Undo' : 'Mark as paid';
    const books = () => {
      $('new').hidden = !paid;
      $('bal').textContent = money(1240000 + (paid ? 209625 : 0));
      $('owed').textContent = paid ? '0' : '1';
    };
    paid ? send(books) : books();
  };
  $('pay').addEventListener('click', () => { paid = !paid; show(); });

  // Phone menu
  const nav = $('nav'), menu = $('menu');
  const toggle = on => { nav.classList.toggle('open', on); menu.setAttribute('aria-expanded', on); menu.textContent = on ? 'Close' : 'Menu'; };
  menu.addEventListener('click', () => toggle(!nav.classList.contains('open')));
  nav.addEventListener('click', e => e.target.closest('a') && toggle(false));
  addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { toggle(false); menu.focus(); } });

  // "Ask about…" links choose the matching option in the contact form
  document.querySelectorAll('[data-need]').forEach(l => l.addEventListener('click', () => { $('need').value = l.dataset.need; }));

  // There is no server: the form writes an email for the visitor to send.
  $('form').addEventListener('submit', e => {
    e.preventDefault();
    const v = id => $(id).value.trim();
    const body = [v('msg'), '', `Name: ${v('name')}`, v('biz') && `Business: ${v('biz')}`, `Need: ${v('need')}`].filter(t => t !== false && t !== undefined).join('\r\n');
    location.href = `mailto:kwajafamusa@gmail.com?subject=${encodeURIComponent('Website enquiry: ' + v('need'))}&body=${encodeURIComponent(body)}`;
    $('note').textContent = 'Your email app should now be open with the message ready. If nothing opened, write to kwajafamusa@gmail.com or call 0803 760 2303.';
  });

  $('yr').textContent = new Date().getFullYear();
}
