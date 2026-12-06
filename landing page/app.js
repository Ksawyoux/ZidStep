(function () {
  'use strict';

  /* Where each call to action leads. Left empty until the sign-up flow is decided;
     an empty target shows a short "coming soon" message instead of a dead link. */
  const CTA_TARGETS = { create: '', existing: '', enterprise: '' };

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = (s) => s.replace(/\s+/g, ' ').trim();
  const EN = window.ZS_EN || {};
  let lang = 'fr';

  /* Short strings produced by script, per language. Page copy lives in index.html (French) and en.js. */
  const UI = {
    fr: {
      soon: "Le parcours d'inscription est en préparation. Il sera disponible très bientôt.",
      day: 'Jour', dayShort: 'J', to: 'à', play: 'Lire le parcours', pause: 'Mettre en pause', replay: 'Revoir le parcours',
      menuOpen: 'Ouvrir le menu', menuClose: 'Fermer le menu', langCur: 'FR', langAria: 'Langue : Français',
      who: ['Freelances', 'Auto-entrepreneurs', 'Studios créatifs', 'Agences', 'Commerçants', 'Consultants', 'Cabinets', 'PME']
    },
    en: {
      soon: 'Sign-up is being prepared. It will be available very soon.',
      day: 'Day', dayShort: 'D', to: 'to', play: 'Play the journey', pause: 'Pause', replay: 'Replay the journey',
      menuOpen: 'Open menu', menuClose: 'Close menu', langCur: 'EN', langAria: 'Language: English',
      who: ['Freelancers', 'Auto-entrepreneurs', 'Creative studios', 'Agencies', 'Retailers', 'Consultants', 'Firms', 'SMBs']
    }
  };
  const t = (k) => UI[lang][k];

  // French groups digits with a no-break space, English with commas; the no-break space keeps an amount on one line.
  const money = (n) => {
    const s = Math.abs(n).toLocaleString(lang === 'en' ? 'en-US' : 'fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).replace(/[  ]/g, ' ');
    return (n < 0 ? '−' : '') + s + ' MAD';
  };

  /* The phone in the intelligent-banking scenes shows the same interfaces as the four cards below it.
     Cloned before the copy is indexed so the clones switch language with everything else. */
  $$('#era .era-card .era-ui').forEach((ui) => {
    const s = document.createElement('div');
    s.className = 'era-screen';
    s.append(ui.cloneNode(true));
    $('#era .era-device').append(s);
  });

  /* ---------- page copy: remember the French source once, swap in English on demand ---------- */
  const SKIP = '#sFeed, #sTicks, #sPhase, #sDay, #sTitle, #sText, #sPlay, #who, [data-money], svg, script, style, .toast';
  const textNodes = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    if (!n.textContent.trim() || n.parentElement.closest(SKIP)) continue;
    textNodes.push({ node: n, fr: n.textContent });
  }
  const attrEls = $$('[aria-label]').filter((el) => !el.closest(SKIP) && el.id !== 'menuBtn' && el.id !== 'lang')
    .map((el) => ({ el, fr: el.getAttribute('aria-label') }));
  const meta = $('meta[name="description"]');
  const frTitle = document.title, frDesc = meta.content;
  const tr = (fr) => (lang === 'en' ? EN[norm(fr)] ?? fr : fr);

  function applyCopy() {
    textNodes.forEach(({ node, fr }) => {
      const en = lang === 'en' ? EN[norm(fr)] : null;
      // keep the surrounding whitespace so inline words and punctuation stay spaced as in the source
      // French puts a space before ":" and ";", English does not
      const lead = en != null && /^[:;!?]/.test(en) ? '' : fr.match(/^\s*/)[0];
      node.textContent = en == null ? fr : lead + en + fr.match(/\s*$/)[0];
    });
    attrEls.forEach(({ el, fr }) => el.setAttribute('aria-label', tr(fr)));
    document.title = tr(frTitle);
    meta.content = tr(frDesc);
    $$('[data-money]').forEach((el) => { el.textContent = money(+el.dataset.money); });
    $('#who').innerHTML = t('who').map((w) => `<span>${esc(w)}</span>`).join('');
  }

  /* ---------- hero: the camera moves into the light, then the light becomes the first banking scene ----------
     q (0..1) is progress through the pinned hero. 0-0.2 the copy lifts away, 0.15-0.75 the atmosphere
     scales toward the viewer, 0.55-0.9 the blue of scene 01 fills the frame. The era
     section sits underneath (pulled up by one viewport) and is held hidden until it lines up exactly. */
  const hero = $('#hero'), heroPin = $('.hero-pin', hero), heroBlue = $('.hero-blue', hero), heroCard = $('#heroCard');
  const small = window.matchMedia('(max-width: 680px)');
  const smooth = (x) => x * x * (3 - 2 * x);
  let heroQueued = false;
  function heroFrame() {
    heroQueued = false;
    const still = reduced || small.matches;
    const r = hero.getBoundingClientRect(), vh = heroPin.offsetHeight;
    const q = still ? 0 : Math.min(1, Math.max(0, -r.top / (r.height - vh)));
    hero.style.setProperty('--q', q.toFixed(4));
    hero.style.setProperty('--k', smooth(Math.min(1, Math.max(0, (q - 0.15) / 0.6))).toFixed(4));
    heroBlue.style.opacity = smooth(Math.min(1, Math.max(0, (q - 0.55) / 0.35))).toFixed(3);
    // the card stands up while the copy lifts away, then dissolves into the blue of scene 01
    heroCard.style.setProperty('--c', smooth(Math.min(1, q / 0.42)).toFixed(4));
    heroCard.style.setProperty('--fade', smooth(Math.min(1, Math.max(0, (q - 0.5) / 0.22))).toFixed(4));
    const held = !still && r.bottom > vh + 1;
    if (era.classList.contains('held') !== held) {
      era.classList.toggle('held', held);
      if (!held) { scene = -1; eraFrame(); } // replay scene 01 as the frame hands over
    }
  }
  window.addEventListener('scroll', () => { if (!heroQueued) { heroQueued = true; requestAnimationFrame(heroFrame); } }, { passive: true });
  window.addEventListener('resize', heroFrame);
  small.addEventListener('change', heroFrame);
  // the card leans toward the pointer; only where hovering exists and motion is welcome
  if (!reduced && window.matchMedia('(hover: hover)').matches) {
    heroPin.addEventListener('pointermove', (e) => {
      const r = heroPin.getBoundingClientRect();
      heroCard.style.setProperty('--px', ((e.clientX - r.left) / r.width * 2 - 1).toFixed(3));
      heroCard.style.setProperty('--py', ((e.clientY - r.top) / r.height * 2 - 1).toFixed(3));
    });
    heroPin.addEventListener('pointerleave', () => { heroCard.style.setProperty('--px', 0); heroCard.style.setProperty('--py', 0); });
  }

  /* ---------- intelligent banking ----------
     One progress value p (0..1) over the pinned scroll. Up to 0.66 it walks through four full-screen
     scenes; from 0.68 the backdrop shrinks into the last card while the other cards and the
     heading arrive. The backdrop always carries the art of the card it lands on, so nothing jumps. */
  const era = $('#era');
  const eraPin = $('.era-pin', era), eraBg = $('.era-bg', era), eraScenes = $('.era-scenes', era);
  const eraItems = $$('.era-item', era), eraLast = $('.era-item:last-child .era-card', era);
  const sceneEls = $$('.era-scene', era), dotEls = $$('.era-dots i', era), bgLayers = $$('i', eraBg);
  const screens = $$('.era-screen', era);
  const ease = (x) => 1 - Math.pow(1 - x, 3);
  const clamp01 = (x) => Math.min(1, Math.max(0, x));
  const lerp = (a, b, t) => a + (b - a) * t;

  // restart a card's CSS moment, and count its balance up when it has a starting value
  function goLive(root) {
    root.classList.remove('live');
    void root.offsetWidth;
    root.classList.add('live');
    $$('[data-from]', root).forEach((el) => {
      const from = +el.dataset.from, to = +el.dataset.money, t0 = performance.now();
      if (reduced) { el.textContent = money(to); return; }
      const step = (now) => {
        const k = ease(clamp01((now - t0) / 1100));
        el.textContent = money(Math.round(lerp(from, to, k)));
        if (k < 1 && root.classList.contains('live')) requestAnimationFrame(step);
      };
      el.textContent = money(from);
      setTimeout(() => requestAnimationFrame(step), 1100);
    });
  }

  let eraQueued = false, scene = -1, cardsLive = false;
  function eraFrame() {
    eraQueued = false;
    const still = reduced || small.matches;
    let p = 1;
    if (!still) {
      const r = era.getBoundingClientRect();
      p = clamp01((-r.top / (r.height - window.innerHeight)) * 1.08);
    }

    const next = Math.min(3, Math.floor(clamp01(p / 0.66) * 4));
    if (!still && next !== scene) {
      scene = next;
      sceneEls.forEach((el, i) => el.classList.toggle('on', i === scene));
      dotEls.forEach((el, i) => el.classList.toggle('on', i <= scene));
      bgLayers.forEach((el, i) => el.classList.toggle('on', i === scene));
      screens.forEach((el, i) => el.classList.toggle('on', i === scene));
      goLive(screens[scene]);
    }

    const t = still ? 1 : ease(clamp01((p - 0.68) / 0.2));
    if (t >= 1) {
      eraBg.style.visibility = 'hidden';
      eraScenes.style.visibility = 'hidden';
    } else {
      const pr = eraPin.getBoundingClientRect(), cr = eraLast.getBoundingClientRect();
      Object.assign(eraBg.style, {
        visibility: 'visible',
        left: `${lerp(0, cr.left - pr.left, t)}px`, top: `${lerp(0, cr.top - pr.top, t)}px`,
        width: `${lerp(pr.width, cr.width, t)}px`, height: `${lerp(pr.height, cr.height, t)}px`,
        borderRadius: `${lerp(0, 24, t)}px`
      });
      eraScenes.style.visibility = 'visible';
      eraScenes.style.opacity = (1 - clamp01(t / 0.35)).toFixed(3);
    }

    eraItems.forEach((el, i) => {
      const r = still ? 1 : ease(clamp01((p - 0.74 - i * 0.03) / 0.14));
      el.style.setProperty('--r', r.toFixed(3));
    });
    era.style.setProperty('--h', (still ? 1 : ease(clamp01((p - 0.8) / 0.15))).toFixed(3));

    const show = still ? true : p > 0.8;
    if (show && !cardsLive) { cardsLive = true; $$('.era-card', era).forEach(goLive); }
    if (!show && p < 0.6) cardsLive = false;
  }
  window.addEventListener('scroll', () => { if (!eraQueued) { eraQueued = true; requestAnimationFrame(eraFrame); } }, { passive: true });
  window.addEventListener('resize', eraFrame);
  small.addEventListener('change', eraFrame);
  if (small.matches && !reduced && 'IntersectionObserver' in window) {
    // on phones the cards are a plain row: play their moments when the row scrolls into view
    cardsLive = true;
    const eo = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { goLive(e.target); eo.unobserve(e.target); } }), { threshold: 0.5 });
    $$('.era-card', era).forEach((c) => eo.observe(c));
  }
  eraFrame();
  heroFrame();

  /* ---------- how it works: day scrubber ----------
     A typical SARL path in working days. `until` marks a step still in progress before that day.
     Built per language because amounts are formatted for the reader. */
  const L = (fr, en) => (lang === 'en' ? en : fr);
  const events = () => [
    { d: 1, phase: L('Création', 'Formation'), icon: 'i-doc', title: L('Nom réservé', 'Name reserved'),
      meta: L('Certificat négatif · OMPIC', 'Name certificate · OMPIC'), chip: ['blue', L('Déposé', 'Filed')],
      text: L("Nous déposons la demande de certificat négatif auprès de l'OMPIC et vous proposons des alternatives si le nom est déjà pris.",
        'We file the name certificate request with OMPIC and suggest alternatives if the name is already taken.') },
    { d: 3, phase: L('Création', 'Formation'), icon: 'i-doc', title: L('Statuts signés', 'Articles signed'),
      meta: L('SARL · 2 associés · signature électronique', 'SARL · 2 partners · e-signature'), chip: ['green', L('Signés', 'Signed')],
      text: L("Notre partenaire juridique rédige les statuts. Vous relisez, vous signez en ligne, il s'occupe de la légalisation.",
        'Our legal partner drafts the articles of association. You review, sign online, and they handle the legalisation.') },
    { d: 3, phase: L('Création', 'Formation'), icon: 'i-bank', title: L('Capital déposé chez CIH', 'Capital deposited at CIH'),
      meta: `${money(10000)} · ${L('compte bloqué', 'escrow account')}`, chip: ['green', L('Attestation émise', 'Certificate issued')],
      text: L("Un compte bloqué CIH s'ouvre à votre nom. Il deviendra votre compte pro dès l'immatriculation, sans nouveau dossier.",
        'A CIH escrow account opens in your name. It becomes your business account at registration, with no new application.') },
    { d: 4, until: 12, phase: L('Immatriculation', 'Registration'), icon: 'i-shield', title: L('Immatriculation au CRI', 'CRI registration'),
      meta: 'RC · IF · ICE · CNSS', chip: ['blue', L('En cours', 'In progress')], doneChip: ['green', L('Validée', 'Approved')],
      text: L('Registre de commerce, identifiant fiscal, ICE et affiliation CNSS : nous suivons le dossier et vous prévenons à chaque validation.',
        'Trade register, tax ID, ICE and CNSS enrolment: we follow the file and let you know at every approval.') },
    { d: 12, phase: 'Activation', icon: 'i-card', title: L('Compte pro actif', 'Business account active'),
      meta: L('RIB •••• 5678 · carte virtuelle prête', 'RIB •••• 5678 · virtual card ready'), chip: ['green', L('Actif', 'Active')],
      text: L('Votre ICE et votre RC remplissent automatiquement la vérification bancaire. Carte virtuelle tout de suite, carte physique en route.',
        'Your ICE and RC fill in the bank verification automatically. Virtual card right away, physical card on its way.') },
    { d: 13, phase: L('Activité', 'Trading'), icon: 'i-link', title: L('Première facture envoyée', 'First invoice sent'),
      meta: `INV-1050 · Kenza Design Studio · ${money(8000)}`, chip: ['blue', L('Envoyée', 'Sent')],
      text: L('Une facture avec un lien de paiement CIH, envoyée par WhatsApp en moins d’une minute.',
        'An invoice with a CIH payment link, sent over WhatsApp in under a minute.') },
    { d: 15, phase: L('Premier encaissement', 'First payment'), icon: 'i-down', money: true, title: `+${money(8000)} ${L('reçus', 'received')}`,
      meta: L('Facture INV-1050 passée en « Payée »', 'Invoice INV-1050 marked “Paid”'), chip: ['green', L('Payée', 'Paid')],
      text: L('Le paiement arrive sur votre compte pro, la facture se marque payée et votre solde se met à jour. Votre entreprise encaisse.',
        'The payment lands in your business account, the invoice marks itself paid and your balance updates. Your business is getting paid.') }
  ];
  const MAX = 15;
  const range = $('#sRange'), feed = $('#sFeed'), playBtn = $('#sPlay');
  const KEY_DAYS = [1, 4, 12, 15];
  const EVENT_DAYS = [...new Set(events().map((e) => e.d))];

  function renderTicks() {
    $('#sTicks').innerHTML = EVENT_DAYS.map((d) => {
      const pct = ((d - 1) / (MAX - 1)) * 100;
      return `<span data-d="${d}" class="${KEY_DAYS.includes(d) ? 'key' : ''}" style="left:${pct}%">${t('dayShort')}${d}</span>`;
    }).join('');
  }

  let shown = 0; // how many events were visible last render, to animate only the new ones
  function render(day) {
    const visible = events().filter((e) => e.d <= day);
    const latest = visible[visible.length - 1];
    range.style.setProperty('--fill', `${((day - 1) / (MAX - 1)) * 100}%`);
    range.setAttribute('aria-valuetext', `${t('day')} ${day} : ${latest.title}`);
    $('#sDay').textContent = day;
    $('#sPhase').textContent = latest.phase;
    $('#sTitle').textContent = latest.title;
    $('#sText').textContent = latest.text;
    $$('#sTicks span').forEach((s) => s.classList.toggle('on', +s.dataset.d <= day));

    feed.innerHTML = visible.slice().reverse().map((e, i) => {
      const chip = e.until && day >= e.until ? e.doneChip : e.chip;
      const isNew = visible.length > shown && i < visible.length - shown;
      return `<li class="ev${i === 0 ? ' latest' : ''}${e.money ? ' money' : ''}${isNew && !reduced ? ' enter' : ''}">
        <span class="ico"><svg class="i" aria-hidden="true"><use href="#${e.icon}"/></svg></span>
        <span><b>${esc(e.title)}</b><small>${t('day')} ${e.d}${e.until ? ` ${t('to')} ${e.until}` : ''} · ${esc(e.meta)}</small></span>
        <span class="chip ${chip[0]}">${esc(chip[1])}</span></li>`;
    }).join('');
    shown = visible.length;
  }

  let timer = null, played = false;
  function setPlayIcon(playing) {
    const atEnd = +range.value >= MAX;
    playBtn.innerHTML = `<svg class="i" aria-hidden="true"><use href="#${playing ? 'i-pause' : atEnd ? 'i-replay' : 'i-play'}"/></svg>`;
    playBtn.setAttribute('aria-label', playing ? t('pause') : atEnd ? t('replay') : t('play'));
  }
  function stop() { clearInterval(timer); timer = null; setPlayIcon(false); }
  function play() {
    if (+range.value >= MAX) { range.value = 1; shown = 0; render(1); }
    clearInterval(timer);
    timer = setInterval(() => {
      const next = +range.value + 1;
      range.value = next; render(next);
      if (next >= MAX) stop();
    }, 520);
    setPlayIcon(true);
  }
  playBtn.addEventListener('click', () => (timer ? stop() : play()));
  range.addEventListener('input', () => { stop(); render(+range.value); });

  // Play once on first view so the section explains itself; the visitor can take over at any moment.
  if (!reduced && 'IntersectionObserver' in window) {
    const so = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting && !played) { played = true; so.disconnect(); play(); }
    }), { threshold: 0.45 });
    so.observe($('#scrub'));
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden && timer) stop(); });

  /* ---------- calls to action ---------- */
  let toastTimer;
  function toast(msg) {
    let el = $('.toast');
    if (!el) { el = document.createElement('div'); el.className = 'toast'; el.setAttribute('role', 'status'); document.body.append(el); }
    el.textContent = msg;
    clearTimeout(toastTimer); toastTimer = setTimeout(() => el.remove(), 3600);
  }
  $$('[data-cta]').forEach((a) => {
    const target = CTA_TARGETS[a.dataset.cta];
    if (target) { a.href = target; return; }
    a.addEventListener('click', (e) => { e.preventDefault(); toast(t('soon')); });
  });

  /* ---------- header: adapts to what is under it, steps aside while reading down ---------- */
  const top = $('#top');
  const menuBtn = $('#menuBtn'), mobileNav = $('#mobileNav');
  const dds = $$('.dd', top);
  const anyOpen = () => mobileNav.classList.contains('open') || dds.some((d) => $('.dd-btn', d).getAttribute('aria-expanded') === 'true');
  const under = (el, y) => { const r = el.getBoundingClientRect(); return r.top <= y && r.bottom >= y && r.height > 0; };
  let lastY = window.scrollY, navQueued = false;
  function navFrame() {
    navQueued = false;
    const y = top.offsetHeight / 2;
    // dark = a gradient or dark band sits under the bar: the hero, the dark bands, or the full-screen era scenes
    const eraFull = getComputedStyle(eraBg).display !== 'none' && eraBg.style.visibility === 'visible';
    top.classList.toggle('dark', $$('#hero, .band').some((el) => under(el, y)) || (eraFull && under(eraBg, y)));
    const cur = window.scrollY;
    if (Math.abs(cur - lastY) > 6) {
      top.classList.toggle('away', cur > lastY && cur > 120 && !anyOpen() && !top.contains(document.activeElement));
      lastY = cur;
    }
  }
  window.addEventListener('scroll', () => { if (!navQueued) { navQueued = true; requestAnimationFrame(navFrame); } }, { passive: true });
  window.addEventListener('resize', navFrame);
  top.addEventListener('focusin', () => top.classList.remove('away'));
  navFrame();

  const setDd = (dd, open) => $('.dd-btn', dd).setAttribute('aria-expanded', String(open));
  const closeDds = (except) => dds.forEach((d) => { if (d !== except) setDd(d, false); });
  const canHover = window.matchMedia('(hover: hover)');
  dds.forEach((dd) => {
    const btn = $('.dd-btn', dd);
    btn.addEventListener('click', () => { const open = btn.getAttribute('aria-expanded') !== 'true'; closeDds(dd); setDd(dd, open); });
    dd.addEventListener('mouseenter', () => { if (canHover.matches) { closeDds(dd); setDd(dd, true); } });
    dd.addEventListener('mouseleave', () => { if (canHover.matches) setDd(dd, false); });
    $$('a', dd).forEach((a) => a.addEventListener('click', () => closeDds()));
  });
  document.addEventListener('click', (e) => { if (!e.target.closest('.dd')) closeDds(); });

  const setMenu = (open) => {
    mobileNav.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', open);
    menuBtn.setAttribute('aria-label', open ? t('menuClose') : t('menuOpen'));
  };
  menuBtn.addEventListener('click', () => setMenu(!mobileNav.classList.contains('open')));
  $$('a', mobileNav).forEach((a) => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    const openDd = dds.find((d) => $('.dd-btn', d).getAttribute('aria-expanded') === 'true');
    if (openDd) { closeDds(); $('.dd-btn', openDd).focus(); }
    else if (mobileNav.classList.contains('open')) { setMenu(false); menuBtn.focus(); }
  });

  if (!reduced && 'IntersectionObserver' in window) {
    // Reveal just before an element enters, and anything already scrolled past (hash link, fast scroll), so nothing stays faded.
    const rv = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting || e.boundingClientRect.top < 0) { e.target.classList.add('in'); rv.unobserve(e.target); }
    }), { rootMargin: '0px 0px 12% 0px', threshold: 0 });
    $$('.rv').forEach((el) => rv.observe(el));
  } else {
    $$('.rv').forEach((el) => el.classList.add('in'));
  }

  /* ---------- features bento: one moment per panel, never all four at once ----------
     Each panel plays when it scrolls into view (the second panel of a row waits a beat) and replays on
     hover. The pointer position drives the panel's light and the card sheen. */
  const bento = $('#bento');
  const playPanel = (bp) => { bp.classList.remove('is-playing'); void bp.offsetWidth; bp.classList.add('is-playing'); };
  if (!reduced && 'IntersectionObserver' in window) {
    bento.classList.add('armed');
    const bo = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      bo.unobserve(e.target);
      setTimeout(() => playPanel(e.target), (Array.prototype.indexOf.call(bento.children, e.target) % 2) * 450);
    }), { threshold: 0.45 });
    $$('.bp', bento).forEach((bp) => bo.observe(bp));
  }
  $$('.bp', bento).forEach((bp) => {
    bp.addEventListener('mouseenter', () => { if (!reduced && canHover.matches && bp.classList.contains('is-playing')) playPanel(bp); });
    bp.addEventListener('pointermove', (e) => {
      const r = bp.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width) * 100, y = ((e.clientY - r.top) / r.height) * 100;
      bp.style.setProperty('--mx', `${x.toFixed(1)}%`);
      bp.style.setProperty('--my', `${y.toFixed(1)}%`);
      bp.style.setProperty('--sx', `${x.toFixed(1)}%`);
    });
  });

  /* ---------- plans: each track opens its three formulas ----------
     Same formulas as the prototype's Plans screen. No prices: they are a draft until launch. */
  const TIERS = () => ({
    launch: [
      ['Launch Essential', [L('Création de société guidée', 'Guided company creation'), L('Demande de compte pro CIH', 'CIH business account application'), L('1 carte physique, 1 carte virtuelle', '1 physical card, 1 virtual card'), L('15 factures par mois', '15 invoices a month'), L('Scan de reçus : 10 par mois', 'Receipt scanning: 10 a month'), L('Copilot : limité', 'Copilot: limited')]],
      ['Launch Plus', [L('Tout Essential, et :', 'Everything in Essential, plus:'), L('5 cartes virtuelles', '5 virtual cards'), L('100 factures par mois', '100 invoices a month'), L("Tenue comptable jusqu'à 30 écritures par mois", 'Bookkeeping up to 30 entries a month'), L('Déclarations fiscales standard', 'Standard tax filings'), L('1 consultation juridique par trimestre', '1 legal consultation a quarter')]],
      ['Launch Premium', [L('Tout Plus, et :', 'Everything in Plus, plus:'), L('3 cartes physiques, 15 virtuelles', '3 physical, 15 virtual cards'), L('Factures illimitées', 'Unlimited invoices'), L("Paie jusqu'à 5 salariés", 'Payroll up to 5 employees'), L('1 consultation juridique par mois', '1 legal consultation a month'), L('Conseiller dédié', 'Dedicated advisor')]]
    ],
    business: [
      ['Business Free', [L('Demande de compte professionnel', 'Business account application'), L('1 carte physique, 1 carte virtuelle', '1 physical card, 1 virtual card'), L('5 factures par mois', '5 invoices a month'), L('Tableau de bord essentiel', 'Basic dashboard'), L('Copilot : 5 demandes par mois', 'Copilot: 5 requests a month')]],
      ['Business Pro', [L('3 utilisateurs, 5 cartes virtuelles', '3 users, 5 virtual cards'), L('Factures et relances illimitées', 'Unlimited invoices and reminders'), L('Catégorisation automatique des dépenses', 'Automatic expense categories'), L('Prévision de trésorerie à 30 jours', '30-day cash flow forecast'), L('Accès pour votre comptable', 'Accountant access'), L('Copilot : 50 demandes par mois', 'Copilot: 50 requests a month')]],
      ['Business Max', [L('10 utilisateurs, 3 cartes physiques, 20 virtuelles', '10 users, 3 physical, 20 virtual cards'), L("Circuits d'approbation des paiements", 'Payment approval workflows'), L('Prévision à 90 jours', '90-day forecast'), L('Intégrations comptables avancées', 'Advanced accounting integrations'), L('Copilot : 200 demandes par mois', 'Copilot: 200 requests a month')]]
    ],
    enterprise: [
      ['Enterprise Team', [L('5 à 20 salariés, 10 utilisateurs', '5–20 employees, 10 users'), L('3 départements avec budgets', '3 departments with budgets'), L("2 niveaux d'approbation", '2 approval levels'), L('Fournisseurs et paiements groupés', 'Suppliers and batch payments'), L('Prévision à 90 jours', '90-day forecast')]],
      ['Enterprise Scale', [L('20 à 75 salariés, 30 utilisateurs', '20–75 employees, 30 users'), L("10 départements, 5 niveaux d'approbation", '10 departments, 5 approval levels'), L("Détection d'anomalies", 'Anomaly detection'), L('Intégration ERP standard', 'Standard ERP integration'), L('Prévision à 180 jours, chargé de compte', '180-day forecast, account manager')]],
      ['Enterprise Corporate', [L('Au-delà de 75 salariés', '75+ employees'), L('Utilisateurs, cartes et approbations sur mesure', 'Custom users, cards and approvals'), L('Prévision à 365 jours', '365-day forecast'), L('Accès API avancé', 'Advanced API access'), L('Niveaux de service contractuels', 'Contractual service levels')]]
    ]
  });
  const tiers = $('#tiers'), trackBtns = $$('.offer-more'), tiersCta = $('#tiersCta');
  tiersCta.addEventListener('click', (e) => { if (!CTA_TARGETS[tiersCta.dataset.target]) { e.preventDefault(); toast(t('soon')); } });
  let openTrack = null;
  function renderTiers() {
    if (!openTrack) return;
    const name = openTrack[0].toUpperCase() + openTrack.slice(1);
    $('#tiersTitle').textContent = L(`Les formules ${name}`, `${name} plans`);
    // the track's one action lives here, next to the formulas, instead of on every card
    const [cta, label] = { launch: ['create', L('Créer ma société', 'Start my company')], business: ['existing', L('Ouvrir un compte', 'Open an account')], enterprise: ['enterprise', L('Nous contacter', 'Contact us')] }[openTrack];
    tiersCta.dataset.target = cta;
    tiersCta.href = CTA_TARGETS[cta] || '#';
    $('span', tiersCta).textContent = label;
    $('#tiersGrid').innerHTML = TIERS()[openTrack].map(([n, f]) =>
      `<div class="tier"><h4>${esc(n)}</h4><ul>${f.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>`).join('');
  }
  function setTrack(k) {
    openTrack = openTrack === k ? null : k;
    trackBtns.forEach((b) => b.setAttribute('aria-expanded', String(b.dataset.track === openTrack)));
    tiers.hidden = !openTrack;
    tiers.dataset.track = openTrack || '';
    renderTiers();
    if (openTrack) tiers.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'nearest' });
  }
  trackBtns.forEach((b) => b.addEventListener('click', () => setTrack(b.dataset.track)));
  // "+ More advantages" only ever opens its track's formulas; closing stays on the Explore button
  $$('.offer-plus').forEach((b) => b.addEventListener('click', () => {
    if (openTrack === b.dataset.track) tiers.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'nearest' });
    else setTrack(b.dataset.track);
  }));

  /* ---------- language ---------- */
  const langBtn = $('#lang');
  function setLang(next, persist) {
    lang = next === 'en' ? 'en' : 'fr';
    document.documentElement.lang = lang;
    $('.toast')?.remove();
    applyCopy();
    renderTicks();
    shown = Number.MAX_SAFE_INTEGER; // a language switch is not new progress: don't replay the entry animation
    render(+range.value);
    setPlayIcon(Boolean(timer));
    setMenu(mobileNav.classList.contains('open'));
    renderTiers();
    $('#langCur').textContent = t('langCur');
    langBtn.setAttribute('aria-label', t('langAria'));
    $$('#ddLang [data-lang]').forEach((b) => b.setAttribute('aria-current', String(b.dataset.lang === lang)));
    if (persist) {
      try { localStorage.setItem('zs-lang', lang); } catch (e) { /* storage blocked: the choice still applies for this visit */ }
      const url = new URL(location.href);
      url.searchParams.set('lang', lang);
      history.replaceState(null, '', url);
    }
  }
  $$('#ddLang [data-lang]').forEach((b) => b.addEventListener('click', () => { setLang(b.dataset.lang, true); closeDds(); langBtn.focus(); }));

  let initial = new URLSearchParams(location.search).get('lang');
  if (!initial) { try { initial = localStorage.getItem('zs-lang'); } catch (e) { initial = null; } }
  setLang(initial || 'fr', false);
  shown = 1; // the first event is on screen from the start; later ones animate in
})();
