(function () {
  'use strict';

  /* Where each call to action leads. Left empty until the sign-up flow is decided;
     an empty target shows a short "coming soon" message instead of a dead link. */
  const CTA_TARGETS = { create: '', existing: '', enterprise: '' };

  const AR = window.ZS_AR || {};
  const FR = {};
  const FR_EXTRA = { 'cta.soon': "Le parcours d'inscription est en préparation. Il sera disponible très bientôt." };
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 'fr';

  const t = (key) => (lang === 'ar' ? AR[key] : FR[key] || FR_EXTRA[key]) ?? FR[key] ?? key;
  const L = (o) => (o == null ? '' : typeof o === 'string' ? o : o[lang]);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // French grouping uses a narrow no-break space; Arabic pages keep Western digits with the dirham written out.
  const money = (n) => {
    const s = Math.abs(n).toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).replace(/[\u202F ]/g, '\u00A0');
    return (n < 0 ? '−' : '') + s + (lang === 'ar' ? ' درهم' : ' MAD');
  };

  /* ---------- copy capture ---------- */
  $$('[data-t]').forEach((el) => { const k = el.dataset.t; if (!(k in FR)) FR[k] = el.innerHTML; });
  $$('[data-t-attr]').forEach((el) => {
    el.dataset.tAttr.split(';').forEach((pair) => {
      const [attr, key] = pair.split(':');
      if (!(key in FR)) FR[key] = el.getAttribute(attr) || '';
    });
  });

  /* ---------- audience row ---------- */
  const WHO = {
    fr: ['Freelances', 'Auto-entrepreneurs', 'Studios créatifs', 'Agences', 'Commerçants', 'Consultants', 'Cabinets', 'PME'],
    ar: ['المستقلون', 'المقاولون الذاتيون', 'الاستوديوهات الإبداعية', 'الوكالات', 'التجار', 'المستشارون', 'المكاتب', 'المقاولات الصغرى والمتوسطة']
  };
  function renderWho() {
    $('#who').innerHTML = WHO[lang].map((w) => `<span>${esc(w)}</span>`).join('');
  }

  /* ---------- journey ---------- */
  const ok = (fr, ar) => ['ok', { fr, ar }];
  const live = (fr, ar) => ['live', { fr, ar }];
  const soon = (fr, ar) => ['soon', { fr, ar }];
  const due = (fr, ar) => ['due', { fr, ar }];
  const sent = (fr, ar) => ['sent', { fr, ar }];
  const M = (n) => ({ money: n });

  const JOURNEY = {
    create: {
      sub: { fr: 'Création', ar: 'التأسيس' },
      chip: { fr: 'En direct', ar: 'مباشر' },
      note: { fr: "Parcours type d'une SARL. Délais indicatifs : ils dépendent du CRI et de la disponibilité du nom.", ar: 'مسار نموذجي لشركة ذات مسؤولية محدودة. الآجال تقريبية وتتوقف على المركز الجهوي للاستثمار وتوفر الاسم.' },
      steps: [
        { title: { fr: 'Réservez votre nom', ar: 'احجز اسم شركتك' }, when: { fr: 'Jour 1', ar: 'اليوم 1' },
          text: { fr: "Nous déposons la demande de certificat négatif auprès de l'OMPIC et vous proposons des alternatives si le nom est déjà pris.", ar: 'نودع طلب الشهادة السلبية لدى OMPIC ونقترح عليك بدائل إذا كان الاسم مأخوذًا.' },
          screen: { h: { fr: 'Certificat négatif', ar: 'الشهادة السلبية' }, sub: { fr: 'Disponibilité du nom', ar: 'توفر الاسم' },
            rows: [['Atlas Studio', ok('Disponible', 'متاح')], ['Atlas Studio Maroc', ok('Disponible', 'متاح')], ['Atlas Design', due('Déjà pris', 'مأخوذ')], [{ fr: 'Demande OMPIC', ar: 'طلب OMPIC' }, live('Déposée', 'مودَع')]] } },
        { title: { fr: 'Signez vos statuts', ar: 'وقّع النظام الأساسي' }, when: { fr: 'Jours 2 à 3', ar: 'اليومان 2 و3' },
          text: { fr: "Notre partenaire juridique rédige les statuts de votre SARL. Vous relisez, vous signez, il s'occupe de la légalisation.", ar: 'يحرّر شريكنا القانوني النظام الأساسي لشركتك. تراجعه وتوقّعه، وهو يتكفل بالمصادقة.' },
          screen: { h: { fr: 'Statuts de la SARL', ar: 'النظام الأساسي للشركة' }, sub: { fr: 'Préparés par notre partenaire juridique', ar: 'من إعداد شريكنا القانوني' },
            rows: [[{ fr: 'Forme juridique', ar: 'الشكل القانوني' }, { fr: 'SARL', ar: 'ش.م.م' }], [{ fr: 'Capital social', ar: 'الرأسمال' }, M(10000)], [{ fr: 'Associés', ar: 'الشركاء' }, { fr: '2 · 50 % / 50 %', ar: '2 · 50% / 50%' }], [{ fr: 'Signature', ar: 'التوقيع' }, ok('Signés', 'موقَّع')]] } },
        { title: { fr: 'Déposez le capital chez CIH', ar: 'أودع الرأسمال لدى CIH' }, when: { fr: 'Jour 3', ar: 'اليوم 3' },
          text: { fr: "Un compte bloqué CIH s'ouvre à votre nom. Il deviendra votre compte pro dès l'immatriculation, sans nouveau dossier.", ar: 'يُفتح باسمك حساب مجمَّد لدى CIH، يتحول إلى حسابك المهني فور التسجيل، دون ملف جديد.' },
          screen: { h: { fr: 'Compte bloqué CIH', ar: 'حساب مجمَّد لدى CIH' }, sub: { fr: 'Dépôt du capital social', ar: 'إيداع الرأسمال' },
            rows: [[{ fr: 'Banque', ar: 'البنك' }, 'CIH Bank'], [{ fr: 'Montant déposé', ar: 'المبلغ المودَع' }, M(10000)], [{ fr: 'Attestation de blocage', ar: 'شهادة التجميد' }, ok('Émise', 'صادرة')], [{ fr: 'Conversion en compte pro', ar: 'التحويل إلى حساب مهني' }, soon("À l'immatriculation", 'عند التسجيل')]] } },
        { title: { fr: 'Immatriculation au CRI', ar: 'التسجيل لدى المركز الجهوي للاستثمار' }, when: { fr: 'Jours 4 à 12', ar: 'من اليوم 4 إلى 12' },
          text: { fr: 'Registre de commerce, identifiant fiscal, ICE et affiliation CNSS : nous suivons le dossier et vous prévenons à chaque validation.', ar: 'السجل التجاري، التعريف الضريبي، ICE والانخراط في الضمان الاجتماعي: نتابع الملف ونخبرك عند كل مصادقة.' },
          screen: { h: { fr: 'Dossier CRI', ar: 'ملف المركز الجهوي للاستثمار' }, sub: { fr: 'Casablanca-Settat', ar: 'الدار البيضاء-سطات' },
            rows: [[{ fr: 'Registre de commerce', ar: 'السجل التجاري' }, ok('Validé', 'مصادَق')], [{ fr: 'Identifiant fiscal (IF)', ar: 'التعريف الضريبي' }, ok('Validé', 'مصادَق')], ['ICE', live('En cours', 'جارٍ')], ['CNSS', soon('En attente', 'في الانتظار')]] } },
        { title: { fr: 'Votre compte pro est actif', ar: 'حسابك المهني مفعّل' }, when: { fr: 'Le jour même', ar: 'في نفس اليوم' },
          text: { fr: 'Votre ICE et votre RC remplissent automatiquement la vérification bancaire. Carte virtuelle tout de suite, carte physique en route.', ar: 'رقم ICE والسجل التجاري يملآن التحقق البنكي تلقائيًا. بطاقة افتراضية فورًا، والبطاقة المادية في الطريق.' },
          screen: { card: true, h: { fr: 'Compte pro activé', ar: 'الحساب المهني مفعّل' }, sub: { fr: 'Vérification bancaire pré-remplie', ar: 'تحقق بنكي معبّأ مسبقًا' },
            rows: [['RIB', '•••• 5678'], [{ fr: 'Carte virtuelle', ar: 'البطاقة الافتراضية' }, ok('Active', 'مفعّلة')], [{ fr: 'Carte physique', ar: 'البطاقة المادية' }, live('En livraison', 'قيد التوصيل')]] } }
      ]
    },
    run: {
      sub: { fr: 'Gestion', ar: 'التدبير' },
      chip: { fr: 'Aujourd’hui', ar: 'اليوم' },
      note: { fr: 'Données de démonstration.', ar: 'معطيات توضيحية.' },
      steps: [
        { title: { fr: 'Encaissez', ar: 'حصّل' }, when: { fr: 'Chaque jour', ar: 'كل يوم' },
          text: { fr: 'Une facture, un lien de paiement CIH. Le paiement reçu met la facture et le solde à jour.', ar: 'فاتورة ورابط أداء من CIH. الأداء المستلم يحدّث الفاتورة والرصيد.' },
          screen: { h: { fr: 'INV-1050 · Kenza Design Studio', ar: 'INV-1050 · Kenza Design Studio' }, sub: { fr: 'Lien de paiement envoyé par WhatsApp', ar: 'رابط الأداء أُرسل عبر WhatsApp' },
            rows: [[{ fr: 'Montant', ar: 'المبلغ' }, M(8000)], [{ fr: 'Échéance', ar: 'تاريخ الاستحقاق' }, { fr: '20 déc. 2026', ar: '20 دجنبر 2026' }], [{ fr: 'Statut', ar: 'الحالة' }, ok('Payée', 'مؤداة')]] } },
        { title: { fr: 'Payez', ar: 'أدِّ' }, when: { fr: 'Partout', ar: 'في كل مكان' },
          text: { fr: 'Cartes physiques et virtuelles, virements vers vos fournisseurs, gel en un geste.', ar: 'بطاقات مادية وافتراضية، تحويلات إلى مورّديك، وتجميد بلمسة واحدة.' },
          screen: { h: { fr: 'Cartes', ar: 'البطاقات' }, sub: { fr: '2 physiques · 3 virtuelles', ar: '2 مادية · 3 افتراضية' },
            rows: [['Office card ••4821', ok('Active', 'مفعّلة')], ['Ads ••1907', ok('Active', 'مفعّلة')], ['Travel card ••7310', sent('Gelée', 'مجمّدة')]] } },
        { title: { fr: 'Contrôlez', ar: 'راقب' }, when: { fr: 'En équipe', ar: 'مع الفريق' },
          text: { fr: 'Rôles, plafonds par personne et approbation par code à usage unique.', ar: 'أدوار، سقف لكل شخص، وموافقة برمز لمرة واحدة.' },
          screen: { h: { fr: 'Approbations', ar: 'الموافقات' }, sub: { fr: '2 paiements en attente', ar: 'أداءان في الانتظار' },
            rows: [[{ fr: 'Omar · 18 400,00 MAD', ar: 'عمر · 18 400,00 درهم' }, soon('À approuver', 'بانتظار الموافقة')], [{ fr: 'Yassine · 9 600,00 MAD', ar: 'ياسين · 9 600,00 درهم' }, soon('À approuver', 'بانتظار الموافقة')], [{ fr: 'Plafond de Salma', ar: 'سقف سلمى' }, M(250000)]] } },
        { title: { fr: 'Classez', ar: 'صنّف' }, when: { fr: 'Fin de mois', ar: 'نهاية الشهر' },
          text: { fr: 'Reçus attachés, catégories automatiques et export prêt pour votre comptable.', ar: 'وصولات مرفقة، تصنيف تلقائي وتصدير جاهز لمحاسبك.' },
          screen: { h: { fr: 'Dépenses de novembre', ar: 'مصاريف نونبر' }, sub: { fr: 'Classées automatiquement', ar: 'مصنّفة تلقائيًا' },
            rows: [[{ fr: 'Logiciels', ar: 'البرمجيات' }, M(16302.8)], [{ fr: 'Déplacements', ar: 'التنقلات' }, M(15258)], [{ fr: 'Reçus manquants', ar: 'وصولات ناقصة' }, soon('1 à joindre', '1 للإرفاق')], [{ fr: 'Export comptable', ar: 'التصدير المحاسبي' }, ok('Prêt', 'جاهز')]] } }
      ]
    },
    grow: {
      sub: { fr: 'Croissance', ar: 'النمو' },
      chip: { fr: 'Prévisions', ar: 'توقعات' },
      note: { fr: 'Données de démonstration. Le financement passera par les services CIH et arrive dans une prochaine version.', ar: 'معطيات توضيحية. التمويل سيمر عبر خدمات CIH وسيأتي في نسخة قادمة.' },
      steps: [
        { title: { fr: 'Anticipez', ar: 'توقّع' }, when: { fr: '30 et 90 jours', ar: '30 و90 يومًا' },
          text: { fr: 'Une prévision de trésorerie calculée sur vos factures en attente et vos dépenses récurrentes.', ar: 'توقع للخزينة محسوب من فواتيرك المنتظرة ومصاريفك المتكررة.' },
          screen: { h: { fr: 'Prévision à 90 jours', ar: 'توقع 90 يومًا' }, sub: { fr: 'Calculée sur vos données', ar: 'محسوب من معطياتك' },
            rows: [[{ fr: "Solde aujourd'hui", ar: 'الرصيد اليوم' }, M(128450)], [{ fr: 'Encaissements attendus', ar: 'التحصيلات المنتظرة' }, { plus: 36700 }], [{ fr: 'Dépenses prévues', ar: 'المصاريف المتوقعة' }, M(-41200)], [{ fr: 'Solde dans 90 jours', ar: 'الرصيد بعد 90 يومًا' }, M(123950)]] } },
        { title: { fr: 'Financez', ar: 'موِّل' }, when: { fr: 'À venir', ar: 'قريبًا' },
          text: { fr: "Vérifiez votre éligibilité et demandez une avance sur une facture en attente, via CIH.", ar: 'تحقق من أهليتك واطلب تسبيقًا على فاتورة منتظرة، عبر CIH.' },
          screen: { h: { fr: 'Avance sur facture', ar: 'تسبيق على فاتورة' }, sub: { fr: 'Exemple de simulation', ar: 'مثال محاكاة' },
            rows: [[{ fr: 'Facture', ar: 'الفاتورة' }, { fr: 'INV-1047 · 12 000,00 MAD', ar: 'INV-1047 · 12 000,00 درهم' }], [{ fr: 'Avance possible', ar: 'التسبيق الممكن' }, M(9600)], [{ fr: 'Disponibilité', ar: 'التوفر' }, soon('Prochaine version', 'النسخة القادمة')]] } },
        { title: { fr: 'Restez en règle', ar: 'ابقَ في وضعية سليمة' }, when: { fr: 'Toute l’année', ar: 'طوال السنة' },
          text: { fr: 'Le calendrier de votre première année : CNSS, TVA, impôt sur les sociétés, avec rappels.', ar: 'رزنامة سنتك الأولى: الضمان الاجتماعي، الضريبة على القيمة المضافة، الضريبة على الشركات، مع التذكيرات.' },
          screen: { h: { fr: 'Prochaines échéances', ar: 'المواعيد القادمة' }, sub: { fr: 'Dates indicatives', ar: 'تواريخ تقريبية' },
            rows: [[{ fr: 'Déclaration CNSS', ar: 'تصريح الضمان الاجتماعي' }, { fr: '10 janv. 2027', ar: '10 يناير 2027' }], [{ fr: 'TVA du trimestre', ar: 'الضريبة على القيمة المضافة للفصل' }, { fr: '31 janv. 2027', ar: '31 يناير 2027' }], [{ fr: "Acompte d'IS", ar: 'تسبيق الضريبة على الشركات' }, { fr: '31 mars 2027', ar: '31 مارس 2027' }]] } }
      ]
    }
  };

  let track = 'create', current = 0, timer = null, userTook = false, inView = false;

  function cell(v) {
    if (Array.isArray(v)) return `<span class="chip ${v[0]}">${esc(L(v[1]))}</span>`;
    if (v && typeof v === 'object' && 'money' in v) return `<b class="num">${esc(money(v.money))}</b>`;
    if (v && typeof v === 'object' && 'plus' in v) return `<b class="num">+${esc(money(v.plus))}</b>`;
    return `<b>${esc(L(v))}</b>`;
  }

  function renderJourney(animate) {
    const J = JOURNEY[track];
    $('#jsteps').innerHTML = J.steps.map((s, i) => {
      const state = i < current ? 'done' : '';
      return `<li><button type="button" class="jstep ${state}" data-step="${i}" ${i === current ? 'aria-current="step"' : ''}>
        <span class="n">${i < current ? '<svg class="i" aria-hidden="true"><use href="#i-check"/></svg>' : i + 1}</span>
        <span><span class="t"><b>${esc(L(s.title))}</b><span class="when">${esc(L(s.when))}</span></span><p>${esc(L(s.text))}</p></span>
      </button></li>`;
    }).join('');
    const s = J.steps[current], sc = s.screen;
    $('#screenSub').textContent = `${L(J.sub)} · ${lang === 'ar' ? `الخطوة ${current + 1} من ${J.steps.length}` : `étape ${current + 1} sur ${J.steps.length}`}`;
    $('#screenChip').textContent = L(J.chip);
    $('#rail').innerHTML = J.steps.map((_, i) => `<i class="${i < current ? 'done' : i === current ? 'now' : ''}"></i>`).join('');
    const card = sc.card ? `<div class="mini-card" aria-hidden="true"><svg class="swoosh" viewBox="0 0 200 120"><path d="M10 110 C 70 104, 130 80, 176 34" fill="none" stroke="#F07433" stroke-width="7" stroke-linecap="round"/></svg><span class="brand">Zid<em>Step</em></span><span class="pan num">•••• •••• •••• 4821</span><svg class="rings" viewBox="0 0 56 34"><circle cx="18" cy="17" r="14" fill="none" stroke="#fff" stroke-width="2.4"/><circle cx="38" cy="17" r="14" fill="none" stroke="#fff" stroke-width="2.4"/></svg></div>` : '';
    const screen = $('#screen');
    screen.innerHTML = `<div class="${animate ? 'swap' : ''}">${card}<h3>${esc(L(sc.h))}</h3><p class="sub">${esc(L(sc.sub))}</p>
      <div class="kvs">${sc.rows.map(([k, v]) => `<div><span>${esc(L(k))}</span>${cell(v)}</div>`).join('')}</div></div>`;
    $('#jnote').textContent = L(J.note);
    $$('.jstep').forEach((b) => b.addEventListener('click', () => { userTook = true; stop(); current = +b.dataset.step; renderJourney(true); }));
  }

  function setTrack(next, focus) {
    track = next; current = 0;
    $$('[data-track]').forEach((b) => {
      const on = b.dataset.track === next;
      b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1;
      if (on) { $('#journeyPanel').setAttribute('aria-labelledby', b.id); if (focus) b.focus(); }
    });
    renderJourney(true);
  }
  $$('[data-track]').forEach((b) => {
    b.addEventListener('click', () => { userTook = true; stop(); setTrack(b.dataset.track); });
    b.addEventListener('keydown', (e) => {
      const tabs = $$('[data-track]'), i = tabs.indexOf(b);
      const fwd = lang === 'ar' ? 'ArrowLeft' : 'ArrowRight', back = lang === 'ar' ? 'ArrowRight' : 'ArrowLeft';
      let n = -1;
      if (e.key === fwd) n = (i + 1) % tabs.length;
      if (e.key === back) n = (i - 1 + tabs.length) % tabs.length;
      if (n > -1) { e.preventDefault(); userTook = true; stop(); setTrack(tabs[n].dataset.track, true); }
    });
  });

  // Auto-advance only while the section is visible and the visitor hasn't taken over.
  function tick() {
    const n = JOURNEY[track].steps.length;
    current = (current + 1) % n;
    renderJourney(true);
  }
  function start() { if (reduced || userTook || timer) return; timer = setInterval(tick, 4200); }
  function stop() { clearInterval(timer); timer = null; }
  const jObs = new IntersectionObserver((es) => es.forEach((e) => { inView = e.isIntersecting; inView ? start() : stop(); }), { threshold: 0.35 });
  jObs.observe($('#parcours'));
  document.addEventListener('visibilitychange', () => { document.hidden ? stop() : inView && start(); });

  /* ---------- language ---------- */
  function applyLang(next) {
    lang = next === 'ar' ? 'ar' : 'fr';
    const root = document.documentElement;
    root.lang = lang; root.dir = lang === 'ar' ? 'rtl' : 'ltr';
    $('.toast')?.remove(); // a message in the old language would read backwards under the new direction
    $$('[data-t]').forEach((el) => {
      const v = lang === 'ar' ? AR[el.dataset.t] : FR[el.dataset.t];
      if (v != null) el.innerHTML = v;
    });
    $$('[data-t-attr]').forEach((el) => {
      el.dataset.tAttr.split(';').forEach((pair) => {
        const [attr, key] = pair.split(':');
        const v = lang === 'ar' ? AR[key] : FR[key];
        if (v != null) el.setAttribute(attr, v);
      });
    });
    $$('[data-money]').forEach((el) => { el.textContent = money(+el.dataset.money); });
    const label = $('[data-lang-label]');
    label.textContent = lang === 'ar' ? 'Français' : 'العربية';
    label.lang = lang === 'ar' ? 'fr' : 'ar';
    renderWho();
    renderJourney(false);
    try { localStorage.setItem('zs-lang', lang); } catch (e) { /* storage blocked: language still applies for this visit */ }
  }
  $('#lang').addEventListener('click', () => applyLang(lang === 'ar' ? 'fr' : 'ar'));
  $$('[data-set-lang]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); applyLang(a.dataset.setLang); window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' }); }));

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
    a.addEventListener('click', (e) => { e.preventDefault(); toast(t('cta.soon')); });
  });

  /* ---------- header, menu, reveal ---------- */
  const top = $('#top');
  const onScroll = () => top.classList.toggle('scrolled', window.scrollY > 8);
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  const menuBtn = $('#menuBtn'), mobileNav = $('#mobileNav');
  const setMenu = (open) => { mobileNav.classList.toggle('open', open); menuBtn.setAttribute('aria-expanded', open); };
  menuBtn.addEventListener('click', () => setMenu(!mobileNav.classList.contains('open')));
  $$('a', mobileNav).forEach((a) => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && mobileNav.classList.contains('open')) { setMenu(false); menuBtn.focus(); } });

  const navLinks = $$('.nav a');
  const secObs = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    navLinks.forEach((a) => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  ['parcours', 'outils', 'offres', 'securite', 'faq'].forEach((id) => secObs.observe(document.getElementById(id)));

  if (!reduced && 'IntersectionObserver' in window) {
    // Reveal just before an element enters, and also anything the visitor scrolled past or jumped over (hash link, fast scroll), so no block stays faded.
    const rv = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting || e.boundingClientRect.top < 0) { e.target.classList.add('in'); rv.unobserve(e.target); }
    }), { rootMargin: '0px 0px 12% 0px', threshold: 0 });
    $$('.rv').forEach((el) => rv.observe(el));
  } else {
    $$('.rv').forEach((el) => el.classList.add('in'));
  }

  /* ---------- boot ---------- */
  let initial = new URLSearchParams(location.search).get('lang');
  if (!initial) { try { initial = localStorage.getItem('zs-lang'); } catch (e) { initial = null; } }
  applyLang(initial || 'fr');
})();
