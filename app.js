{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const CALM = matchMedia('(prefers-reduced-motion:reduce)').matches, SMOOTH = CALM ? 'auto' : 'smooth', phone = () => innerWidth <= 860;
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const by = id => PACKS.find(p => p.id === id), jd = n => n + '\u00a0' + (n >= 3 && n <= 10 ? 'دنانير' : 'دينار');
const vars = p => `--bg:${p.c.bg};--arch:${p.c.arch};--on:${p.c.on};--deep:${p.c.deep}`;
const paint = (el, p) => { for (const k in p.c) el.style.setProperty('--' + k, p.c[k]); };
const pic = (p, x = '') => `<img src="img/${p.id}.webp" width="${p.w}" height="${p.h}" alt="${p.name}" ${x}>`;
const ic = (n, c = 'ic') => `<svg class="${c}" aria-hidden="true"><use href="#${n}"/></svg>`;
const say = t => { $('#live').textContent = t; };
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };
const main = $('#main'), head = $('#top'), root = document.documentElement;
let stop = [], view = ''; const on = (t, e, f, o) => { t.addEventListener(e, f, o); stop.push(() => t.removeEventListener(e, f, o)); };
const count = p => p.items.length === 2 ? 'قطعتين' : p.items.length + '\u00a0قطع';
const stepsOf = p => STEPS.map((s, i) => ({ ...s, m: MIN[i], i })).filter(s => !s.p.length || s.p.includes(p.id)).map(s => s.i !== 3 ? s : p.tags.includes('mask') ? { ...s, m: 12, d: 'سكراب دقيقتين بحركات دائرية واشطفي. بعده الماسك للمدة المكتوبة على علبته، وإذا خلص الوقت قبلها زيدي دقيقة.' } : { ...s, t: 'السكراب', d: 'دقيقتين بحركات دائرية خفيفة على بشرة مبلولة، وبعدها اشطفي منيح.' });
const mins = p => stepsOf(p).reduce((a, s) => a + s.m, 0), mm = m => m > 10 ? m + '\u00a0دقيقة' : m > 2 ? m + '\u00a0دقايق' : 'دقيقتين';

let tt; function toast(t, undo) { const b = $('#toast'); b.innerHTML = `<span>${t}</span>${undo ? '<button type="button">تراجع</button>' : ''}`; if (undo) $('button', b).onclick = () => { undo(); b.classList.remove('on'); }; b.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => b.classList.remove('on'), undo ? 6000 : 2600); }

/* ---------- السلة ---------- */
let cart = store.get('rouh-cart', {}); for (const k in cart) if (!by(k) || !(cart[k] > 0)) delete cart[k];
const lines = () => Object.keys(cart).map(id => ({ p: by(id), q: cart[id] }));
const sub = () => lines().reduce((a, l) => a + l.p.price * l.q, 0), pieces = () => lines().reduce((a, l) => a + l.q, 0);
const qty = (q, id = '') => `<span class="qty"><button type="button" data-q="1" data-id="${id}" aria-label="زيدي وحدة">+</button><b>${q}</b><button type="button" data-q="-1" data-id="${id}" aria-label="نقّصي وحدة" ${q < 2 ? 'disabled' : ''}>−</button></span>`;
function drawCart() {
  store.set('rouh-cart', cart); const n = pieces(), o = PACKS.find(p => !cart[p.id]); $$('.count').forEach(c => { c.textContent = n; c.classList.toggle('z0', !n); }); $('#bag').setAttribute('aria-label', `السلة، ${n} قطع`);
  $('#draw').innerHTML = `<header><h2>سلتك</h2><button class="x" type="button" data-close aria-label="سكّري السلة">${ic('x')}</button></header>
  <div class="lines">${lines().map(({ p, q }) => `<div class="ln-i" style="${vars(p)}"><a class="th" href="#p-${p.id}" data-close>${pic(p)}</a><div><h3><span>${p.name}</span><span>${jd(p.price * q)}</span></h3><div class="r">${qty(q, p.id)}<button class="rm" type="button" data-rm="${p.id}">شيليه</button></div></div></div>`).join('') || `<div class="empty">${ic('plus', '')}<p>السلة لسا فاضية. أكتر إشي بننصحك تبلشي فيه هو بكج العكر الفاسي.</p><a class="btn wine" href="#p-aker" data-close>شوفي العكر الفاسي</a><button class="lk" type="button" data-quiz>أو خلينا نختار سوا</button></div>`}</div>
  ${n ? `<div class="sum">${o ? `<div class="also" style="${vars(o)}">${pic(o)}<p><b>${o.name}</b><br>${jd(o.price)}</p><button class="lk" type="button" data-add="${o.id}" data-quiet>ضيفيه كمان</button></div>` : ''}<div class="big"><span>المجموع</span><span>${jd(sub())}</span></div><p>بدون التوصيل. بتشوفي الأجرة بالخطوة الجاية.</p><a class="btn wine" href="#order" data-close>كمّلي الطلب ${ic('go')}</a></div>` : ''}`;
}
/* نافذة وحدة مفتوحة بكل لحظة، والتركيز بيرجع لمكانه */
let back; function layer(cls, o, el) { if (o === root.classList.contains(cls)) return; root.classList.toggle(cls, o); if (o) { back = document.activeElement; $(el).focus({ preventScroll: true }); } else back?.isConnected && back.focus({ preventScroll: true }); }
const openCart = o => layer('cart-open', o, '#draw'), openQuiz = o => { if (o) { openCart(false); quiz(); } layer('quiz', o, '#quiz'); };
function add(id, q = 1, btn, quiet, from) {
  cart[id] = Math.min(20, (cart[id] || 0) + q); drawCart(); say(by(id).name + ' صار بالسلة');
  const bag = phone() && !root.classList.contains('hasstick') && !root.classList.contains('onlive') ? $('#tabs [data-bag]') : $('#bag'), bump = () => { bag.classList.remove('bump'); void bag.offsetWidth; bag.classList.add('bump'); };
  if (btn && !quiet && !btn.classList.contains('ok')) { const h = btn.innerHTML; btn.classList.add('ok'); btn.innerHTML = 'صار بالسلة ' + ic('tick'); setTimeout(() => { btn.classList.remove('ok'); btn.innerHTML = h; }, 1800); }
  if (quiet) return; if (!from || CALM) { bump(); return void setTimeout(() => openCart(true), 350); }
  const a = from.getBoundingClientRect(), b = bag.getBoundingClientRect(), f = from.cloneNode(); f.className = 'fly'; f.removeAttribute('style'); Object.assign(f.style, { left: a.left + 'px', top: a.top + 'px', width: a.width + 'px', height: a.height + 'px' }); document.body.append(f);
  const dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height / 2 - a.top - a.height / 2;
  f.animate([{ transform: 'none' }, { transform: `translate(${dx * .35}px,${dy * .5 - 90}px) scale(.6) rotate(-10deg)`, offset: .5 }, { transform: `translate(${dx}px,${dy}px) scale(.05) rotate(20deg)` }], { duration: 850, easing: 'cubic-bezier(.5,0,.3,1)' }).onfinish = () => { f.remove(); bump(); setTimeout(() => openCart(true), 260); };
}

/* ---------- الكاميرا والزليج ---------- */
function zoom(el, it, z = 2.1) { el.style.transform = it && it.x ? `translate(${(50 - it.x) * z}%,${(50 - it.y) * z}%) scale(${z})` : 'none'; }
const pol = (r, a) => [r * Math.sin(a), -r * Math.cos(a)];
const starPts = (R, n = 8, k = .765, rot = 0) => Array.from({ length: n * 2 }, (_, i) => pol(i % 2 ? R * k : R, i * Math.PI / n + rot));
function tiles() {
  const q = Math.PI / 4, out = [], C = Object.fromEntries(PACKS.map(p => [p.id, p.c]));
  const put = (pts, f, g, a = 0, r = 0) => { const [x, y] = pol(r, a); out.push({ d: 'M' + pts.map(v => (v[0] + x).toFixed(1) + ' ' + (v[1] + y).toFixed(1)).join('L') + 'Z', f, g, a, r }); };
  put(starPts(62), '#dfab4f', 0);
  for (let i = 0; i < 8; i++) {
    const a = i * q, h = a + q / 2;
    put([pol(66, a), pol(104, a - .3), pol(150, a), pol(104, a + .3)], C.yellow.bg, 1, a);
    put([pol(51, h), pol(98, h - .075), pol(150, h - .27), pol(172, h), pol(150, h + .27), pol(98, h + .075)], C.nila.bg, 1, h);
    put(starPts(31, 8, .765, a), C.aker.bg, 2, a, 190);
    put([pol(178, h), pol(196, h - .2), pol(240, h), pol(196, h + .2)], C.pink.bg, 2, h);
    put([pol(228, a), pol(246, a - .17), pol(292, a), pol(246, a + .17)], C.coffee.bg, 3, a);
    put([pol(246, h), pol(222, h - .2), pol(268, h - .19), pol(300, h), pol(268, h + .19), pol(222, h + .2)], C.nila.arch, 3, h);
    put([pol(298, a), pol(272, a - .16), pol(308, h - q + .1), pol(330, a - .15), pol(344, a), pol(330, a + .15), pol(308, h - .1), pol(272, a + .16)], C.aker.arch, 4, a);
    put(starPts(17, 8, .765, h), '#dfab4f', 4, h, 324);
  }
  return out;
}
const rosette = cls => `<svg class="${cls}" viewBox="-350 -350 700 700" aria-hidden="true"><g>${tiles().map(t => `<path d="${t.d}" fill="${t.f}"/>`).join('')}</g></svg>`;

