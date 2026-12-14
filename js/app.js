(() => {
  const d = document, root = d.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const block = d.getElementById('kopfblock');
  const kopf = d.getElementById('kopf');
  const knopf = d.querySelector('.menuknopf');
  const menue = d.getElementById('menue');
  const megaKnopf = d.querySelector('.nav__mega');
  const mega = d.getElementById('mega');

  const messen = () => root.style.setProperty('--kopf-hoehe', kopf.offsetHeight + 'px');
  messen();
  addEventListener('resize', messen);
  if (d.fonts) d.fonts.ready.then(messen);

  const setMega = (offen) => {
    megaKnopf.setAttribute('aria-expanded', String(offen));
    mega.classList.toggle('ist-offen', offen);
    mega.inert = !offen;
  };
  const setMenue = (offen) => {
    knopf.setAttribute('aria-expanded', String(offen));
    knopf.querySelector('.menuknopf__text').textContent = offen ? 'Schließen' : 'Menü';
    menue.classList.toggle('ist-offen', offen);
    menue.inert = !offen;
    root.classList.toggle('menue-offen', offen);
  };
  menue.inert = true; mega.inert = true;
  knopf.addEventListener('click', () => setMenue(knopf.getAttribute('aria-expanded') !== 'true'));
  // Mit Maus öffnet das Feld beim Überfahren wie bei Ankatec, ein Mausklick schließt es dann nicht wieder
  const maus = matchMedia('(hover: hover) and (pointer: fine)').matches;
  megaKnopf.addEventListener('click', (e) => setMega(maus && e.detail ? true : megaKnopf.getAttribute('aria-expanded') !== 'true'));
  if (maus) {
    let zu;
    const bleib = () => clearTimeout(zu);
    const gleich = () => { bleib(); zu = setTimeout(() => setMega(false), 180); };
    megaKnopf.addEventListener('pointerenter', () => { bleib(); setMega(true); });
    [megaKnopf, mega].forEach((el) => el.addEventListener('pointerleave', gleich));
    mega.addEventListener('pointerenter', bleib);
  }
  d.addEventListener('keydown', (e) => { if (e.key === 'Escape') { setMenue(false); setMega(false); } });
  d.addEventListener('click', (e) => { if (!e.target.closest('.nav__mega, .mega')) setMega(false); });
  kopf.addEventListener('focusout', (e) => { if (!kopf.contains(e.relatedTarget)) setMega(false); });

  const akkItems = [...d.querySelectorAll('.akk__item')];
  const setAkk = (item, offen) => {
    item.classList.toggle('ist-offen', offen);
    item.querySelector('.akk__kopf').setAttribute('aria-expanded', String(offen));
  };
  akkItems.forEach((item) => {
    item.querySelector('.akk__kopf').addEventListener('click', () => {
      const war = item.classList.contains('ist-offen');
      akkItems.forEach((i) => setAkk(i, false));
      setAkk(item, !war);
    });
  });

  d.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href').slice(1);
      const ziel = id === 'top' || id === '' ? null : d.getElementById(id);
      if (id && id !== 'top' && !ziel) return;
      e.preventDefault();
      setMenue(false); setMega(false);
      const akkZiel = ziel && ziel.classList.contains('akk__item');
      const akkBox = d.querySelector('.akk');
      if (akkZiel) { akkBox.classList.add('akk--sofort'); akkItems.forEach((i) => setAkk(i, i === ziel)); void akkBox.offsetHeight; }
      requestAnimationFrame(() => {
        const mode = reduce ? 'auto' : 'smooth';
        if (ziel) ziel.scrollIntoView({ behavior: mode, block: 'start' });
        else scrollTo({ top: 0, behavior: mode });
        history.pushState(null, '', ziel ? '#' + id : location.pathname);
        if (akkZiel) setTimeout(() => akkBox.classList.remove('akk--sofort'), 900);
      });
    });
  });

  const marke = d.getElementById('oben-marke');
  if (marke && 'IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => block.classList.toggle('ist-gescrollt', !e.isIntersecting)).observe(marke);
  }

  const links = [...d.querySelectorAll('.nav a[href^="#"]')];
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((eintraege) => {
      eintraege.forEach((e) => {
        if (!e.isIntersecting) return;
        links.forEach((l) => {
          if (l.getAttribute('href') === '#' + e.target.id) l.setAttribute('aria-current', 'true');
          else l.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    links.forEach((l) => { const s = d.querySelector(l.getAttribute('href')); if (s) io.observe(s); });
    const topEl = d.getElementById('top'); if (topEl) io.observe(topEl);

    const rev = new IntersectionObserver((eintraege) => {
      eintraege.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('ist-sichtbar'); rev.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    d.querySelectorAll('.reveal, .linie').forEach((el) => rev.observe(el));
  } else {
    d.querySelectorAll('.reveal, .linie').forEach((el) => el.classList.add('ist-sichtbar'));
  }

  const st = d.getElementById('statement');
  if (st && CSS.supports('animation-timeline: view()') && !reduce) {
    st.setAttribute('aria-label', st.textContent);
    let i = 0;
    st.querySelectorAll('span').forEach((teil) => {
      const text = teil.textContent; teil.textContent = '';
      text.split(' ').forEach((wort, k, arr) => {
        const s = d.createElement('span');
        s.className = 'w'; s.setAttribute('aria-hidden', 'true');
        s.style.setProperty('--i', String(i++ % 12));
        s.textContent = wort + (k < arr.length - 1 ? ' ' : '');
        teil.appendChild(s);
      });
    });
  }

  const buehne = d.querySelector('.band--hero');
  if (buehne && !reduce && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const ziele = buehne.querySelectorAll('.nachweis, .band__foto');
    let x = 0, y = 0, wartet = false;
    const male = () => { wartet = false; ziele.forEach((el) => { el.style.setProperty('--mx', x); el.style.setProperty('--my', y); }); };
    const setze = (nx, ny) => { x = nx; y = ny; if (!wartet) { wartet = true; requestAnimationFrame(male); } };
    buehne.addEventListener('pointermove', (e) => {
      const r = buehne.getBoundingClientRect();
      setze(((e.clientX - r.left) / r.width * 2 - 1).toFixed(3), ((e.clientY - r.top) / r.height * 2 - 1).toFixed(3));
    });
    buehne.addEventListener('pointerleave', () => setze(0, 0));
  }

  const form = d.getElementById('anfrage');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = form.elements.name.value.trim().split(' ')[0];
      const box = d.getElementById('danke');
      box.querySelector('.danke__name').textContent = name ? 'Danke, ' + name + '.' : 'Danke.';
      form.hidden = true; box.hidden = false; box.focus();
    });
  }

  const jahr = d.getElementById('jahr');
  if (jahr) jahr.textContent = new Date().getFullYear();
})();
