/* Plan family pages (launch.html, business.html, enterprise.html).
   One renderer for all three: the page's <body data-family> picks the family in plans-data.js.
   The header and footer are static French markup translated with en.js, like the homepage;
   everything inside <main> is rendered here from the data model. */
(function () {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = (s) => s.replace(/\s+/g, ' ').trim();
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const FAMILIES = ['launch', 'business', 'enterprise'];
  const FAM = document.body.dataset.family;
  const P = window.ZS_PLANS[FAM];
  const EN = window.ZS_EN || {};

  // Where the tier actions lead. The demo's Plans screen exists; it cannot preselect a family or tier.
  const DEMO_PLANS = '../index.html#plans';

  let lang = 'fr';
  let billing = 'monthly';
  let diffOnly = false;
  let highlighted = -1;
  const tx = (o) => o[lang];
  const L = (fr, en) => (lang === 'en' ? en : fr);

  const UI = () => ({
    back: L('Toutes les offres', 'All plans'),
    families: L('Familles de formules', 'Plan families'),
    compare: L('Comparer les formules', 'Compare plans'),
    compareAll: L('Comparer toutes les fonctionnalités', 'Compare all features'),
    billing: L('Facturation', 'Billing'),
    monthly: L('Mensuelle', 'Monthly'),
    annual: L("Annuelle, payée d'avance", 'Annual, paid upfront'),
    perMonth: L('/ mois', '/ month'),
    perYear: L("/ an, payé d'avance", '/ year, paid upfront'),
    from: L('À partir de', 'From'),
    free: L('Gratuit', 'Free'),
    custom: L('Sur mesure', 'Custom'),
    total12: L('Total sur 12 mois', '12-month total'),
    commit12: L('engagement de 12 mois', '12-month commitment'),
    try: (n) => L(`Essayer ${n} dans la démo`, `Try ${n} in the demo`),
    details: (n) => L(`Voir le détail de ${n}`, `View ${n} details`),
    demoNote: L("La démo s'ouvre sur son écran Formules, en anglais, avec des données bancaires simulées.", 'The demo opens on its Plans screen, in English, with simulated banking data.'),
    caveat: L(
      "L'ouverture du compte, l'émission des cartes, l'exécution des paiements et les contrôles de cartes dépendent de l'accord de la banque partenaire et des services bancaires disponibles. Aucun crédit, aucune approbation et aucun délai d'activation ne sont garantis. Les visuels de cartes sont des illustrations.",
      'Partner bank approval and available banking capabilities determine account opening, card issuance, payment execution and card controls. No credit, approval or activation time is guaranteed. Card images are illustrations.'),
    featuresTitle: L('Toutes les fonctionnalités', 'All features'),
    diff: L('Afficher uniquement les différences', 'Show differences only'),
    feature: L('Fonctionnalité', 'Feature'),
    yes: L('Inclus', 'Included'),
    no: L('Non disponible', 'Not available'),
    scroll: L('Tableau comparatif, défilement horizontal possible', 'Comparison table, scrolls horizontally'),
    pricingGroup: L('Tarifs', 'Pricing'),
    rowMonthly: L('Prix mensuel', 'Monthly price'),
    rowTotal: L('Total sur 12 mois', '12-month total'),
    rowAnnual: L("Paiement annuel d'avance", 'Annual upfront payment'),
    tierCol: (n) => `${P.name} ${n}`,
    noDiff: L('Aucune différence dans ce groupe.', 'No differences in this group.'),
    langCur: L('FR', 'EN'), langAria: L('Langue : Français', 'Language: English'),
    menuOpen: L('Ouvrir le menu', 'Open menu'), menuClose: L('Fermer le menu', 'Close menu'),
    soon: L("Le parcours d'inscription est en préparation. Il sera disponible très bientôt.", 'Sign-up is being prepared. It will be available very soon.')
  });

  // French groups digits with a no-break space, English with commas (matches the source tables).
  const mad = (n) => `${n.toLocaleString(lang === 'en' ? 'en-US' : 'fr-FR').replace(/[  ]/g, ' ')} MAD`;

  /* ---------- links keep the language across pages ---------- */
  function withState(base) {
    const [path, hash = ''] = base.split('#');
    const q = new URLSearchParams();
    q.set('lang', lang);
    return `${path}?${q}${hash ? `#${hash}` : ''}`;
  }
  const pageHref = (base) => withState(base);

  /* ---------- static chrome copy (header, footer): French source, English from en.js ---------- */
  const SKIP = '#main, svg, script, style, .toast, #langCur';
  const textNodes = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    if (!n.textContent.trim() || n.parentElement.closest(SKIP)) continue;
    textNodes.push({ node: n, fr: n.textContent });
  }
  const attrEls = $$('[aria-label]').filter((el) => !el.closest(SKIP) && el.id !== 'menuBtn' && el.id !== 'lang')
    .map((el) => ({ el, fr: el.getAttribute('aria-label') }));
  // header and footer links into the homepage or another family page get the language added
  const keepLinks = $$('a[href]').filter((a) => !a.closest('#main') && /^(index|launch|business|enterprise)\.html/.test(a.getAttribute('href')))
    .map((a) => ({ a, base: a.getAttribute('href') }));

  function applyChrome() {
    textNodes.forEach(({ node, fr }) => {
      const en = lang === 'en' ? EN[norm(fr)] : null;
      node.textContent = en == null ? fr : fr.match(/^\s*/)[0] + en + fr.match(/\s*$/)[0];
    });
    attrEls.forEach(({ el, fr }) => el.setAttribute('aria-label', lang === 'en' ? EN[norm(fr)] ?? fr : fr));
    keepLinks.forEach(({ a, base }) => { a.href = withState(base); });
    document.title = `ZidStep ${P.name} · ${tx(P.headline).replace(/\.$/, '')}`;
    $('meta[name="description"]').content = tx(P.audience);
    const u = UI();
    $('#langCur').textContent = u.langCur;
    $('#lang').setAttribute('aria-label', u.langAria);
    $$('#ddLang [data-lang]').forEach((b) => b.setAttribute('aria-current', String(b.dataset.lang === lang)));
  }

  /* ---------- rendering ---------- */
  const art = () => {
    if (P.art === 'fan') {
      return '<div class="pp-art pp-fan" aria-hidden="true">' + ['f3', 'f2', 'f1'].map((c) =>
        `<img class="${c}" src="assets/zidstep-card.png" alt="" width="880" height="555" decoding="async">`).join('') + '</div>';
    }
    const src = P.art === 'silver' ? 'assets/zidstep-card-silver.png' : 'assets/zidstep-card.png';
    return `<div class="pp-art pp-one" aria-hidden="true"><img src="${src}" alt="" width="880" height="555" fetchpriority="high" decoding="async"></div>`;
  };

  function priceBlock(p) {
    const u = UI();
    if (billing === 'monthly') {
      const main = `${p.from ? `<span class="pp-from">${u.from}</span> ` : ''}<b class="num">${mad(p.month)}</b> <span>${u.perMonth}</span>`;
      const sub = p.total != null ? `<p class="pp-price-sub">${u.total12} : <span class="num">${mad(p.total)}</span> · ${u.commit12}</p>`.replace(' : ', lang === 'en' ? ': ' : ' : ') : '';
      return `<div class="pp-price">${main}</div>${sub}`;
    }
    if (p.year === 'free') return `<div class="pp-price"><b>${u.free}</b></div>`;
    if (p.year === 'custom') return `<div class="pp-price"><b>${u.custom}</b></div>`;
    const sub = p.total != null ? `<p class="pp-price-sub">${u.commit12.charAt(0).toUpperCase() + u.commit12.slice(1)}</p>` : '';
    return `<div class="pp-price"><b class="num">${mad(p.year)}</b> <span>${u.perYear}</span></div>${sub}`;
  }

  function tierCard(tier, i) {
    const u = UI();
    const action = P.action === 'demo'
      ? `<a class="btn pp-act${tier.label ? ' pp-act-main' : ''}" href="${DEMO_PLANS}"><span>${esc(u.try(tier.name))}</span><svg class="i" aria-hidden="true"><use href="#i-arrow"/></svg></a>`
      : `<button class="btn pp-act${tier.label ? ' pp-act-main' : ''}" type="button" data-details="${i}"><span>${esc(u.details(tier.name))}</span><svg class="i" aria-hidden="true"><use href="#i-down"/></svg></button>`;
    return `<article class="pp-tier${tier.label ? ' pp-tier-mid' : ''}${highlighted === i ? ' is-hl' : ''}" aria-labelledby="tier-${i}">
      <div class="pp-tier-h">
        <h3 id="tier-${i}"><span class="pp-fam">${P.name}</span> ${esc(tier.name)}</h3>
        ${tier.label ? `<span class="chip pp-label">${esc(tx(tier.label))}</span>` : ''}
      </div>
      <p class="pp-fit">${esc(tx(tier.fit))}</p>
      <div class="pp-price-box">${priceBlock(tier.price)}</div>
      <ul class="pp-hl">${tier.highlights.map((h) => `<li><svg class="i" aria-hidden="true"><use href="#i-check"/></svg><span>${esc(tx(h))}</span></li>`).join('')}</ul>
      ${action}
    </article>`;
  }

  const cellKey = (v) => (v === true ? 'Y' : v === false ? 'N' : v.fr);
  function cell(v) {
    const u = UI();
    if (v === true) return `<span class="pp-yes"><svg class="i" aria-hidden="true"><use href="#i-check"/></svg>${u.yes}</span>`;
    if (v === false) return `<span class="pp-no"><span aria-hidden="true">–</span>${u.no}</span>`;
    return `<span class="pp-val">${esc(tx(v))}</span>`;
  }

  function pricingGroup() {
    const u = UI();
    const rows = [[u.rowMonthly, P.tiers.map((t) => `${t.price.from ? `${u.from} ` : ''}${mad(t.price.month)}`)]];
    if (P.tiers[0].price.total != null) rows.push([u.rowTotal, P.tiers.map((t) => mad(t.price.total))]);
    rows.push([u.rowAnnual, P.tiers.map((t) => (t.price.year === 'free' ? u.free : t.price.year === 'custom' ? u.custom : mad(t.price.year)))]);
    return `<tbody class="pp-grp pp-grp-price"><tr><th scope="colgroup" colspan="4"><span>${u.pricingGroup}</span></th></tr>
      ${rows.map(([name, vals]) => `<tr><th scope="row">${esc(name)}</th>${vals.map((v) => `<td><span class="pp-val num">${esc(v)}</span></td>`).join('')}</tr>`).join('')}</tbody>`;
  }

  function table() {
    const u = UI();
    const groups = P.groups.map((g) => {
      const rows = g.rows.map(([name, vals, note]) => {
        const same = vals.every((v) => cellKey(v) === cellKey(vals[0]));
        return `<tr${same ? ' data-same' : ''}><th scope="row">${esc(tx(name))}${note ? `<small class="pp-note">${esc(tx(note))}</small>` : ''}</th>${vals.map((v) => `<td>${cell(v)}</td>`).join('')}</tr>`;
      }).join('');
      const allSame = g.rows.every(([, vals]) => vals.every((v) => cellKey(v) === cellKey(vals[0])));
      return `<tbody class="pp-grp"${allSame ? ' data-same' : ''}><tr><th scope="colgroup" colspan="4"><span>${esc(tx(g.name))}</span></th></tr>${rows}</tbody>`;
    }).join('');
    return `<div class="pp-scroll" role="region" aria-labelledby="h-features" tabindex="0">
      <table class="pp-table${diffOnly ? ' diff-only' : ''}"${highlighted >= 0 ? ` data-hl="${highlighted}"` : ''}>
        <caption class="sr">${esc(u.featuresTitle)} · ${P.name}</caption>
        <thead><tr><th scope="col">${u.feature}</th>${P.tiers.map((t) => `<th scope="col">${esc(t.name)}</th>`).join('')}</tr></thead>
        ${pricingGroup()}${groups}
      </table></div>`;
  }

  function render() {
    const u = UI();
    const nav = `<nav class="pp-sub" aria-label="${u.families}">
        <a class="pp-back" href="${pageHref('index.html#offres')}"><svg class="i" aria-hidden="true"><use href="#i-arrow"/></svg>${u.back}</a>
        <div class="pp-seg">${FAMILIES.map((f) => `<a href="${pageHref(`${f}.html`)}"${f === FAM ? ' aria-current="page"' : ''}>${window.ZS_PLANS[f].name}</a>`).join('')}</div>
      </nav>`;
    const steps = P.steps ? `<ol class="pp-steps">${P.steps.map((s) => `<li>${esc(tx(s))}</li>`).join('')}</ol>` : '';
    const billingBar = `<div class="pp-billing-bar">
        <fieldset class="pp-billing"><legend>${u.billing}</legend>
          <label><input type="radio" name="billing" value="monthly"${billing === 'monthly' ? ' checked' : ''}><span>${u.monthly}</span></label>
          <label><input type="radio" name="billing" value="annual"${billing === 'annual' ? ' checked' : ''}><span>${u.annual}</span></label>
        </fieldset></div>`;

    $('#main').innerHTML = `
      <section class="pp-hero pp-${FAM}" aria-labelledby="h-plan">
        <div class="wrap">
          ${nav}
          <div class="pp-hero-in">
            <div class="pp-copy">
              <p class="pp-eyebrow">${esc(tx(P.eyebrow))}</p>
              <h1 id="h-plan">${esc(tx(P.headline))}</h1>
              <p class="pp-aud">${esc(tx(P.audience))}</p>
              ${steps}
              <a class="btn btn-white pp-cta" href="#compare"><span>${u.compare}</span><svg class="i" aria-hidden="true"><use href="#i-down"/></svg></a>
            </div>
            ${art()}
          </div>
        </div>
      </section>

      <section class="pp-compare pp-${FAM}" id="compare" aria-labelledby="h-compare">
        <div class="wrap">
          <div class="pp-compare-h">
            <div>
              <h2 id="h-compare">${esc(tx(P.compareHeading))}</h2>
              ${P.cue ? `<p class="pp-cue">${esc(tx(P.cue))}</p>` : ''}
            </div>
            ${billingBar}
          </div>
          <div class="pp-tiers">${P.tiers.map(tierCard).join('')}</div>
          <div class="pp-after">
            ${P.terms ? `<p class="pp-terms">${esc(tx(P.terms))}</p>` : ''}
            ${P.prep ? `<p class="pp-terms">${esc(tx(P.prep))}</p>` : ''}
            ${P.action === 'demo' ? `<p class="fine">${u.demoNote}</p>` : ''}
            <a class="pp-all" href="#features">${u.compareAll}<svg class="i" aria-hidden="true"><use href="#i-down"/></svg></a>
          </div>
        </div>
      </section>

      <section class="pp-features" id="features" aria-labelledby="h-features">
        <div class="wrap">
          <div class="pp-features-h">
            <h2 id="h-features">${u.featuresTitle}</h2>
            <label class="pp-diff"><input type="checkbox" id="diffOnly"${diffOnly ? ' checked' : ''}><span>${u.diff}</span></label>
          </div>
          ${table()}
          ${P.footnote ? `<p class="fine pp-foot">${esc(tx(P.footnote))}</p>` : ''}
          <p class="fine pp-foot">${u.caveat}</p>
        </div>
      </section>

      <section class="pp-cross" aria-label="${esc(tx(P.cross.link))}">
        <div class="wrap"><p>${esc(tx(P.cross.text))} <a href="${pageHref(P.cross.href)}">${esc(tx(P.cross.link))}<svg class="i" aria-hidden="true"><use href="#i-arrow"/></svg></a></p></div>
      </section>`;
    bind();
  }

  function setHighlight(i) {
    highlighted = i;
    $$('.pp-tier').forEach((el, k) => el.classList.toggle('is-hl', k === i));
    const tbl = $('.pp-table');
    if (i >= 0) tbl.dataset.hl = String(i); else delete tbl.dataset.hl;
  }

  function bind() {
    $('#diffOnly').addEventListener('change', (e) => { diffOnly = e.target.checked; $('.pp-table').classList.toggle('diff-only', diffOnly); });
    $$('input[name="billing"]').forEach((r) => r.addEventListener('change', () => {
      billing = r.value;
      $('.pp-tiers').innerHTML = P.tiers.map(tierCard).join('');
      bindDetails();
    }));
    bindDetails();
  }
  // Enterprise has no contact route yet: the tier action opens that tier's column in the comparison instead
  function bindDetails() {
    $$('[data-details]').forEach((b) => b.addEventListener('click', () => {
      setHighlight(+b.dataset.details);
      const region = $('.pp-scroll');
      $('#features').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
      region.focus({ preventScroll: true });
    }));
  }

  /* ---------- toast for calls to action that are not live yet ---------- */
  let toastTimer;
  function toast(msg) {
    let el = $('.toast');
    if (!el) { el = document.createElement('div'); el.className = 'toast'; el.setAttribute('role', 'status'); document.body.append(el); }
    el.textContent = msg;
    clearTimeout(toastTimer); toastTimer = setTimeout(() => el.remove(), 3600);
  }
  $$('[data-cta]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); toast(UI().soon); }));

  /* ---------- header: same behaviour as the homepage ---------- */
  const top = $('#top'), menuBtn = $('#menuBtn'), mobileNav = $('#mobileNav');
  const dds = $$('.dd', top);
  const anyOpen = () => mobileNav.classList.contains('open') || dds.some((d) => $('.dd-btn', d).getAttribute('aria-expanded') === 'true');
  let lastY = window.scrollY, navQueued = false;
  function navFrame() {
    navQueued = false;
    const y = top.offsetHeight / 2, hero = $('.pp-hero');
    const r = hero ? hero.getBoundingClientRect() : null;
    top.classList.toggle('dark', Boolean(r && r.top <= y && r.bottom >= y));
    const cur = window.scrollY;
    if (Math.abs(cur - lastY) > 6) {
      top.classList.toggle('away', cur > lastY && cur > 120 && !anyOpen() && !top.contains(document.activeElement));
      lastY = cur;
    }
  }
  window.addEventListener('scroll', () => { if (!navQueued) { navQueued = true; requestAnimationFrame(navFrame); } }, { passive: true });
  window.addEventListener('resize', navFrame);
  top.addEventListener('focusin', () => top.classList.remove('away'));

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
    menuBtn.setAttribute('aria-label', open ? UI().menuClose : UI().menuOpen);
  };
  menuBtn.addEventListener('click', () => setMenu(!mobileNav.classList.contains('open')));
  $$('a', mobileNav).forEach((a) => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    const openDd = dds.find((d) => $('.dd-btn', d).getAttribute('aria-expanded') === 'true');
    if (openDd) { closeDds(); $('.dd-btn', openDd).focus(); } else if (mobileNav.classList.contains('open')) { setMenu(false); menuBtn.focus(); }
  });

  /* ---------- language ---------- */
  function setLang(next, persist) {
    lang = next === 'en' ? 'en' : 'fr';
    document.documentElement.lang = lang;
    $('.toast')?.remove();
    applyChrome();
    render();
    setMenu(mobileNav.classList.contains('open'));
    if (persist) {
      try { localStorage.setItem('zs-lang', lang); } catch (e) { /* storage blocked: the choice still applies for this visit */ }
      const url = new URL(location.href);
      url.searchParams.set('lang', lang);
      history.replaceState(null, '', url);
    }
  }
  $$('#ddLang [data-lang]').forEach((b) => b.addEventListener('click', () => { setLang(b.dataset.lang, true); closeDds(); $('#lang').focus(); }));

  let initial = new URLSearchParams(location.search).get('lang');
  if (!initial) { try { initial = localStorage.getItem('zs-lang'); } catch (e) { initial = null; } }
  setLang(initial || 'fr', false);
  navFrame();
  // the sections are rendered by script, so a direct link to #compare or #features lands after rendering
  const target = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));
  if (target) target.scrollIntoView();
})();