const archSvg = `<svg viewBox="0 0 360 500" preserveAspectRatio="none" aria-hidden="true"><path d="M0 500V205C0 128 42 104 66 84 104 52 150 40 180 0c30 40 76 52 114 84 24 20 66 44 66 121v295z" fill="currentColor"/></svg>`;
const V = {}, A = by('aker');
const chipsOf = l => `<span class="chips">${l.map(id => `<a href="#p-${id}" style="${vars(by(id))}">${by(id).short}</a>`).join('')}</span>`;
const crumb = t => `<nav class="crumb" aria-label="مكانك بالموقع"><a href="#home">الرئيسية</a><span>/</span>${t.map(([h, n]) => h ? `<a href="#${h}">${n}</a><span>/</span>` : `<span aria-current="page">${n}</span>`).join('')}</nav>`;
const niche = (p, x = '') => `<div class="nic" style="${vars(p)}"><div class="niche">${archSvg}</div>${pic(p, x)}</div>`;

/* ---------- مساعدة الاختيار ---------- */
function quiz() {
  const box = $('#quiz'), a = [];
  const shell = (n, p, h, side) => { box.setAttribute('style', vars(p)); box.innerHTML = `<div class="qz"><div class="qh"><div class="bar3" aria-hidden="true">${[0, 1, 2].map(i => ic('star', i <= n ? 'on' : '')).join('')}</div><button class="x" type="button" data-close aria-label="سكّري">${ic('x')}</button></div><div class="st">${h}</div></div><div class="qs">${side}</div>`; box.scrollTop = 0; };
  const ask = n => { const k = QUIZ[n], p = PACKS[n]; shell(n, p, `<p>سؤال ${n + 1} من 3</p><h2 tabindex="-1">${k.q}</h2><div class="opts">${k.o.map((o, i) => `<button type="button" data-o="${i}" class="${a[n] === i ? 'on' : ''}">${o.t}</button>`).join('')}</div>${n ? '<button class="lk" type="button" data-prev>السؤال اللي قبله</button>' : ''}`, niche(p));
    $$('[data-o]', box).forEach(b => b.onclick = () => { a[n] = +b.dataset.o; n < 2 ? ask(n + 1) : end(); }); const v = $('[data-prev]', box); if (v) v.onclick = () => ask(n - 1); $('h2', box).focus({ preventScroll: true }); };
  const end = () => {
    const [x, y] = [QUIZ[0].o[a[0]], QUIZ[1].o[a[1]]], max = QUIZ[2].o[a[2]].max, sc = p => (x.s[p.id] || 0) + (y.s[p.id] || 0) + (p.id === 'aker' ? .5 : 0), rank = l => [...l].sort((m, n) => sc(n) - sc(m));
    const top = rank(PACKS)[0], ok = rank(PACKS.filter(p => p.price <= max)), p = ok[0], alt = ok.find(o => o !== p && sc(o) > .5), why = [x, y].filter(o => o.s[p.id]).map(o => o.w); if (max < 99) why.push(`ضمن ميزانيتك، بـ${jd(p.price)}`); if (why.length < 2) why.push(`${count(p)} بعلبة وحدة`);
    shell(2, p, `<p>لون روحك اليوم</p><h2 tabindex="-1" class="res">${p.name}</h2><ul class="why">${why.map(w => `<li>${ic('tick')}${w}</li>`).join('')}</ul>${top !== p ? `<p class="note">الأقرب لإجاباتك هو ${top.name}، بس سعره ${jd(top.price)} وهاد فوق الميزانية اللي اخترتيها.</p>` : ''}<div class="cta"><button class="btn solid" type="button" id="qadd">ضيفيه، ${jd(p.price)}</button><a class="btn ghost" href="#p-${p.id}" data-close>التفاصيل</a></div><p>${alt ? `وقريب منه: <a class="lk" href="#p-${alt.id}" data-close>${alt.name}</a> ` : ''}<button class="lk" type="button" id="qre">أعيد الأسئلة</button></p>`, niche(p));
    $('#qadd').onclick = () => { openQuiz(false); add(p.id); }; $('#qre').onclick = () => { a.length = 0; ask(0); }; $('h2', box).focus({ preventScroll: true }); say('بنرشّحلك ' + p.name);
  };
  ask(0);
}

/* ---------- الصفحات ---------- */
const WHERE = [['hero', 'البداية'], ['rub', 'جرّبي السكراب'], ['packs', 'البكجات'], ['help', 'اختاري سوا'], ['ritual', 'الطقوس'], ['know', 'المكونات'], ['how', 'الطلب'], ['faq', 'الأسئلة']];
const CMP = [['سكراب', 'scrub'], ['ليفة', 'glove'], ['صابون بلدي', 'soap'], ['ماسك', 'mask'], ['ترطيب للجسم', 'butter'], ['مسك', 'musk'], ['عناية بالأقدام', 'feet']];
const star = (p, x = '') => `<svg ${x} aria-hidden="true" style="color:${p.c.bg};overflow:visible"><use href="#star" stroke="${p.c.on === '#ffffff' ? '#fff' : p.c.on}" stroke-width="2.4" paint-order="stroke"/></svg>`;
V.home = () => `
<section class="hero" id="hero" style="${vars(A)}"><canvas aria-hidden="true"></canvas>
  <div class="wrap in"><div><h1>كل روح إلها لون</h1><p class="lead">حمّام مغربي كامل بعلبة وحدة، بيوصلك لباب بيتك بأي محافظة بالأردن.</p><div class="now" id="now"></div></div>
  <div class="stage" id="stage"><div class="niche">${archSvg}</div><div class="tilt" id="tilt"></div></div></div>
  <div class="picks" role="group" aria-label="اختاري لون روحك">${PACKS.map((p, i) => `<button type="button" data-i="${i}" aria-pressed="${!i}">${star(p)}<span>${p.short}</span></button>`).join('')}<button type="button" class="pz" id="pz" aria-label="وقّفي التبديل التلقائي">${ic('pause')}</button></div></section>
<section class="facts" aria-label="معلومات الطلب"><div>${ic('truck')}توصيل لكل محافظات الأردن</div><div>${ic('cash')}كاش عند الاستلام أو كليك</div><div>${ic('tel')}بنتواصل معك قبل ما نبعت الطلب</div></section>
<section class="rub world" id="rub" style="${vars(A)}"><div class="wrap"><div class="tx"><h2>افركي السكراب بإصبعك</h2><p id="rubt">مرّري على الحبيبات زي ما بتعملي بالحمّام، وشوفي شو بيطلع تحتها.</p><div class="meter" aria-hidden="true"><i id="rubm"></i></div><div class="cta"><button class="btn solid" type="button" id="rubb">اكشفيها عني</button><a class="btn ghost" href="#p-aker">بكج العكر الفاسي</a></div></div><div class="pad" id="pad"><canvas aria-hidden="true"></canvas></div></div></section>
<section class="panels" id="packs"><div class="wrap"><div class="head"><div><h2>خمس بكجات، خمس أرواح</h2><p>كل بكج إله لون وريحة وطقس. قرّبي على واحد وشوفي شو جواه.</p></div><a class="btn gold" href="#shop">افتحي المتجر</a></div>
  <div class="acc" id="acc">${PACKS.map((p, i) => `<article class="pan${i ? '' : ' on'}" style="${vars(p)}" data-id="${p.id}">${pic(p, 'loading="lazy"')}<div class="nm">${p.short}</div><div class="pr">${jd(p.price)}</div><div class="more"><h3>${p.name}</h3><p>${p.items.map(t => t.n).join('، ')}</p><div class="cta"><button class="btn solid" type="button" data-add="${p.id}">ضيفيه، ${jd(p.price)}</button><a class="btn ghost" href="#p-${p.id}">التفاصيل</a></div></div></article>`).join('')}</div><div class="pos" id="pos" aria-hidden="true">${PACKS.map(p => star(p)).join('')}</div></div></section>
<section class="help" id="help"><div class="wrap"><div class="row5" aria-hidden="true">${PACKS.map(p => niche(p, 'loading="lazy"')).join('')}</div><h2>محتارة؟ خلينا نختار سوا</h2><p>ثلاث أسئلة سريعة، وبنحكيلك شو لون روحك ومعه السبب.</p><button class="btn wine" type="button" data-quiz>ابدي الأسئلة</button>
  <details class="cmp"><summary>أو قارني بين الخمسة بجدول ${ic('plus', '')}</summary><table><thead><tr><td></td>${PACKS.map(p => `<th scope="col"><a href="#p-${p.id}">${star(p)}<span>${p.short}</span></a></th>`).join('')}</tr></thead><tbody>${CMP.map(([n, t]) => `<tr><th scope="row">${n}</th>${PACKS.map(p => `<td>${p.tags.includes(t) ? ic('tick') + '<span class="sr">موجود</span>' : '<span class="sr">مش موجود</span>'}</td>`).join('')}</tr>`).join('')}<tr><th scope="row">السعر بالدينار</th>${PACKS.map(p => `<td><b>${p.price}</b></td>`).join('')}</tr></tbody></table></details></div></section>
<section class="rit" id="ritual"><div class="pin"><div><h2>الجلسة، قطعة قطعة</h2><div class="says">${STEPS.map((s, i) => `<div class="say${i ? '' : ' on'}" style="--c:${['#3a0616', '#7a3d00', '#1629a3', '#8f0d2b', '#8c1c42'][i]}"><h3>${s.t}</h3><p>${s.d}</p>${s.p.length ? `<div class="chips"><span>موجود بـ:</span>${chipsOf(s.p)}</div>` : ''}</div>`).join('')}</div><div class="bars">${STEPS.map((s, i) => `<button type="button" data-step="${i}" aria-label="${s.t}"><i></i></button>`).join('')}</div><a class="btn wine sgo" href="#session">${ic('clock')} شغّلي الجلسة بالمؤقّت</a></div>${rosette('rose')}</div></section>
<section class="know world" id="know"><div class="wrap"><div class="head"><div><h2>شو في جوا العلبة؟</h2><p>كل مكوّن من وين أجا، شو بيعمل، ونصيحة صغيرة لاستعماله.</p></div></div>
  <div class="g"><div class="klist">${KNOW.map((k, i) => `<div><button type="button" data-k="${i}" aria-expanded="false">${k.n}</button><div class="fold"><div><p>${k.d}</p><p>${k.w}</p><p><b>نصيحة:</b> ${k.t}</p></div></div></div>`).join('')}</div><div class="lens"><div class="cam"></div></div></div></div></section>
<section class="calm" id="how"><div class="wrap"><div><h2>من السلة لباب بيتك</h2><div class="ways"><div>${ic('form')}<h3>اطلبي بالفورم</h3><p>عبّي اسمك ورقمك وعنوانك بدقيقة، وإحنا بنتواصل معك ونأكد.</p></div><div>${ic('wa')}<h3>أو بالواتساب</h3><p>بكبسة وحدة بتنفتح رسالة مكتوب فيها كل طلبك.</p></div><div>${ic('cash')}<h3>كاش عند الاستلام</h3><p>بتدفعي للمندوب لما يوصل طلبك لباب البيت.</p></div><div>${ic('click')}<h3>أو كليك</h3><p>بنبعتلك اسم التحويل مع تأكيد الطلب.</p></div></div></div><div class="ph"><img id="para" src="img/ritual.webp" width="720" height="950" loading="lazy" alt="سيدة مسترخية بجلسة حمّام مغربي وعلى خدودها ماسك"></div></div></section>
<section class="faq" id="faq"><div class="wrap"><h2>أسئلة قبل ما تطلبي</h2><div>${FAQ.map(([q, a]) => `<details><summary>${q}${ic('plus', '')}</summary><p>${a}</p></details>`).join('')}</div></div></section>
<nav class="where" id="where" aria-label="أقسام الصفحة">${WHERE.map(([h, n]) => `<a href="#${h}"><span>${n}</span></a>`).join('')}</nav>`;

V.shop = () => `<section class="shop"><div class="wrap">${crumb([['', 'المتجر']])}<h1 class="h1">المتجر</h1><div class="fil" role="group" aria-label="فلترة">${FILTERS.map(([k, n], i) => `<button type="button" data-f="${k}" aria-pressed="${!i}">${n}</button>`).join('')}</div><p class="resn" id="res"></p><div class="grid" id="grid"></div></div></section>`;
const card = p => `<article class="card" style="${vars(p)}"><a class="ph" href="#p-${p.id}" aria-label="${p.name}">${pic(p)}</a><div class="tx"><h3><a href="#p-${p.id}">${p.name}</a><span>${jd(p.price)}</span></h3><p>${p.line}</p><div class="cta"><button class="btn solid" type="button" data-add="${p.id}">ضيفيه للسلة</button><a class="btn ghost" href="#p-${p.id}">التفاصيل</a></div></div></article>`;

V.product = p => `<section class="prod world" style="${vars(p)}"><div class="wrap g">
  <div class="view" id="view"><div class="cam"><div class="shot">${pic(p, 'fetchpriority="high"')}${p.items.map((t, i) => t.x ? `<button class="hot" type="button" data-pc="${i}" style="left:${t.x}%;top:${t.y}%;translate:-50% -50%" aria-label="قرّبي على ${t.n}"><b>${i + 1}</b></button>` : '').join('')}</div></div><button class="back" type="button">الصورة كاملة</button><p class="nov" id="nov" hidden>الليفة موجودة بالبكج، بس مش باينة بهالصورة.</p></div>
  <div>${crumb([['shop', 'المتجر'], ['', p.short]])}<h1>${p.name}</h1><p class="ln">${p.line}</p><div class="num-xl">${p.price} <small>${p.price > 10 ? 'دينار' : 'دنانير'}</small></div>
    <div class="buy" id="buy">${qty(1)}<button class="btn solid" type="button" data-buy>ضيفيه للسلة</button></div><a class="btn ghost direct" id="direct" href="#">${ic('wa')} اطلبيه مباشرة عالواتساب</a>
    <div class="ship">${ic('truck')}<label>التوصيل لـ <select id="shipto" aria-label="المحافظة">${CITIES.map(c => `<option>${c}</option>`).join('')}</select></label><output id="fee"></output><p id="feen"></p></div>
    <h2>جوا العلبة، ${count(p)}</h2><div class="pcs">${p.items.map((t, i) => `<div><button type="button" class="r" data-pc="${i}" aria-expanded="false"><b class="num">${i + 1}</b><span>${t.n}</span>${t.s ? `<small>${t.s}</small>` : ''}${ic('plus', 'pl')}</button><div class="fold"><div><p>${t.d}</p><p><b>الاستعمال:</b> ${t.u}</p></div></div></div>`).join('')}</div>
    <div class="care"><b>قبل أول استعمال</b><p>جرّبي كمية صغيرة على باطن إيدك واستني 24 ساعة. ولا تستعملي السكراب أو الليفة على جلد مجروح أو ملتهب، أو بعد إزالة الشعر مباشرة. وإذا كنتِ حامل أو عندك حالة جلدية، اسألي دكتورك أول.</p></div></div></div></section>
  <section class="ses" style="${vars(p)}"><div class="wrap"><div><h2>جلستك، حوالي ${mins(p)} دقيقة</h2><ol>${stepsOf(p).map(s => `<li>${s.t}<span>${mm(s.m)}</span></li>`).join('')}</ol><p>خدي الموبايل معك وخلّيه يعدّلك الوقت، ويحكيلك شو تعملي بكل خطوة.</p><button class="btn gold" type="button" data-live="${p.id}">${ic('clock')} ابدي وضع الجلسة</button></div>${rosette('mini')}</div></section>
  <nav class="next" aria-label="بكجات ثانية">${PACKS.filter(o => o !== p).map(o => `<a href="#p-${o.id}" style="${vars(o)}">${pic(o, 'loading="lazy"')}${o.short}</a>`).join('')}</nav>
  <div class="stick" id="stick" style="${vars(p)}"><span><b>${p.name}</b><br>${jd(p.price)}</span><button class="btn solid" type="button" data-add="${p.id}">ضيفيه للسلة</button></div>`;

const pick = (g, v, i, t, d, c) => `<label class="pick"><input type="radio" name="${g}" id="${g}-${v}" value="${v}" ${c ? 'checked' : ''}>${ic(i)}<b>${t}</b><span>${d}</span></label>`;
const steps = n => `<ol class="steps" aria-label="خطوات الطلب">${['السلة', 'معلوماتك', 'التأكيد'].map((t, i) => `<li class="${i === n ? 'on' : i < n ? 'ok' : ''}" ${i === n ? 'aria-current="step"' : ''}><b>${ic('star', '')}<i>${i < n ? ic('tick') : i + 1}</i></b>${t}</li>`).join('')}</ol>`;
V.order = () => !pieces() ? `<section class="order"><div class="wrap empty">${ic('plus', '')}<h1>سلتك فاضية</h1><p>اختاري بكج أول، وبنكمّل من هون.</p><a class="btn wine" href="#shop">شوفي البكجات</a></div></section>` : `<section class="order"><div class="wrap">${steps(1)}<h1 class="h1">معلومات الطلب</h1><form class="g" id="of" novalidate><div>
    <fieldset><legend>كيف بتحبي تطلبي؟</legend><div class="two">${pick('via', 'form', 'form', 'بالفورم', 'بنتواصل معك ونأكد الطلب', 1)}${pick('via', 'wa', 'wa', 'بالواتساب', 'رسالة جاهزة فيها طلبك')}</div></fieldset>
    <fieldset><legend>لوين نبعته؟</legend><div class="two"><div class="f"><label for="nm">الاسم</label><input id="nm" autocomplete="name"><span class="er"></span></div><div class="f"><label for="ph">رقم الموبايل</label><input id="ph" type="tel" inputmode="tel" autocomplete="tel" dir="ltr" style="text-align:right" placeholder="079 000 0000"><span class="er"></span></div>
      <div class="f"><label for="ct">المحافظة</label><select id="ct"><option value="">اختاري المحافظة</option>${CITIES.map(c => `<option>${c}</option>`).join('')}</select><span class="er"></span></div><div class="f"><label for="ad">المنطقة والشارع</label><input id="ad" autocomplete="street-address"><span class="er"></span></div><div class="f all"><label for="nt">ملاحظات (اختياري)</label><textarea id="nt"></textarea></div></div></fieldset>
    <fieldset><legend>كيف بتدفعي؟</legend><div class="two">${pick('pay', 'cash', 'cash', 'كاش', 'للمندوب لما تستلمي', 1)}${pick('pay', 'cliq', 'click', 'كليك', 'بنبعتلك اسم التحويل مع التأكيد')}</div></fieldset></div>
  <aside class="bill"><h2>طلبك</h2><div class="tot" id="tot"></div><div id="gobox"></div></aside></form></div></section>`;

const folds = (sel, cb) => { const all = $$(sel), set = (b, o) => { all.forEach(x => { const s = x === b && o; x.setAttribute('aria-expanded', s); x.nextElementSibling.classList.toggle('on', s); }); cb?.(o ? b : null); }; all.forEach(b => b.onclick = () => set(b, b.getAttribute('aria-expanded') !== 'true')); return i => set(all[i], true); };
/* قطع الزليج بتيجي من برا لمكانها. n من 0 لـ 1 */
const ease = x => 1 - (1 - x) ** 3;
/* ---------- افركي السكراب ---------- */
function rub() {
  const pad = $('#pad'), cv = $('canvas', pad), g = cv.getContext('2d'), im = new Image(), N = 24, M = 14; let W, H, D, hit = new Set(), down = false, last, bits = [], raf = 0, fin = false, ready = false, demo = 0;
  const cover = () => { D = Math.min(devicePixelRatio, 2); W = pad.clientWidth; H = pad.clientHeight; cv.width = W * D; cv.height = H * D; g.setTransform(D, 0, 0, D, 0, 0); const s = Math.max(W / im.width, H / im.height); g.drawImage(im, (W - im.width * s) / 2, (H - im.height * s) / 2, im.width * s, im.height * s); hit.clear(); ready = true; };
  const layer2 = document.createElement('canvas'); layer2.style.pointerEvents = 'none'; pad.append(layer2); const h = layer2.getContext('2d');
  const fly = () => { raf = 0; layer2.width = W; layer2.height = H; bits = bits.filter(b => b.y < H + 9 && b.l > 0); for (const b of bits) { b.vy += .35; b.x += b.vx; b.y += b.vy; b.l -= .012; b.a += b.w; h.save(); h.translate(b.x, b.y); h.rotate(b.a); h.globalAlpha = Math.min(1, b.l * 3); h.fillStyle = b.c; h.beginPath(); h.moveTo(-b.r, -b.r * .3); h.lineTo(b.r * .2, -b.r); h.lineTo(b.r, .2 * b.r); h.lineTo(0, b.r); h.fill(); h.restore(); } if (bits.length) raf = requestAnimationFrame(fly); };
  const prog = () => Math.min(1, hit.size / (N * M) / .62);
  const wipe = (x, y, c = 1) => { if (!ready || fin) return; const R = Math.max(44, Math.min(W, H) * .1), p = last || [x, y], d = Math.hypot(x - p[0], y - p[1]), n = Math.max(1, Math.ceil(d / (R * .25))); g.globalCompositeOperation = 'destination-out';
    for (let i = 1; i <= n; i++) { const u = p[0] + (x - p[0]) * i / n, v = p[1] + (y - p[1]) * i / n; for (let k = 0; k < 9; k++) { const a = Math.random() * 6.283, q = Math.random() * R * .8, r = R * (.16 + Math.random() * .3); g.globalAlpha = .75; g.beginPath(); for (let z = 0; z < 7; z++) g.lineTo(u + Math.cos(a) * q + Math.cos(z * .9) * r, v + Math.sin(a) * q + Math.sin(z * .9) * r); g.fill(); } g.globalAlpha = 1; g.beginPath(); g.arc(u, v, R * .52, 0, 6.283); g.fill();
      if (c) for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const X = Math.floor((u + a * R * .6) / W * N), Y = Math.floor((v + b * R * .6) / H * M); if (X >= 0 && Y >= 0 && X < N && Y < M) hit.add(Y * N + X); } }
    last = [x, y]; if (!CALM && d > 3) { for (let i = 0; i < 4 && bits.length < 160; i++) bits.push({ x: x + (Math.random() - .5) * R, y: y + (Math.random() - .5) * R, vx: (Math.random() - .5) * 7, vy: -Math.random() * 6, r: 3 + Math.random() * 5, l: 1, a: Math.random() * 6, w: (Math.random() - .5) * .4, c: ['#b3152f', '#d8475c', '#7d0a20', '#e88591'][Math.random() * 4 | 0] }); if (!raf) raf = requestAnimationFrame(fly); }
    if (c) { const q = prog(); $('#rubm').style.transform = `scaleX(${q})`; if (q > .25 && q < 1) $('#rubt').textContent = 'كمّلي، هيك بالزبط بيشتغل التقشير: طبقة ورا طبقة.'; if (q >= 1) done(); } };
  const done = () => { if (fin) return; fin = true; cancelAnimationFrame(demo); pad.classList.add('bare'); $('#rubm').style.transform = 'none'; $('#rubt').innerHTML = 'هاد ترتيب بكج العكر الفاسي: السكراب بيقشّر، وبعده كريم الورد بيرطّب.'; $('#rubb').textContent = 'رجّعي السكراب'; say('انكشف كريم الورد'); };
  const reset = () => { fin = false; pad.classList.remove('bare'); g.globalCompositeOperation = 'source-over'; cover(); $('#rubm').style.transform = 'scaleX(0)'; $('#rubt').textContent = 'مرّري على الحبيبات زي ما بتعملي بالحمّام، وشوفي شو بيطلع تحتها.'; $('#rubb').textContent = 'اكشفيها عني'; };
  const at = e => { const r = pad.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  on(pad, 'pointerdown', e => { cancelAnimationFrame(demo); down = true; last = null; wipe(...at(e)); });
  on(pad, 'pointermove', e => { if (e.pointerType === 'mouse' ? true : down) { cancelAnimationFrame(demo); wipe(...at(e)); } });
  on(window, 'pointerup', () => { down = false; last = null; }); on(pad, 'pointercancel', () => { down = false; last = null; }); on(pad, 'pointerleave', () => { last = null; });
  $('#rubb').onclick = () => fin ? reset() : CALM ? done() : auto(1500, 1);
  const auto = (ms, full) => { const t0 = performance.now(); last = null; const f = t => { const k = Math.min(1, (t - t0) / ms); full ? wipe(W * (.5 + .47 * Math.sin(k * 26)), H * (k * 1.04), 1) : wipe(W * (.3 + .4 * k), H * (.5 + .13 * Math.sin(k * 9)), 0); if (k < 1 && !fin) demo = requestAnimationFrame(f); else { last = null; if (full) done(); } }; demo = requestAnimationFrame(f); };
  im.onload = () => { cover(); let w = W; on(window, 'resize', () => { if (pad.clientWidth !== w && !fin) { w = pad.clientWidth; g.globalCompositeOperation = 'source-over'; cover(); } });
    if (!CALM) { const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); auto(900); } }, { threshold: .55 }); io.observe(pad); stop.push(() => io.disconnect()); } };
  im.src = 'img/rub-a.jpg'; stop.push(() => { cancelAnimationFrame(demo); cancelAnimationFrame(raf); });
}

function runHome() {
  const hero = $('#hero'), cv = $('canvas', hero), g = cv.getContext('2d'), tilt = $('#tilt');
  let cur = 0, W, H, dots = [], vis = true, raf = 0, auto;
  const info = p => { $('#now').innerHTML = `<h2><span>${p.name}</span><span>${jd(p.price)}</span></h2><p>${p.line}</p><div class="cta"><button class="btn solid" type="button" data-add="${p.id}">ضيفيه للسلة</button><a class="btn ghost" href="#p-${p.id}">شوفي شو جواه</a></div>`; };
  const size = () => { const d = Math.min(devicePixelRatio, 2); W = hero.clientWidth; H = hero.clientHeight; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); };
  const dust = (n, burst, col) => { const r = $('#stage').getBoundingClientRect(), h = hero.getBoundingClientRect(), cx = r.left - h.left + r.width / 2, cy = r.top - h.top + r.height * .68;
    for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = burst ? 2 + Math.random() * 13 : 0;
      dots.push(burst ? { x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 4, r: 1 + Math.random() * 4.5, l: 1, k: .007 + Math.random() * .013, c: col } : { x: Math.random() * W, y: Math.random() * H, vx: 0, vy: 0, r: .8 + Math.random() * 2.4, l: .25 + Math.random() * .5, k: 0, s: Math.random() * 6.28 }); } };
  let mx = 0, my = 0;
  const frame = t => { raf = 0; if (!vis) return; g.clearRect(0, 0, W, H); const p = PACKS[cur];
    dots = dots.filter(d => d.l > 0);
    for (const d of dots) { if (d.k) { d.vx *= .955; d.vy = d.vy * .955 + .05; d.l -= d.k; d.x += d.vx; d.y += d.vy; } else { d.x += Math.sin(t / 2600 + d.s) * .28 + mx * d.r * .25; d.y -= .12 * d.r; if (d.y < -5) d.y = H + 5; if (d.x < -5) d.x = W + 5; if (d.x > W + 5) d.x = -5; }
      g.globalAlpha = Math.max(0, d.l); g.fillStyle = d.c || p.c.arch; g.beginPath(); g.arc(d.x, d.y, d.r, 0, 6.283); g.fill(); }
    raf = requestAnimationFrame(frame); };
  const kick = () => { if (!raf && vis && !CALM) raf = requestAnimationFrame(frame); };
  const show = (i, ev) => { if (i === cur && tilt.children.length) return; const p = PACKS[i], first = !tilt.children.length, back = i < cur; cur = i;
    $$('.picks [data-i]').forEach((b, j) => b.setAttribute('aria-pressed', j === i));
    const old = $$('.pk', tilt); tilt.insertAdjacentHTML('beforeend', pic(p, 'class="pk" fetchpriority="high"')); const img = tilt.lastElementChild;
    if (first || CALM) { old.forEach(o => o.remove()); paint(hero, p); if (CALM) hero.style.background = p.c.bg; paint(head, p); info(p); if (!CALM) img.animate([{ transform: 'translateY(60px) scale(.7)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 1100, delay: 1000, easing: 'cubic-bezier(.2,1.3,.4,1)', fill: 'backwards' }); return; }
    const hr = hero.getBoundingClientRect(), b = $$('.picks [data-i]')[i].getBoundingClientRect(), x = b.left - hr.left + b.width / 2, y = b.top - hr.top + 24;
    const f = document.createElement('div'); f.className = 'flood'; f.style.background = p.c.bg; hero.prepend(f);
    // الجديد فوق القديم
    $$('.flood', hero).slice(1).forEach(o => hero.prepend(o));
    f.animate([{ clipPath: `circle(0 at ${x}px ${y}px)` }, { clipPath: `circle(${Math.hypot(W, H)}px at ${x}px ${y}px)` }], { duration: 950, easing: 'cubic-bezier(.6,0,.2,1)' }).onfinish = () => { hero.style.background = p.c.bg; f.remove(); };
    setTimeout(() => { paint(hero, p); if (view === 'home') paint(head, p); }, 260);
    const s = back ? -1 : 1;
    old.forEach(o => o.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${s * 46}%,-6%) rotate(${s * 16}deg) scale(.6)`, opacity: 0 }], { duration: 480, easing: 'cubic-bezier(.6,0,.9,.4)', fill: 'forwards' }).onfinish = () => o.remove());
    img.animate([{ transform: `translate(${-s * 50}%,10%) rotate(${-s * 14}deg) scale(.5)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 950, delay: 260, easing: 'cubic-bezier(.2,1.25,.35,1)', fill: 'backwards' });
    setTimeout(() => { dust(W < 860 ? 110 : 230, 1, p.c.arch); }, 420);
    const n = $('#now'); n.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: 'forwards' }).onfinish = () => { info(p); n.animate([{ opacity: 0, transform: 'translateX(24px)' }, { opacity: 1, transform: 'none' }], { duration: 500, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'forwards' }); };
  };
  size(); if (!CALM) dust(W < 860 ? 40 : 90); show(0); kick();
  PACKS.slice(1).forEach(p => { new Image().src = `img/${p.id}.webp`; });
  on(window, 'resize', size);
  const quit = () => { clearInterval(auto); auto = 0; };
  if (!CALM) auto = setInterval(() => { if (vis && !document.hidden) show((cur + 1) % PACKS.length); }, 6000);
  on($('.picks'), 'click', e => { const b = e.target.closest('[data-i]'); if (b) { quit(); show(+b.dataset.i); } });
  on(hero, 'focusin', quit); on(hero, 'pointerdown', quit); on($('#now'), 'pointerenter', quit);
  on(hero, 'pointermove', e => { if (CALM || e.pointerType === 'touch') return; mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; tilt.style.transform = `rotateY(${mx * 16}deg) rotateX(${-my * 9}deg) translate(${mx * 26}px,${my * 14}px)`; });
  const io = new IntersectionObserver(([e]) => { vis = e.isIntersecting; kick(); }); io.observe(hero);
  stop.push(() => { io.disconnect(); quit(); cancelAnimationFrame(raf); vis = false; });


  /* وقفة وتبديل بالسحب */
  const pz = $('#pz'); const hide = () => { if (!auto) pz.hidden = true; }; pz.onclick = () => { quit(); pz.hidden = true; }; if (CALM) pz.hidden = true; on(hero, 'pointerdown', () => setTimeout(hide, 0)); on(hero, 'focusin', () => setTimeout(hide, 0));
  { let sx = null, sy; const sg = $('#stage'); on(sg, 'pointerdown', e => { sx = e.clientX; sy = e.clientY; }); on(window, 'pointerup', e => { if (sx === null) return; const dx = e.clientX - sx, dy = e.clientY - sy; sx = null; if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) { quit(); show((cur + (dx > 0 ? 1 : -1) + PACKS.length) % PACKS.length); } }); }

  /* الألواح */
  const acc = $('#acc'), pans = $$('.pan'), open = el => pans.forEach(p => p.classList.toggle('on', p === el));
  pans.forEach(p => { p.tabIndex = 0; p.addEventListener('pointerenter', e => e.pointerType === 'mouse' && open(p)); p.addEventListener('focusin', () => open(p)); p.addEventListener('click', e => { if (!e.target.closest('a,button') && (phone() || p.classList.contains('on'))) { click = true; location.hash = 'p-' + p.dataset.id; } }); p.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target === p) { click = true; location.hash = 'p-' + p.dataset.id; } }); });
  const ps0 = $$('#pos svg'), posi = () => { const w = pans[0].offsetWidth + 12, k = Math.min(4, Math.round(-acc.scrollLeft / w)); ps0.forEach((s, i) => s.classList.toggle('on', i === k)); }; on(acc, 'scroll', posi, { passive: true }); posi();

  rub();
  /* الطقوس والمكان الحالي */
  const rit = $('#ritual'), T = tiles(), ps = $$('.rose path'), G = $('.rose g'), says = $$('.say'), bars = $$('.bars i'), par = $('#para'), wh = $('#where'), secs = WHERE.map(([h]) => $('#' + h));
  const scroll = () => {
    let k = 0; secs.forEach((s, i) => { if (s.getBoundingClientRect().top < innerHeight * .45) k = i; }); $$('a', wh).forEach((a, i) => { a.classList.toggle('on', i === k); i === k ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); }); wh.classList.toggle('on', scrollY > innerHeight * .5 && $('#foot').getBoundingClientRect().top > innerHeight * .8);
    $$('#nav>a').forEach(a => a.hash === '#' + WHERE[k][0] ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
    if (CALM) return; const r = par.parentNode.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight) par.style.transform = `translateY(${-13 * Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight + r.height)))}%)`;
    const b = rit.getBoundingClientRect(); if (b.bottom < -50 || b.top > innerHeight * 1.2) return;
    const pr = Math.min(1, Math.max(0, (-b.top + innerHeight * .25) / (b.height - innerHeight))) * 5, st = Math.min(4, Math.floor(pr)); says.forEach((s, i) => s.classList.toggle('on', i === st)); bars.forEach((x, i) => x.style.setProperty('--p', Math.min(1, Math.max(0, pr - i))));
    G.setAttribute('transform', `rotate(${(pr * 9 - 45).toFixed(2)})`); T.forEach((t, i) => { const e = ease(Math.min(1, Math.max(0, (pr - t.g - (i % 8) * .035) * 1.5))), [x, y] = pol((1 - e) * 460, t.a); ps[i].setAttribute('transform', t.g ? `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${((1 - e) * 200).toFixed(1)})` : `scale(${e.toFixed(3)})`); ps[i].style.opacity = Math.min(1, e * 2.5); });
  };
  on(window, 'scroll', scroll, { passive: true }); on(window, 'resize', scroll); scroll();
  $$('[data-step]').forEach(b => b.onclick = () => scrollTo({ top: rit.offsetTop + (rit.offsetHeight - innerHeight) * (+b.dataset.step + .75) / 5 - innerHeight * .25, behavior: SMOOTH }));
  const kn = $('#know'), cam = $('.cam', kn); let was;
  folds('[data-k]', b => { if (!b) return; const k = KNOW[+b.dataset.k], p = by(k.at[0]); paint(kn, p); if (was !== p.id) { cam.innerHTML = pic(p); was = p.id; void cam.offsetWidth; } zoom(cam.firstChild, p.items[k.at[1]], phone() ? 1.7 : 2.3); })(0);
}
function runProduct(p) {
  paint(head, p); let q = 1; const v = $('#view'), shot = $('.shot', v), buy = $('#buy'), saved = store.get('rouh-draft', {}).ct;
  const open = folds('.pcs [data-pc]', b => { const it = b ? p.items[+b.dataset.pc] : null; $('#nov').hidden = !(it && !it.x); zoom(shot, it, phone() ? 1.8 : 2.1); v.classList.toggle('zoomed', !!(it && it.x)); });
  $$('.hot').forEach(h => h.onclick = () => open(+h.dataset.pc)); const shut = () => { const b = $('.pcs [aria-expanded=true]'); if (b) b.click(); }; $('.back', v).onclick = shut;
  const wa = () => { $('#direct').href = `https://wa.me/${SHOP.wa}?text=` + encodeURIComponent(`مرحبا روح كير، بدي أطلب:\n• ${p.name} × ${q} = ${jd(p.price * q)}`); }; wa();
  buy.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.q) { q = Math.min(20, Math.max(1, q + +b.dataset.q)); $('.qty b', buy).textContent = q; $('[data-q="-1"]', buy).disabled = q < 2; wa(); } else { shut(); add(p.id, q, b, 0, $('img', shot)); } };
  const sel = $('#shipto'), fee = () => { const am = sel.value === 'عمّان'; $('#fee').textContent = am ? jd(SHOP.amman) : 'بنأكدها معك'; $('#feen').textContent = am ? `يعني البكج واصل لبابك بـ${jd(p.price + SHOP.amman)}.` : 'بنحكيلك الأجرة قبل ما نبعت الطلب.'; }; if (saved) sel.value = saved; fee(); sel.onchange = () => { fee(); store.set('rouh-draft', { ...store.get('rouh-draft', {}), ct: sel.value }); };
  if (!CALM) shot.animate([{ transform: 'translateY(30%) scale(.7)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 900, delay: 200, easing: 'cubic-bezier(.2,1.25,.35,1)', fill: 'backwards' });
  const st = $('#stick'), io = new IntersectionObserver(([e]) => { const o = !e.isIntersecting && (e.boundingClientRect.top < 0 || phone()); st.classList.toggle('on', o); root.classList.toggle('hasstick', o); }, { rootMargin: '0px 0px -84px 0px', threshold: .6 }); io.observe(buy); stop.push(() => { io.disconnect(); root.classList.remove('hasstick'); });
}
function runShop() {
  const grid = $('#grid'), draw = k => { const l = PACKS.filter(p => k === 'all' || p.tags.includes(k)); grid.innerHTML = l.map(card).join('') + `<button class="card askc" type="button" data-quiz>${rosette('mini')}<span>محتارة؟ جاوبي ثلاث أسئلة وبنختار سوا</span></button>`; $('#res').textContent = l.length === 1 ? 'بكج واحد' : l.length === 2 ? 'بكجين' : l.length + ' بكجات';
    if (!CALM) [...grid.children].forEach((c, i) => c.animate([{ clipPath: 'inset(100% 0 0 0 round 26px)' }, { clipPath: 'inset(0 0 0 0 round 26px)' }], { duration: 700, delay: i * 70, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' })); };
  $('.fil').onclick = e => { const b = e.target.closest('button'); if (!b) return; $$('.fil button').forEach(x => x.setAttribute('aria-pressed', x === b)); draw(b.dataset.f); say($('#res').textContent); }; draw('all');
}

/* ---------- وضع الجلسة: الزليج بيكتمل مع الوقت ---------- */
let livePack = 'aker';
V.session = () => { const p = by(livePack); return `<section class="live" style="${vars(p)}"><div class="wrap start"><div><h1>وضع الجلسة</h1><p>خدي الموبايل معك على الحمّام. بنعدّلك الوقت، وبنحكيلك شو تعملي وشو تمسكي بإيدك بكل خطوة، وبنرنّلك لما تخلص. وكل ما مشى الوقت، بتتركّب نجمتك.</p><p><b>أي بكج معك؟</b></p><div class="lp" id="lp">${PACKS.map(o => `<button type="button" data-l="${o.id}" aria-pressed="${o === p}">${star(o)}<span>${o.short}</span></button>`).join('')}</div><button class="btn gold" type="button" id="lgo">${ic('play')} ابدي، حوالي ${mins(p)} دقيقة</button><p class="sm">إذا دختي أو انزعجتي من البخار، وقّفي واطلعي ارتاحي.</p></div>${rosette('mini')}</div></section>`; };
function runSession() {
  root.classList.add('onlive'); stop.push(() => root.classList.remove('onlive')); paint(head, by(livePack)); head.style.setProperty('--on', '#fff');
  $('#lp').onclick = e => { const b = e.target.closest('button'); if (b) { livePack = b.dataset.l; stop.forEach(f => f()); stop = []; main.innerHTML = V.session(); runSession(); $(`[data-l=${livePack}]`).focus(); } };
  $('#lgo').onclick = () => { let ac; try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch {} session(by(livePack), ac); };
}
const HOLD = { 1: ['soap'], 2: ['glove'], 3: ['aker-scrub', 'nila-scrub', 'coffee-scrub', 'nila-mask'], 4: ['rose', 'shea', 'cocoa', 'rosewater', 'musk', 'foot'] };
function session(p, ac) {
  const S = stepsOf(p), box = $('.live'), T = tiles(); let n = 0, left = 0, total = 1, run = true, end = 0, iv, lock, lit = -1;
  const ping = () => { if (!ac) return; [523, 659, 784].forEach((f, i) => { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + i * .22; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.16, t + .02); g.gain.exponentialRampToValueAtTime(.001, t + 1.4); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + 1.5); }); };
  try { navigator.wakeLock?.request('screen').then(l => { lock = l; }, () => {}); } catch {}
  box.innerHTML = `<div class="wrap run"><div class="lt"><div class="sayl" aria-live="polite"></div><div class="tm"><b role="timer"></b><small></small></div><ol class="plan">${S.map((s, i) => `<li><button type="button" data-n="${i}">${s.t}<span>${mm(s.m)}</span></button></li>`).join('')}</ol><div class="ctl"><button type="button" class="btn gold" data-c="pp"></button><button type="button" class="btn ghost" data-c="more">+ دقيقة</button><button type="button" class="btn ghost sq" data-c="prev" aria-label="الخطوة السابقة">${ic('back')}</button><button type="button" class="btn ghost sq" data-c="next" aria-label="الخطوة الجاية">${ic('go')}</button></div></div>${rosette('grow')}</div>`;
  const ps = $$('.grow path', box); { const g0 = $('.grow g', box), gh = g0.cloneNode(true); gh.classList.add('ghost'); g0.before(gh); } const grow = f => { const k = Math.min(ps.length, Math.max(1, Math.round(f * ps.length))); if (k === lit) return; lit = k; ps.forEach((e, i) => { const [x, y] = pol(420, T[i].a); e.style.transform = i < k ? 'none' : `translate(${x}px,${y}px) rotate(180deg)`; e.style.opacity = i < k ? 1 : 0; }); };
  const pp = () => { $('[data-c=pp]', box).innerHTML = run ? ic('pause') + 'وقّفي' : ic('play') + 'كمّلي'; };
  const tick = () => { if (run) left = Math.max(0, Math.round((end - Date.now()) / 1000)); $('.tm b', box).textContent = Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0'); grow((n + 1 - left / total) / S.length); if (run && left <= 0) { ping(); n < S.length - 1 ? to(n + 1) : finish(); } };
  const to = i => { n = i; const s = S[i]; left = total = s.m * 60; end = Date.now() + left * 1000; const hold = p.items.filter(t => (HOLD[s.i] || []).includes(t.k)).map(t => t.n); $('.sayl', box).innerHTML = `<h1>${s.t}</h1><p>${s.d}</p>${hold.length ? `<p class="hand">بإيدك هلأ: ${hold.join('، ')}</p>` : ''}`; $('.tm small', box).textContent = `خطوة ${i + 1} من ${S.length}`; $$('.plan li', box).forEach((l, j) => l.className = j === i ? 'on' : j < i ? 'ok' : ''); $('[data-c=prev]', box).disabled = !i; pp(); tick(); };
  const finish = () => { clearInterval(iv); lock?.release?.(); box.innerHTML = `<div class="wrap start"><div><h1>نعيمًا</h1><p>خلصت جلستك واكتملت نجمتك. اشربي مي، ودلّلي حالك شوي. مرة بالأسبوع بتكفي لمعظم الناس.</p><div class="cta"><a class="btn gold" href="#home">الرئيسية</a><a class="btn ghost" href="#p-${p.id}">اطلبي البكج مرة ثانية</a></div></div>${rosette('mini spin')}</div>`; say('خلصت الجلسة، نعيمًا'); };
  $('.ctl', box).onclick = e => { const c = e.target.closest('button')?.dataset.c; if (!c) return; if (c === 'pp') { run = !run; if (run) end = Date.now() + left * 1000; pp(); tick(); } if (c === 'more') { left += 60; total = Math.max(total, left); end += 60000; if (!run) end = Date.now() + left * 1000; tick(); } if (c === 'prev') to(Math.max(0, n - 1)); if (c === 'next') n < S.length - 1 ? to(n + 1) : finish(); };
  $('.plan', box).onclick = e => { const b = e.target.closest('button'); if (b) to(+b.dataset.n); };
  to(0); scrollTo(0, 0); iv = setInterval(tick, 500); stop.push(() => { clearInterval(iv); lock?.release?.(); ac?.close?.(); });
}
/* ---------- الطلب ---------- */
const F = ['nm', 'ph', 'ct', 'ad', 'nt'];
function runOrder() {
  const f = $('#of'); if (!f) return; const sv = store.get('rouh-draft', {}); F.forEach(i => { if (sv[i]) $('#' + i).value = sv[i]; }); ['via', 'pay'].forEach(n => { const r = sv[n] && $(`#${n}-${sv[n]}`); if (r) r.checked = true; });
  const val = i => $('#' + i).value.trim(), rad = n => $(`[name=${n}]:checked`).value;
  const num = s => s.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[^\d+]/g, '').replace(/^(\+|00)?962/, '0').replace(/^00/, '0').replace(/^7/, '07');
  const rules = { nm: v => v.length < 2 && 'اكتبي اسمك عشان المندوب يعرف مين بيسأل عنه', ph: v => !/^07[789]\d{7}$/.test(num(v)) && (num(v).length < 10 ? 'الرقم ناقص، لازم 10 أرقام' : 'لازم يبدأ بـ 077 أو 078 أو 079، ومن 10 أرقام'), ct: v => !v && 'اختاري المحافظة عشان نحسب التوصيل', ad: v => v.length < 3 && 'اكتبي المنطقة والشارع' };
  const check = i => { const e = rules[i](val(i)) || '', el = $('#' + i), s = el.nextElementSibling; s.textContent = e; s.id = i + '-er'; el.setAttribute('aria-invalid', !!e); el.setAttribute('aria-describedby', s.id); return !e; };
  const fee = () => val('ct') === 'عمّان' ? SHOP.amman : null;
  const text = () => ['مرحبا روح كير، بدي أطلب:', ...lines().map(l => `• ${l.p.name} × ${l.q} = ${jd(l.p.price * l.q)}`), `المجموع: ${jd(sub())}` + (fee() ? ` + توصيل ${jd(fee())} = ${jd(sub() + fee())}` : ' + التوصيل'), '', 'الاسم: ' + val('nm'), 'الموبايل: ' + num(val('ph')), `العنوان: ${val('ct')}، ${val('ad')}`, 'الدفع: ' + (rad('pay') === 'cash' ? 'كاش عند الاستلام' : 'كليك'), ...(val('nt') ? ['ملاحظات: ' + val('nt')] : [])].join('\n');
  const valid = () => { const bad = Object.keys(rules).filter(i => !check(i)); if (bad.length) { const el = $('#' + bad[0]); el.focus({ preventScroll: true }); el.scrollIntoView({ block: 'center', behavior: SMOOTH }); say(bad.length + ' خانات بدها تعبئة'); } return !bad.length; };
  const upd = () => { store.set('rouh-draft', Object.fromEntries([...F.map(i => [i, $('#' + i).value]), ['via', rad('via')], ['pay', rad('pay')]]));
    $('#tot').innerHTML = lines().map(l => `<div class="bl"><span class="bt" style="${vars(l.p)}">${pic(l.p)}</span><span>${l.p.name}${l.q > 1 ? ' × ' + l.q : ''}</span><span>${jd(l.p.price * l.q)}</span></div>`).join('') + `<button class="rm" type="button" data-bag style="justify-self:start">عدّلي السلة</button><hr><div><span>التوصيل</span><span>${fee() ? jd(fee()) : val('ct') ? 'بنأكدها معك' : 'اختاري المحافظة'}</span></div><div class="big"><span>${fee() ? 'المجموع' : 'المجموع قبل التوصيل'}</span><span>${jd(sub() + (fee() || 0))}</span></div>`;
    const wa = rad('via') === 'wa', k = wa ? 'wa' : 'form', go = $('#gobox'); if (go.dataset.k !== k) { go.dataset.k = k; go.innerHTML = wa ? `<a class="btn wa" id="send">${ic('wa')}ابعتي الطلب عالواتساب</a><p>بتنفتح رسالة فيها كل التفاصيل، وإنتِ بتكبسي إرسال.</p>` : `<button class="btn gold" type="submit">أكّدي الطلب</button><p>ما بتدفعي إشي هلأ. بنتواصل معك أول.</p>`; if (wa) $('#send').addEventListener('click', e => { if (!valid()) e.preventDefault(); }); } if (wa) $('#send').href = `https://wa.me/${SHOP.wa}?text=` + encodeURIComponent(text()); };
  f.addEventListener('input', e => { if (e.target.getAttribute?.('aria-invalid') === 'true') check(e.target.id); upd(); }); f.addEventListener('change', e => { if (rules[e.target.id]) check(e.target.id); upd(); });
  $('#ph').addEventListener('blur', e => { const n = num(e.target.value); if (/^07[789]\d{7}$/.test(n)) e.target.value = n.replace(/(\d{3})(\d{3})(\d{4})/, '$1 $2 $3'); });
  f.addEventListener('submit', e => { e.preventDefault(); if (rad('via') === 'wa') return $('#send').click(); if (!valid()) return; const name = val('nm'), ph = val('ph'), pay = rad('pay'), l = lines(), t = sub() + (fee() || 0), hf = fee();
    main.innerHTML = `<section class="order"><div class="wrap">${steps(2)}<div class="done">${rosette('win')}<div><h1>تسلمي ${esc(name)}، وصلنا طلبك</h1><p>${l.map(x => x.p.name + (x.q > 1 ? ' × ' + x.q : '')).join('، ')}. ${jd(t)}${hf ? ' مع التوصيل' : ' قبل التوصيل'}.</p><ol class="line3"><li><b>هلأ</b><span>طلبك مسجّل عنا</span></li><li><b>بنحكي معك</b><span>على <span class="ltr">${esc(ph)}</span>، نأكد العنوان والموعد</span></li><li><b>بيوصلك لباب البيت</b><span>${pay === 'cliq' ? 'الدفع كليك، وبنبعتلك اسم التحويل مع التأكيد' : 'الدفع كاش للمندوب'}</span></li></ol><p class="proto">نموذج تصميم: الطلب ما انبعت لحدا لسا. بيشتغل لما نربطه بالداشبورد.</p><div class="cta"><a class="btn wine" href="#session">جرّبي وضع الجلسة</a><a class="lk" href="#home">ارجعي للرئيسية</a></div></div></div></div></section>`;
    if (!CALM) { const T = tiles(); $$('.win path').forEach((p, i) => { const [x, y] = pol(420, T[i].a); p.animate([{ transform: `translate(${x}px,${y}px) rotate(180deg)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 1000, delay: T[i].g * 170 + (i % 8) * 25, easing: 'cubic-bezier(.2,1.1,.3,1)', fill: 'backwards' }); }); }
    livePack = l[0].p.id; view = 'done'; cart = {}; drawCart(); store.set('rouh-draft', { ct: sv.ct }); scrollTo(0, 0); say('تم تأكيد الطلب'); });
  upd();
}

/* ---------- التنقّل: كل رجعة بترجعك لنفس المكان ---------- */
const IN = ['hero', 'rub', 'packs', 'help', 'ritual', 'know', 'how', 'faq'], VIEWS = ['shop', 'order', 'session'], pos = {}; let click = false, cur = '', moving = false, lastXY = [innerWidth / 2, innerHeight / 2]; addEventListener('pointerdown', e => { lastXY = [e.clientX, e.clientY]; }, true);
const target = h => h.startsWith('p-') && by(h.slice(2)) ? h : VIEWS.includes(h) ? h : 'home';
const jump = (h, b) => { const e = $('#' + h); if (e) e.scrollIntoView({ behavior: b }); };
function render(h, y) {
  stop.forEach(f => f()); stop = []; head.classList.remove('stuck'); head.style.setProperty('--on', '#2c0711'); const t = target(h), p = t.startsWith('p-') && by(t.slice(2)); view = t; main.innerHTML = p ? V.product(p) : V[t]();
  p ? runProduct(p) : t === 'shop' ? runShop() : t === 'order' ? runOrder() : t === 'session' ? runSession() : runHome();
  scrollTo({ top: y || 0, behavior: 'instant' }); if (!y && t === 'home' && IN.includes(h)) jump(h, 'instant'); bar();
  $$('#nav>a,.tabs a').forEach(a => { const x = a.hash.slice(1); x === t ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); }); if (p && p.id !== 'aker') $('#nshop').setAttribute('aria-current', 'true'); if (p) $('.tabs a[href="#shop"]').setAttribute('aria-current', 'true');
  document.title = (p ? p.name + ' | ' : { shop: 'المتجر | ', order: 'الطلب | ', session: 'وضع الجلسة | ' }[t] || 'متجر ') + 'روح كير';
}
function route() {
  const h = location.hash.slice(1) || 'home', t = target(h), byClick = click; click = false; openCart(false); openQuiz(false); menu(false);
  if (h === 'main') return; if (t === view && t === 'home') { cur = h; return IN.includes(h) ? jump(h, SMOOTH) : scrollTo({ top: 0, behavior: SMOOTH }); } if (t === view) return;
  const y = byClick || !view ? 0 : pos[t]; cur = h; if (!view || CALM) return render(h, y); 
  const p = t.startsWith('p-') && by(t.slice(2)), w = $('#wipe'), [x, z] = lastXY, R = Math.hypot(innerWidth, innerHeight); w.style.background = p ? p.c.bg : t === 'home' ? A.c.bg : t === 'session' ? by(livePack).c.deep : '#3a0616'; moving = true;
  w.animate([{ clipPath: `circle(0 at ${x}px ${z}px)` }, { clipPath: `circle(${R}px at ${x}px ${z}px)` }], { duration: 430, easing: 'cubic-bezier(.6,0,.4,1)', fill: 'forwards' }).onfinish = () => { render(location.hash.slice(1) || 'home', y); moving = false; if (byClick) main.focus({ preventScroll: true }); w.animate([{ clipPath: 'circle(150%)', opacity: 1 }, { clipPath: 'circle(150%)', opacity: 0 }], { duration: 320, fill: 'forwards' }).onfinish = () => w.getAnimations().forEach(a => a.cancel()); };
}
const menu = o => { head.classList.toggle('open', o); $('#menu').setAttribute('aria-expanded', o); };
const bar = () => { head.classList.toggle('stuck', scrollY > (view === 'home' ? innerHeight * .82 : 30) && view !== 'session'); };
addEventListener('scroll', () => { bar(); if (view && !moving) pos[view] = scrollY; }, { passive: true }); addEventListener('hashchange', route);
try { history.scrollRestoration = 'manual'; } catch {}
document.addEventListener('click', e => {
  const t = e.target, a = t.closest('[data-add]'), q = t.closest('#draw [data-q]'), r = t.closest('[data-rm]'), lv = t.closest('[data-live]');
  if (a) { const bx = a.closest('.pan,.card'); add(a.dataset.add, 1, a, 'quiet' in a.dataset, bx ? $('img', bx) : a.closest('.hero') ? $('#tilt .pk:last-child') : a.closest('.stick') ? null : null); }
  if (q) { const id = q.dataset.id, d = q.dataset.q; cart[id] = Math.min(20, Math.max(1, cart[id] + +d)); drawCart(); $(`#draw [data-id="${id}"][data-q="${d}"]`)?.focus(); }
  if (r) { const id = r.dataset.rm, n = cart[id]; delete cart[id]; drawCart(); $('#draw').focus(); toast(`شلنا ${by(id).name}`, () => { cart[id] = n; drawCart(); if (view === 'order') render('order'); }); }
  if ((q || r || a) && view === 'order') { if (!pieces()) render('order'); else $('#of')?.dispatchEvent(new Event('change')); }
  if (lv) { livePack = lv.dataset.live; click = true; location.hash = 'session'; }
  if (t.closest('[data-quiz]')) openQuiz(true); else if (t.closest('[data-close]') || t.id === 'veil') { openCart(false); openQuiz(false); }
  if (t.closest('#bag,[data-bag]')) { menu(false); openCart(true); } if (t.closest('#menu')) menu(!head.classList.contains('open'));
  const l = t.closest('a[href^="#"]'); if (l && !e.defaultPrevented) { click = true; if (l.hash === location.hash) route(); }
});
addEventListener('keydown', e => { if (e.key === 'Escape') { openCart(false); openQuiz(false); menu(false); }
  const box = root.classList.contains('quiz') ? '#quiz' : root.classList.contains('cart-open') ? '#draw' : ''; if (e.key === 'Tab' && box) { const f = $$('a[href],button:not(:disabled)', $(box)), i = f.indexOf(document.activeElement); if (e.shiftKey ? i <= 0 : i === f.length - 1) { e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0].focus(); } } });
$$('#nav>a').forEach((a, i) => a.style.setProperty('--i', i));
{ const d = $('#doors'); let seen; try { seen = sessionStorage.getItem('rouh-door'); sessionStorage.setItem('rouh-door', 1); } catch {} if (seen || location.hash.length > 1 && location.hash !== '#home') d.remove(); else setTimeout(() => d.remove(), 2200); }
drawCart(); route();
}
