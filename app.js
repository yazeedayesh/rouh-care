{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const CALM = matchMedia('(prefers-reduced-motion:reduce)').matches, SMOOTH = CALM ? 'auto' : 'smooth', phone = () => innerWidth <= 800;
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const by = id => PACKS.find(p => p.id === id), jd = n => n + '\u00a0' + (n >= 3 && n <= 10 ? 'دنانير' : 'دينار');
const ic = (n, c = '') => `<svg class="${c}" aria-hidden="true"><use href="#${n}"/></svg>`;
const img = (n, alt = '', x = 'loading="lazy"') => `<img src="img/${n}" alt="${alt}" ${x}>`;
const vars = p => `--bg:${p.c[0]};--on:${p.c[1]}`, nph = (p, alt = '', x = 'loading="lazy"') => img(`n-${p.id}.jpg`, alt, x);
const say = t => { $('#live').textContent = t; };
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };
const main = $('#main'), head = $('#top'), root = document.documentElement;
let stop = [], view = ''; const on = (t, e, f, o) => { t.addEventListener(e, f, o); stop.push(() => t.removeEventListener(e, f, o)); };
const count = p => p.items.length === 2 ? 'قطعتين' : p.items.length + '\u00a0قطع';
const stepsOf = p => STEPS.map((s, i) => ({ ...s, m: MIN[i], i })).filter(s => !s.p.length || s.p.includes(p.id)).map(s => s.i !== 3 ? s : p.tags.includes('mask') ? { ...s, m: 12, d: 'سكراب دقيقتين بحركات دائرية واشطفي. بعده الماسك للمدة المكتوبة على علبته، وإذا خلص الوقت قبلها زيدي دقيقة.' } : { ...s, t: 'السكراب', d: 'دقيقتين بحركات دائرية خفيفة على بشرة مبلولة، وبعدها اشطفي منيح.' });

/* ---------- تنبيه صغير مع تراجع ---------- */
let tt; function toast(t, undo) { const b = $('#toast'); b.innerHTML = `<span>${t}</span>${undo ? '<button type="button">تراجع</button>' : ''}`; if (undo) $('button', b).onclick = () => { undo(); b.classList.remove('on'); }; b.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => b.classList.remove('on'), undo ? 6000 : 2600); }

/* ---------- السلة ---------- */
let cart = store.get('rouh-cart', {}); for (const k in cart) if (!by(k) || !(cart[k] > 0)) delete cart[k];
const lines = () => Object.keys(cart).map(id => ({ p: by(id), q: cart[id] }));
const sub = () => lines().reduce((a, l) => a + l.p.price * l.q, 0), pieces = () => lines().reduce((a, l) => a + l.q, 0);
const qty = (q, id = '') => `<span class="qty"><button type="button" data-q="1" data-id="${id}" aria-label="زيدي وحدة">+</button><b>${q}</b><button type="button" data-q="-1" data-id="${id}" aria-label="نقّصي وحدة" ${q < 2 ? 'disabled' : ''}>−</button></span>`;
function drawCart() {
  store.set('rouh-cart', cart); const n = pieces(); $$('.count').forEach(c => { c.textContent = n; c.classList.toggle('z0', !n); }); $('#bag').setAttribute('aria-label', `السلة، ${n} قطع`);
  const o = PACKS.find(p => !cart[p.id]);
  $('#draw').innerHTML = `<div class="dh"><h2>السلة</h2><button class="x" type="button" data-close aria-label="سكّري السلة">${ic('x')}</button></div>
  <div class="li">${lines().map(({ p, q }) => `<div><a href="#p-${p.id}" data-close>${img(`n-${p.id}.jpg`, p.name, '')}</a><div><h3><span>${p.name}</span><span>${jd(p.price * q)}</span></h3><div class="r">${qty(q, p.id)}<button class="rm" type="button" data-rm="${p.id}">شيليه</button></div></div></div>`).join('') || `<div style="display:block"><p>سلتك لسا فاضية. أكتر إشي بنصحك تبلشي فيه هو بكج العكر الفاسي.</p><p style="margin-top:14px"><a class="btn" href="#p-aker" data-close>شوفي العكر الفاسي</a></p><button class="u" type="button" data-quiz>أو خلينا نختار سوا</button></div>`}</div>
  ${n && o ? `<div class="also">${img(`n-${o.id}.jpg`, '', '')}<p>${o.name}<br><span class="mut">${jd(o.price)}</span></p><button class="u" type="button" data-add="${o.id}" data-quiet>ضيفيه كمان</button></div>` : ''}
  ${n ? `<div class="sum"><div class="tl"><span>المجموع</span><span>${jd(sub())}</span></div><p>بدون التوصيل. بتشوفي الأجرة بالخطوة الجاية.</p><a class="btn" href="#order" data-close>كمّلي الطلب ${ic('go')}</a></div>` : ''}`;
}
/* نافذة وحدة مفتوحة بكل لحظة، والتركيز بيرجع لمكانه */
let back; function layer(cls, o, el) { if (o === root.classList.contains(cls)) return; root.classList.toggle(cls, o); if (o) { back = document.activeElement; $(el).focus({ preventScroll: true }); } else back?.isConnected && back.focus({ preventScroll: true }); }
const openCart = o => layer('cart', o, '#draw'), openQuiz = o => { if (o) { openCart(false); quiz(); } layer('quiz', o, '#quiz'); };
function add(id, q = 1, btn, quiet) {
  cart[id] = Math.min(20, (cart[id] || 0) + q); drawCart(); say(by(id).name + ' صار بالسلة'); $$('.count').forEach(c => { c.classList.remove('b'); void c.offsetWidth; c.classList.add('b'); });
  if (btn && !quiet) { const h = btn.innerHTML; if (!btn.classList.contains('ok')) { btn.classList.add('ok'); btn.innerHTML = 'صار بالسلة ' + ic('ok'); setTimeout(() => { btn.classList.remove('ok'); btn.innerHTML = h; }, 1700); } setTimeout(() => openCart(true), 520); }
}

/* ---------- مساعدة الاختيار ---------- */
function quiz() {
  const box = $('#quiz'), a = []; const pics = ['n-aker.jpg', 'n-nila.jpg', 'n-yellow.jpg'];
  const shell = (n, h, pic) => { box.innerHTML = `<div class="qz"><div class="dh"><div class="bar3" aria-hidden="true">${[0, 1, 2].map(i => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</div><button class="x" type="button" data-close aria-label="سكّري">${ic('x')}</button></div><div class="st">${h}</div></div><div class="im">${img(pic, '', '')}</div>`; box.scrollTop = 0; };
  const ask = n => { const k = QUIZ[n]; shell(n, `<p class="mut">سؤال ${n + 1} من 3</p><h2 tabindex="-1">${k.q}</h2><div class="opts">${k.o.map((o, i) => `<button type="button" data-o="${i}" class="${a[n] === i ? 'on' : ''}">${o.t}</button>`).join('')}</div>${n ? `<button class="u" type="button" data-prev style="justify-self:start">السؤال اللي قبله</button>` : ''}`, pics[n]);
    $$('[data-o]', box).forEach(b => b.onclick = () => { a[n] = +b.dataset.o; n < 2 ? ask(n + 1) : end(); }); const p = $('[data-prev]', box); if (p) p.onclick = () => ask(n - 1); $('h2', box).focus({ preventScroll: true }); };
  const end = () => {
    const [x, y] = [QUIZ[0].o[a[0]], QUIZ[1].o[a[1]]], max = QUIZ[2].o[a[2]].max, sc = p => (x.s[p.id] || 0) + (y.s[p.id] || 0) + (p.id === 'aker' ? .5 : 0);
    const rank = l => [...l].sort((m, n) => sc(n) - sc(m)), top = rank(PACKS)[0], ok = rank(PACKS.filter(p => p.price <= max)), p = ok[0], alt = ok.find(o => o !== p && sc(o) > .5);
    const why = [x, y].filter(o => o.s[p.id]).map(o => o.w); if (max < 99) why.push(`ضمن ميزانيتك، بـ${jd(p.price)}`); if (why.length < 2) why.push(`${count(p)} بعلبة وحدة`);
    shell(2, `<p class="mut">اللي بنرشّحه إلك</p><h2 tabindex="-1">${p.name}</h2><ul class="why" style="list-style:none;margin:0;padding:0">${why.map(w => `<li>${ic('ok')}${w}</li>`).join('')}</ul>${top !== p ? `<p class="note">الأقرب لإجاباتك هو ${top.name}، بس سعره ${jd(top.price)} وهاد فوق الميزانية اللي اخترتيها.</p>` : ''}<div class="cta" style="margin:0"><button class="btn" type="button" id="qadd">ضيفيه، ${jd(p.price)}</button><a class="u" href="#p-${p.id}" data-close>شوفي التفاصيل</a></div>${alt ? `<p class="mut">وقريب منه: <a class="u" href="#p-${alt.id}" data-close>${alt.name}</a></p>` : ''}<button class="u mut" type="button" id="qre" style="justify-self:start">أعيد الأسئلة</button>`, `n-${p.id}.jpg`);
    $('#qadd').onclick = () => { openQuiz(false); add(p.id); openCart(true); }; $('#qre').onclick = () => { a.length = 0; ask(0); }; $('h2', box).focus({ preventScroll: true }); say('بنرشّحلك ' + p.name);
  };
  ask(0);
}

/* ---------- قطع مشتركة ---------- */
const card = p => `<article class="card pk" style="${vars(p)}"><a class="ph" href="#p-${p.id}" aria-label="${p.name}">${nph(p, p.name)}</a><div class="tx"><h3><a href="#p-${p.id}">${p.name}</a><span>${jd(p.price)}</span></h3><p>${p.line}</p><div class="cta"><button class="btn on" type="button" data-add="${p.id}">ضيفيه للسلة</button><a class="btn gh" href="#p-${p.id}">شو جواه؟</a></div></div></article>`;
const crumb = t => `<nav class="crumb" aria-label="مكانك بالموقع"><a href="#home">الرئيسية</a><span>/</span>${t.map(([h, n]) => h ? `<a href="#${h}">${n}</a><span>/</span>` : `<span aria-current="page">${n}</span>`).join('')}</nav>`;
const RIMG = ['scene-musk.jpg', 'scene-soap.jpg', 'n-coffee.jpg', 'scene-aker-scrub.jpg', 'scene-rosewater.jpg'], KIMG = ['scene-aker-scrub.jpg', 'scene-nila-scrub.jpg', 'scene-soap.jpg', 'scene-coffee.jpg', 'scene-butters.jpg', 'scene-coffee.jpg', 'scene-rosewater.jpg', 'scene-musk.jpg'];
const CMP = [['سكراب', 'scrub'], ['ليفة', 'glove'], ['صابون بلدي', 'soap'], ['ماسك', 'mask'], ['ترطيب للجسم', 'butter'], ['مسك', 'musk'], ['عناية بالأقدام', 'feet']];
const WHERE = [['hero', 'البداية'], ['packs', 'البكجات'], ['items', 'المنتجات'], ['help', 'اختاري سوا'], ['rub', 'جرّبي السكراب'], ['ritual', 'الطقوس'], ['know', 'المكونات'], ['how', 'الطلب'], ['faq', 'الأسئلة']];
const V = {}, A = by('aker');
/* المنتجات المفردة: من البكجات ومن EXTRA */
const ITEMS = []; PACKS.forEach(p => p.items.forEach(t => { let i = ITEMS.find(o => o.k === t.k); if (!i) ITEMS.push(i = { ...t, cat: CATOF[t.k], in: [] }); i.in.push(p); })); EXTRA.forEach(t => ITEMS.push({ ...t, in: [] }));
const item = k => ITEMS.find(i => i.k === k), pr = t => t.price ? jd(t.price) : 'السعر قريبًا', ask = t => `https://wa.me/${SHOP.wa}?text=${encodeURIComponent('مرحبا روح كير، بدي أسأل عن ' + t.n)}`;
const icard = t => `<article class="card it"><div class="w"><a class="ph" href="#i-${t.k}" aria-label="${t.n}">${img(`it-${t.k}.webp`, t.n)}</a></div><div class="n"><h3><a href="#i-${t.k}">${t.n}</a></h3></div><p>${t.in.length ? 'ضمن ' + (t.in.length > 1 ? t.in.length + ' بكجات' : t.in[0].name) : pr(t)}${t.s ? '، ' + t.s : ''}</p></article>`;
V.home = () => `
<section class="hero" id="hero"><div class="slides" id="slides">${PACKS.map((p, i) => `<picture class="sl${i ? '' : ' on'}"><source media="(max-width:800px)" srcset="img/n-${p.id}-m.jpg"><img src="img/n-${p.id}-w.jpg" alt="${i ? '' : p.name}" ${i ? 'loading="lazy"' : 'fetchpriority="high"'}></picture>`).join('')}</div>
  <div class="t"><div class="ti"><h1>كل روح إلها لون</h1><p>حمّام مغربي كامل بعلبة وحدة، بيوصلك لباب بيتك بأي محافظة بالأردن.</p></div><div class="bt"><div class="now" id="now"></div><div class="picks" role="group" aria-label="اختاري لون بكجك">${PACKS.map((p, i) => `<button type="button" data-i="${i}" aria-pressed="${!i}" style="${vars(p)}"><i></i><span>${p.short}</span></button>`).join('')}</div></div></div></section>
<section class="facts" aria-label="معلومات الطلب"><div>${ic('truck')}توصيل لكل محافظات الأردن</div><div>${ic('cash')}كاش عند الاستلام أو كليك</div><div>${ic('tel')}بنتواصل معك قبل ما نبعت الطلب</div></section>
<section class="panels" id="packs"><div class="hd"><div><h2>خمس بكجات، خمس أرواح</h2><p>كل بكج جلسة كاملة بلون وريحة. اختاري واحد وشوفي شو جواه.</p></div><a class="btn gold" href="#shop-packs">كل البكجات</a></div>
  <div class="acc" id="acc">${PACKS.map((p, i) => `<article class="pan${i ? '' : ' on'}" style="${vars(p)}" data-id="${p.id}">${img(`n-${p.id}-m.jpg`)}<div class="nm"><b>${p.short}</b><span>${jd(p.price)}</span></div><div class="more"><h3>${p.name}</h3><p>${p.items.map(t => t.n).join('، ')}</p><div class="cta"><button class="btn on" type="button" data-add="${p.id}">ضيفيه، ${jd(p.price)}</button><a class="btn gh" href="#p-${p.id}">شو جواه؟</a></div></div></article>`).join('')}</div></section>
<section class="sec items" id="items"><div class="hd"><h2>أو اختاري قطعة لحالها</h2><a class="u" href="#shop">كل المنتجات</a></div><div class="tiles">${[['scene-musk.jpg', 'مسك', 'ثلاث روائح', 'shop-scent'], ['scene-rosewater.jpg', 'ماء الورد', 'ثلاث أنواع', 'shop-face'], ['scene-lips.jpg', 'الشفايف', 'تنت ومرطب', 'shop-lips'], ['scene-butters.jpg', 'ترطيب', 'زبدة وكريمات', 'shop-moist']].map(([f, n, d, h]) => `<a href="#${h}">${img(f, n)}<span><b>${n}</b><small>${d}</small></span></a>`).join('')}</div></section>
<section id="help"><div class="help"><div class="t"><h2>محتارة؟ خلينا نختار سوا</h2><p>ثلاث أسئلة سريعة، وبنرشّحلك البكج الأنسب ومعه السبب.</p><button class="btn" type="button" data-quiz>ابدي الأسئلة</button></div><div class="rv">${img('all-w.jpg', 'منتجات روح كير مع بعض على حجر')}</div></div>
  <details class="cmp"><summary>أو قارني بين الخمسة بجدول ${ic('plus')}</summary><table><thead><tr><td></td>${PACKS.map((p, i) => `<th scope="col" class="c0"><a href="#p-${p.id}">${img(`n-${p.id}.jpg`)}<span>${p.short}</span></a></th>`).join('')}</tr></thead><tbody>${CMP.map(([n, t]) => `<tr><th scope="row">${n}</th>${PACKS.map((p, i) => `<td class="c0">${p.tags.includes(t) ? ic('ok') + '<span class="sr">موجود</span>' : '<span class="sr">مش موجود</span>'}</td>`).join('')}</tr>`).join('')}<tr><th scope="row">السعر بالدينار</th>${PACKS.map((p, i) => `<td class="c0">${p.price}</td>`).join('')}</tr></tbody></table></details></section>
<section class="rub" id="rub"><div class="tx"><h2>افركي السكراب بإصبعك</h2><p id="rubt">مرّري على الحبيبات زي ما بتعملي بالحمّام، وشوفي شو بيطلع تحتها.</p><div class="meter" aria-hidden="true"><i id="rubm"></i></div><button class="u" type="button" id="rubb">اكشفيها عني</button></div><div class="pad" id="pad"><canvas aria-hidden="true"></canvas></div></section>
<section class="rit" id="ritual"><div class="pin"><div class="stack">${RIMG.map(n => `<div>${img(n)}</div>`).join('')}</div><div class="tx"><h2>طقوس الحمّام المغربي، بخمس خطوات</h2><ol>${STEPS.map((s, i) => `<li class="${i ? '' : 'on'}"><button type="button" data-step="${i}">${s.t}</button><div><p>${s.d}${s.p.length ? `<span class="with">${s.p.map(id => `<a href="#p-${id}">${by(id).short}</a>`).join('')}</span>` : ''}</p></div></li>`).join('')}</ol><a class="btn" href="#session">${ic('clock')} شغّلي الجلسة بالمؤقّت</a></div></div></section>
<section class="sec know" id="know"><div><h2>المكونات، وحكاية كل واحد</h2><div class="ac">${KNOW.map((k, i) => `<div><button type="button" class="r" data-k="${i}" aria-expanded="false">${k.n}${ic('plus', 'pl')}</button><div class="fold"><div><p>${k.d}</p><p>${k.w}</p><p><b>نصيحة:</b> ${k.t}</p></div></div></div>`).join('')}</div></div><div class="im" id="kim"></div></section>
<section class="calm" id="how"><div><h2>كيف بتطلبي؟</h2><ol><li><h3>اختاري</h3><p>بكج كامل أو قطعة لحالها، وضيفيها للسلة.</p></li><li><h3>ابعتي طلبك</h3><p>فورم بدقيقة، أو رسالة واتساب جاهزة فيها كل التفاصيل.</p></li><li><h3>بنأكد معك</h3><p>بنحكي معك على رقمك، ونأكد العنوان وموعد التوصيل والمجموع.</p></li><li><h3>استلمي وادفعي</h3><p>كاش للمندوب لما يوصلك، أو كليك.</p></li></ol><a class="btn gold" href="#shop">ابدي طلبك</a></div><div class="ph"><img id="para" src="img/ritual.webp" width="720" height="950" loading="lazy" alt="سيدة مسترخية بجلسة حمّام مغربي وعلى خدودها ماسك"></div></section>
<section class="sec faq" id="faq"><h2>أسئلة قبل ما تطلبي</h2><div class="ac">${FAQ.map(([q, a]) => `<details><summary>${q}${ic('plus')}</summary><p>${a}</p></details>`).join('')}</div></section>
<nav class="where" id="where" aria-label="أقسام الصفحة">${WHERE.map(([h, n]) => `<a href="#${h}" data-w="${h}"><span>${n}</span></a>`).join('')}</nav>`;
let cat = 'all', find = '';
V.shop = () => `<section class="page sec">${crumb([['', 'المتجر']])}<h1>المتجر</h1><label class="srch"><svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 5 5"/></svg><input id="q" type="search" placeholder="دوّري على مسك، صابون، نيلة" aria-label="بحث بالمنتجات" value="${esc(find)}"></label><div class="fil" role="group" aria-label="الأقسام">${[['all', 'الكل'], ...CATS].map(([k, n]) => `<button type="button" data-f="${k}" aria-pressed="${k === cat}">${n}</button>`).join('')}</div><p class="mut" id="res" style="margin-bottom:16px;font-size:15px"></p><div class="grid" id="grid"></div></section>`;
V.product = p => `<section class="prod world" style="${vars(p)}"><div class="gw"><div class="gal" id="gal" tabindex="0" role="group" aria-label="صور البكج">${['n-' + p.id + '.jpg', 'pack-' + p.id + '.webp', 'tex-' + p.id + '.jpg'].map((n, i) => `<div>${img(n, i ? '' : p.name, i ? 'loading="lazy"' : '')}</div>`).join('')}</div><div class="dots" aria-hidden="true"><i class="on"></i><i></i><i></i></div></div>
  <div class="info">${crumb([['shop', 'المتجر'], ['', p.short]])}<h1>${p.name}</h1><div class="pr">${jd(p.price)}</div><p>${p.line}</p><div class="chips" aria-label="محتويات البكج">${p.items.map((t, i) => `<a href="#inside" data-jump="${i}">${t.n}</a>`).join('')}</div>
  <div class="buy" id="buy">${qty(1)}<button class="btn" type="button" data-buy>ضيفيه للسلة</button></div><a class="btn line" id="direct" href="#">اطلبيه مباشرة عالواتساب</a>
  <div class="ship">${ic('truck')}<label>التوصيل لـ <select id="shipto" aria-label="المحافظة">${CITIES.map(c => `<option>${c}</option>`).join('')}</select></label><output id="fee"></output><p id="feen"></p></div></div></section>
  <section class="inside" id="inside" style="${vars(p)}"><div class="lens" id="lens"><div class="shot">${img(`n-${p.id}.jpg`, 'محتويات ' + p.name)}${p.items.map((t, i) => t.x ? `<button class="hot" type="button" data-pc="${i}" style="left:${(p.box[0] + p.box[2] * t.x / 100).toFixed(1)}%;top:${(p.box[1] + p.box[3] * t.y / 100).toFixed(1)}%" aria-label="${t.n}"><b>${i + 1}</b></button>` : '').join('')}</div><button class="btn unz" type="button">الصورة كاملة</button><p class="nov" id="nov" hidden></p></div>
  <div class="tx"><h2>جوا العلبة</h2><div class="ac pcs">${p.items.map((t, i) => `<div><button type="button" class="r" data-pc="${i}" aria-expanded="false"><span class="num">${i + 1}</span><span>${t.n}</span>${t.s ? `<small>${t.s}</small>` : '<small></small>'}${ic('plus', 'pl')}</button><div class="fold"><div><p>${t.d}</p><p><b>الاستعمال:</b> ${t.u}</p></div></div></div>`).join('')}</div>
  <h3 style="margin:44px 0 6px">قبل أول استعمال</h3><p class="mut">جرّبي كمية صغيرة على باطن إيدك واستني 24 ساعة. لا تستعملي السكراب أو الليفة على جلد مجروح أو ملتهب، أو بعد إزالة الشعر مباشرة. وإذا كنتِ حامل أو عندك حالة جلدية، اسألي دكتورك أول.</p>${p.items.some(t => REAL[t.k]?.nut) ? `<p class="nut">${NUTS}</p>` : ''}</div></section>
  <section class="ses"><div class="tx"><h2>جلستك، حوالي ${stepsOf(p).reduce((a, s) => a + s.m, 0)} دقيقة</h2><ol>${stepsOf(p).map(s => `<li>${s.t}<span>${s.m > 10 ? s.m + '\u00a0دقيقة' : s.m > 2 ? s.m + '\u00a0دقايق' : 'دقيقتين'}</span></li>`).join('')}</ol><p class="mut">خدي الموبايل معك وخلّيه يعدّلك الوقت ويحكيلك شو تعملي بكل خطوة.</p><button class="btn" type="button" data-live="${p.id}">${ic('clock')} ابدي وضع الجلسة</button></div><div class="rv">${img('tex-' + p.id + '.jpg')}</div></section>
  <section class="sec"><div class="hd"><h2>بكجات ثانية</h2><a class="u" href="#shop">كل البكجات</a></div><div class="bento">${PACKS.filter(o => o !== p).map(card).join('')}</div></section>
  <div class="stick" id="stick"><span>${p.name}<br><b style="font-weight:500">${jd(p.price)}</b></span><button class="btn" type="button" data-add="${p.id}">ضيفيه للسلة</button></div>`;
V.item = t => { const c = CATS.find(x => x[0] === t.cat), R = REAL[t.k] || {}, like = ITEMS.filter(o => o !== t && o.cat === t.cat).concat(ITEMS.filter(o => o !== t && o.cat !== t.cat && o.in.some(p => t.in.includes(p)))).slice(0, 4); return `<section class="prod"><div class="gw"><div class="one" id="one">${img(`it-${t.k}.webp`, t.n, 'fetchpriority="high"')}<div class="v3" id="v3"></div>${t.k === 'glove' ? '' : `<button class="btn go3" type="button" id="go3">لفّيها 3D</button><div class="v3b" id="v3b" role="group" aria-label="تحريك المنتج" hidden></div>`}</div>${R.ph?.length ? `<figure class="tx1">${img(`r-${R.ph[0][0]}.webp`, R.ph[0][1])}<figcaption>${R.ph[0][1]}</figcaption></figure>` : ''}</div>
  <div class="info">${crumb([['shop', 'المتجر'], ['shop-' + c[0], c[1]], ['', t.n]])}<h1>${t.n}</h1><div class="pr">${t.in.length && !t.price ? 'ضمن البكج' : pr(t)}</div><p>${t.d}${t.s ? ` ${t.s}.` : ''}</p>
  ${t.in.length ? `<div class="inp">${t.in.map(p => `<div><a href="#p-${p.id}">${img(`n-${p.id}.jpg`, '')}<span>${p.name}<small>${jd(p.price)}، ${count(p)}</small></span></a><button class="btn" type="button" data-add="${p.id}">ضيفيه</button></div>`).join('')}</div>` : `<a class="btn" style="width:100%;margin-top:20px" href="${ask(t)}" target="_blank" rel="noopener">اسألي عن السعر عالواتساب</a>`}
  <h2 class="h3">طريقة الاستعمال</h2><p class="mut">${t.u}</p>${R.ing ? `<h2 class="h3">المكونات</h2><p class="mut">${R.ing.join('، ')}.</p>` : ''}${R.nut ? '<p class="nut">انتبهي: فيه قشور جوز. إذا عندك حساسية من المكسرات، لا تستعمليه قبل ما تسألي دكتورك.</p>' : ''}</div></section>
  <section class="sec"><div class="hd"><h2>بيلبق معه</h2><a class="u" href="#shop">كل المنتجات</a></div><div class="bento">${like.map(icard).join('')}</div></section>`; };
/* عرض ثلاثي الأبعاد: بيتحمّل بس لما تكبسي الزر */
let live3 = null, turn3 = 0; const off3 = () => { turn3++; live3?.dispose(); live3 = null; };
function runItem(t) {
  const b = $('#go3'), box = $('#one'), bar3 = $('#v3b'); if (!b) return; stop.push(off3);
  b.onclick = async () => { b.disabled = true; b.textContent = 'لحظة'; off3(); const me = turn3; try { const m = await import('./v3d.js?v=5'), d = m.MODELS[t.k], v = await m.mount($('#v3'), t.k, { calm: CALM }); if (me !== turn3) return v.dispose(); live3 = v; box.classList.add('is3'); b.hidden = true;
      const L = [...(d.l && d.k === 'jar' && t.k !== 'coffee-scrub' ? [['قدام', d.az || 0, .1], ['ورا', Math.PI, .1]] : []), ...(d.k === 'jar' || d.k === 'tin' ? [['الغطا', 0, 1.3]] : [])];
      bar3.innerHTML = `<button type="button" data-t="1" aria-label="لفّي لليمين">${ic('go')}</button>${L.map((x, i) => `<button type="button" data-l="${i}">${x[0]}</button>`).join('')}<button type="button" data-z="1.35" aria-label="قرّبي">+</button><button type="button" data-z=".74" aria-label="بعّدي">−</button><button type="button" data-t="-1" aria-label="لفّي للشمال">${ic('back')}</button><button type="button" data-x aria-label="رجوع للصورة">${ic('x')}</button>`; bar3.hidden = false;
    } catch { b.disabled = false; b.textContent = 'ما اشتغل 3D على هالجهاز'; } };
  bar3.onclick = e => { const q = e.target.closest('button')?.dataset; if (!q || !live3) return; if ('x' in q) { off3(); box.classList.remove('is3'); bar3.hidden = true; b.hidden = false; b.disabled = false; b.textContent = 'لفّيها 3D'; b.focus(); } else if (q.l) { const x = [...(MOD3(t))][+q.l]; live3.turn(x[1], x[2], 1); } else q.z ? live3.by(0, +q.z) : live3.by(-q.t * Math.PI / 4); };
}
const MOD3 = t => { const jar = ['aker-scrub', 'nila-scrub', 'soap', 'aloe', 'coconut', 'shea'].includes(t.k); return [...(jar ? [[0, 0, .1], [0, Math.PI, .1]] : []), [0, 0, 1.3]]; };
const pick = (g, v, t, d, c) => `<label class="pick"><input type="radio" name="${g}" id="${g}-${v}" value="${v}" ${c ? 'checked' : ''}><b>${t}</b><span>${d}</span></label>`;
const steps = n => `<ol class="steps" aria-label="خطوات الطلب">${['السلة', 'معلوماتك', 'التأكيد'].map((t, i) => `<li class="${i === n ? 'on' : ''}" ${i === n ? 'aria-current="step"' : ''}><b>${i < n ? ic('ok') : i + 1}</b>${t}</li>`).join('')}</ol>`;
V.order = () => !pieces() ? `<section class="page sec">${crumb([['', 'الطلب']])}<h1>سلتك فاضية</h1><p style="margin:10px 0 20px">اختاري بكج أول، وبنكمّل من هون.</p><a class="btn" href="#shop">شوفي البكجات</a></section>` : `<section class="page sec">${steps(1)}<h1>معلومات الطلب</h1><form class="ord" id="of" novalidate><div>
  <fieldset><legend>كيف بتحبي تطلبي؟</legend><div class="two">${pick('via', 'form', 'بالفورم', 'بنتواصل معك ونأكد', 1)}${pick('via', 'wa', 'بالواتساب', 'رسالة جاهزة فيها طلبك')}</div></fieldset>
  <fieldset><legend>لوين نبعته؟</legend><div class="two"><div class="f"><label for="nm">الاسم</label><input id="nm" autocomplete="name"><span class="er"></span></div><div class="f"><label for="ph">رقم الموبايل</label><input id="ph" type="tel" inputmode="tel" autocomplete="tel" dir="ltr" style="text-align:right" placeholder="079 000 0000"><span class="er"></span></div>
  <div class="f"><label for="ct">المحافظة</label><select id="ct"><option value="">اختاري المحافظة</option>${CITIES.map(c => `<option>${c}</option>`).join('')}</select><span class="er"></span></div><div class="f"><label for="ad">المنطقة والشارع</label><input id="ad" autocomplete="street-address"><span class="er"></span></div><div class="f all"><label for="nt">ملاحظات (اختياري)</label><textarea id="nt"></textarea></div></div></fieldset>
  <fieldset><legend>كيف بتدفعي؟</legend><div class="two">${pick('pay', 'cash', 'كاش', 'للمندوب لما تستلمي', 1)}${pick('pay', 'cliq', 'كليك', 'بنبعتلك اسم التحويل مع التأكيد')}</div></fieldset></div>
  <aside class="bill"><h2>طلبك</h2><div class="tot" id="tot"></div><div id="gobox"></div></aside></form></section>`;

/* ---------- مساعدات الحركة ---------- */
const reveal = () => { const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting || e.boundingClientRect.top < 0) { e.target.t.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' }); $$('.rv').forEach(e => { const s = document.createElement('i'); s.className = 'sen'; e.before(s); s.t = e; io.observe(s); }); stop.push(() => io.disconnect()); };
const folds = (sel, cb) => { const all = $$(sel), set = (b, o) => { all.forEach(x => { const s = x === b && o; x.setAttribute('aria-expanded', s); x.nextElementSibling.classList.toggle('on', s); }); cb?.(o ? b : null); }; all.forEach(b => b.onclick = () => set(b, b.getAttribute('aria-expanded') !== 'true')); return i => set(all[i], true); };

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
  const done = () => { if (fin) return; fin = true; cancelAnimationFrame(demo); pad.classList.add('done'); $('#rubm').style.transform = 'none'; $('#rubt').innerHTML = 'هاد ترتيب بكج العكر الفاسي: السكراب بيقشّر، وبعده كريم الورد بيرطّب.'; $('#rubb').textContent = 'رجّعي السكراب'; say('انكشف كريم الورد'); };
  const reset = () => { fin = false; pad.classList.remove('done'); g.globalCompositeOperation = 'source-over'; cover(); $('#rubm').style.transform = 'scaleX(0)'; $('#rubt').textContent = 'مرّري على الحبيبات زي ما بتعملي بالحمّام، وشوفي شو بيطلع تحتها.'; $('#rubb').textContent = 'اكشفيها عني'; };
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
  rub(); const rit = $('#ritual'), st = $$('.stack div'), li = $$('.rit li'), hero = $('#hero'), wh = $('#where'), par = $('#para'), secs = WHERE.map(([h]) => $('#' + h)), sl = $$('.sl'), bs = $$('.picks button');
  let cur = -1, z = 1, auto = 0; const now = $('#now'), info = p => { now.innerHTML = `<h2><span>${p.name}</span><span>${jd(p.price)}</span></h2><p>${p.items.map(t => t.n).join('، ')}</p><div class="cta"><button class="btn on" type="button" data-add="${p.id}">ضيفيه للسلة</button><a class="btn gh" href="#p-${p.id}">شو جواه؟</a></div>`; };
  const show = (i, x, y) => { if (i === cur) return; const p = PACKS[i], el = sl[i], first = cur < 0; cur = i; $('img', el).loading = 'eager'; hero.style.cssText = head.style.cssText = vars(p); bs.forEach((b, j) => b.setAttribute('aria-pressed', j === i)); el.style.zIndex = ++z; if (first || CALM) return info(p);
    const r = hero.getBoundingClientRect(), b = bs[i].getBoundingClientRect(); x ??= b.left - r.left + b.width / 2; y ??= b.top - r.top + 16; el.animate([{ clipPath: `circle(0 at ${x}px ${y}px)` }, { clipPath: `circle(${Math.hypot(r.width, r.height)}px at ${x}px ${y}px)` }], { duration: 1000, easing: 'cubic-bezier(.6,0,.15,1)' }); $('img', el).animate([{ transform: 'scale(1.08)' }, { transform: 'none' }], { duration: 1600, easing: 'cubic-bezier(.2,.8,.2,1)' });
    now.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 180, fill: 'forwards' }).onfinish = () => { info(p); now.animate([{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], { duration: 450, fill: 'forwards' }); }; };
  show(0); const quit = () => { clearInterval(auto); auto = 0; }; if (!CALM) auto = setInterval(() => { if (scrollY < innerHeight * .6 && !document.hidden) show((cur + 1) % PACKS.length); }, 6500); stop.push(quit);
  bs.forEach((b, i) => b.onclick = () => show(i)); on(hero, 'pointerdown', quit); on(hero, 'focusin', quit); on(now, 'pointerenter', quit);
  { let sx = null, sy; on(hero, 'pointerdown', e => { sx = e.clientX; sy = e.clientY; }); on(window, 'pointerup', e => { if (sx === null) return; const dx = e.clientX - sx, dy = e.clientY - sy; sx = null; if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.4) show((cur + (dx > 0 ? 1 : -1) + PACKS.length) % PACKS.length); }); }
  const pans = $$('.pan'), open = el => pans.forEach(p => p.classList.toggle('on', p === el)); pans.forEach(p => { p.addEventListener('pointerenter', e => e.pointerType === 'mouse' && open(p)); p.addEventListener('focusin', () => open(p)); p.addEventListener('click', e => { if (!e.target.closest('a,button')) p.classList.contains('on') || phone() ? (click = true, location.hash = 'p-' + p.dataset.id) : open(p); }); });
  const go = () => {
    let k = 0; secs.forEach((s, i) => { if (s.getBoundingClientRect().top < innerHeight * .45) k = i; }); $$('a', wh).forEach((a, i) => { a.classList.toggle('on', i === k); i === k ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); }); wh.classList.toggle('on', scrollY > innerHeight * .5 && $('#foot').getBoundingClientRect().top > innerHeight * .8);
    const nk = WHERE[k][0]; $$('#nav>a').forEach(a => a.hash === '#' + nk ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
    const r = rit.getBoundingClientRect(); { const q = par.parentNode.getBoundingClientRect(); if (!CALM && q.bottom > 0 && q.top < innerHeight) par.style.transform = `translateY(${-13 * Math.min(1, Math.max(0, (innerHeight - q.top) / (innerHeight + q.height)))}%)`; } if (r.bottom < 0 || r.top > innerHeight || CALM && !st[0]) return; const p = Math.max(0, -r.top / (r.height - innerHeight)) * 5, c = Math.min(4, Math.floor(p)); li.forEach((l, i) => l.classList.toggle('on', i === c));
    st.forEach((d, i) => { if (!i) return; const x = Math.min(1, Math.max(0, (p - i + .4) / .5)), e = x * x * (3 - 2 * x); d.style.clipPath = `inset(${(100 - e * 100).toFixed(2)}% 0 0 0)`; d.firstChild.style.transform = `scale(${(1.2 - e * .2).toFixed(3)})`; });
  };
  on(window, 'scroll', go, { passive: true }); go();
  $$('[data-step]').forEach(b => b.onclick = () => scrollTo({ top: rit.offsetTop + (rit.offsetHeight - innerHeight) * (+b.dataset.step + .3) / 5, behavior: SMOOTH }));
  folds('[data-k]', b => { if (!b) return; const c = $('#kim'), i = +b.dataset.k; c.insertAdjacentHTML('beforeend', img(KIMG[i], KNOW[i].n, '')); while (c.children.length > 2) c.firstChild.remove(); })(0);
}
function runProduct(p) {
  let q = 1; const buy = $('#buy'), shot = $('.shot'), lens = $('#lens'), ship = store.get('rouh-draft', {}).ct;
  const open = folds('.pcs [data-pc]', b => { const i = b ? +b.dataset.pc : -1, t = p.items[i], z = phone() ? 1.7 : 1.9; $('#nov').hidden = !(t && !t.x); if (t && !t.x) $('#nov').textContent = `${t.n}: موجود بالبكج، بس مش باين بهالصورة.`;
    if (t && t.x) { const x = p.box[0] + p.box[2] * t.x / 100, y = p.box[1] + p.box[3] * t.y / 100; shot.style.transform = `translate(${(50 - x) * z}%,${(50 - y) * z}%) scale(${z})`; } else shot.style.transform = 'none'; lens.classList.toggle('z', !!(t && t.x)); });
  $$('.hot').forEach(h => h.onclick = () => open(+h.dataset.pc)); $('.unz').onclick = () => { const b = $('.pcs [aria-expanded=true]'); if (b) b.click(); };
  $$('[data-jump]').forEach(a => a.onclick = e => { e.preventDefault(); $('#inside').scrollIntoView({ behavior: SMOOTH }); setTimeout(() => open(+a.dataset.jump), CALM ? 0 : 500); });
  const wa = () => { $('#direct').href = `https://wa.me/${SHOP.wa}?text=` + encodeURIComponent(`مرحبا روح كير، بدي أطلب:\n• ${p.name} × ${q} = ${jd(p.price * q)}`); }; wa();
  buy.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.q) { q = Math.min(20, Math.max(1, q + +b.dataset.q)); $('.qty b', buy).textContent = q; $('[data-q="-1"]', buy).disabled = q < 2; wa(); } else add(p.id, q, b); };
  const sel = $('#shipto'), fee = () => { const am = sel.value === 'عمّان'; $('#fee').textContent = am ? jd(SHOP.amman) : 'بنأكدها معك'; $('#feen').textContent = am ? `يعني البكج واصل لبابك بـ${jd(p.price + SHOP.amman)}.` : 'بنحكيلك الأجرة قبل ما نبعت الطلب.'; }; if (ship) sel.value = ship; fee(); sel.onchange = () => { fee(); store.set('rouh-draft', { ...store.get('rouh-draft', {}), ct: sel.value }); };
  const st = $('#stick'), io = new IntersectionObserver(([e]) => { const o = !e.isIntersecting && (e.boundingClientRect.top < 0 || phone()); st.classList.toggle('on', o); root.classList.toggle('hasstick', o); }, { rootMargin: '0px 0px -84px 0px', threshold: .6 }); io.observe(buy); stop.push(() => { io.disconnect(); root.classList.remove('hasstick'); });
  const gal = $('#gal'), ds = $$('.dots i'); on(gal, 'scroll', () => { const n = Math.round(-gal.scrollLeft / gal.clientWidth); ds.forEach((d, i) => d.classList.toggle('on', i === n)); }, { passive: true });
}
const norm = s => s.toLowerCase().replace(/[\u064B-\u0652]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/(^|\s)ال/g, '$1').trim();
function runShop() {
  const all = [...PACKS.map(p => ({ c: 'packs', h: card(p), s: norm([p.name, p.line, ...p.items.map(i => i.n)].join(' ')) })), ...ITEMS.map(t => ({ c: t.cat, h: icard(t), s: norm([t.n, t.d].join(' ')) }))], g = $('#grid');
  const draw = an => { const w = norm(find).split(/\s+/).filter(Boolean), l = all.filter(x => (cat === 'all' || x.c === cat) && w.every(k => x.s.includes(k)));
    g.innerHTML = l.map(x => x.h).join('') || `<p>ما لقينا «${esc(find)}». جرّبي كلمة ثانية.</p>`; $('#res').textContent = find ? `نتايج البحث عن «${find}»` : ''; $('#res').hidden = !find; $$('.fil button').forEach(b => b.setAttribute('aria-pressed', b.dataset.f === cat)); if (an && !CALM) g.animate([{ opacity: 0 }, { opacity: 1 }], 400); };
  $('.fil').onclick = e => { const b = e.target.closest('button'); if (!b) return; cat = b.dataset.f; try { history.replaceState(null, '', cat === 'all' ? '#shop' : '#shop-' + cat); } catch {} draw(1); };
  $('#q').oninput = e => { find = e.target.value.trim(); draw(); say(g.querySelectorAll('.card').length + ' نتيجة'); }; draw();
}

/* ---------- وضع الجلسة ---------- */
let livePack = 'aker';
V.session = () => { const p = by(livePack); return `<section class="live"><div class="bg">${img('tex-' + p.id + '.jpg', '', '')}</div><div class="start"><h1>وضع الجلسة</h1><p>خدي الموبايل معك على الحمّام. بنعدّلك الوقت، وبنحكيلك شو تعملي وشو تمسكي بإيدك بكل خطوة، وبنرنّلك لما تخلص.</p><p>أي بكج معك؟</p><div class="opts" id="lp">${PACKS.map(o => `<button type="button" data-l="${o.id}" class="${o === p ? 'on' : ''}" aria-pressed="${o === p}">${o.short}</button>`).join('')}</div><button class="btn white" type="button" id="lgo">${ic('play')} ابدي، حوالي ${stepsOf(p).reduce((a, s) => a + s.m, 0)} دقيقة</button><p style="font-size:14px">إذا دختي أو انزعجتي من البخار، وقّفي واطلعي ارتاحي.</p></div></section>`; };
function runSession() {
  root.classList.add('onlive'); stop.push(() => root.classList.remove('onlive'));
  $('#lp').onclick = e => { const b = e.target.closest('button'); if (b) { livePack = b.dataset.l; stop.forEach(f => f()); stop = []; main.innerHTML = V.session(); runSession(); $(`[data-l=${livePack}]`).focus(); } };
  $('#lgo').onclick = () => { let ac; try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch {} session(by(livePack), ac); };
}
const HOLD = { 1: ['soap'], 2: ['glove'], 3: ['aker-scrub', 'nila-scrub', 'coffee-scrub', 'nila-mask'], 4: ['rose', 'shea', 'cocoa', 'rosewater', 'musk', 'foot'] };
function session(p, ac) {
  const S = stepsOf(p), box = $('.live'); let n = 0, left = S[0].m * 60, total = left, run = true, end = Date.now() + left * 1000, iv, lock;
  const ping = () => { if (!ac) return; [523, 659, 784].forEach((f, i) => { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + i * .22; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.16, t + .02); g.gain.exponentialRampToValueAtTime(.001, t + 1.4); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + 1.5); }); };
  try { navigator.wakeLock?.request('screen').then(l => { lock = l; }, () => {}); } catch {}
  box.innerHTML = `<div class="bg"></div><div class="c"><div class="say" aria-live="polite"></div><div class="ring"><svg viewBox="0 0 34 34" aria-hidden="true"><circle cx="17" cy="17" r="15.915"/><circle class="a" cx="17" cy="17" r="15.915"/></svg><div><b role="timer"></b><small></small></div></div><ol class="plan">${S.map((s, i) => `<li><button type="button" data-n="${i}">${s.t}</button><span>${s.m} د</span></li>`).join('')}</ol></div><div class="ctl"><button type="button" data-c="prev" aria-label="الخطوة السابقة">${ic('back')}</button><button type="button" class="pp" data-c="pp"></button><button type="button" data-c="more">+ دقيقة</button><button type="button" data-c="next" aria-label="الخطوة الجاية">${ic('go')}</button></div>`;
  const pp = () => { $('.pp', box).innerHTML = run ? ic('pause') + 'وقّفي' : ic('play') + 'كمّلي'; };
  const tick = () => { if (run) left = Math.max(0, Math.round((end - Date.now()) / 1000)); $('.ring b', box).textContent = Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0'); $('.ring .a', box).style.strokeDashoffset = 100 - left / total * 100; if (run && left <= 0) { ping(); n < S.length - 1 ? to(n + 1) : finish(); } };
  const to = i => { n = i; const s = S[i]; left = total = s.m * 60; end = Date.now() + left * 1000; const hold = p.items.filter(t => (HOLD[s.i] || []).includes(t.k)).map(t => t.n); $('.say', box).innerHTML = `<h1>${s.t}</h1><p>${s.d}</p>${hold.length ? `<p class="hand">بإيدك هلأ: ${hold.join('، ')}</p>` : ''}`; $('.ring small', box).textContent = `خطوة ${i + 1} من ${S.length}`; $$('.plan li', box).forEach((l, j) => l.classList.toggle('on', j === i)); const bg = $('.bg', box); bg.insertAdjacentHTML('beforeend', img(s.i === 0 ? 'rub-b.jpg' : s.i % 2 ? `tex-${p.id}.jpg` : `scene-${p.id}.jpg`, '', '')); while (bg.children.length > 2) bg.firstChild.remove(); $('[data-c=prev]', box).style.visibility = i ? '' : 'hidden'; pp(); tick(); };
  const finish = () => { clearInterval(iv); lock?.release?.(); box.innerHTML = `<div class="bg">${img(`scene-${p.id}.jpg`, '', '')}</div><div class="start"><h1>نعيمًا</h1><p>خلصت جلستك. اشربي مي، ودلّلي حالك شوي. مرة بالأسبوع بتكفي لمعظم الناس.</p><div class="cta"><a class="btn white" href="#home">الرئيسية</a><a class="u" href="#p-${p.id}">اطلبي البكج مرة ثانية</a></div></div>`; say('خلصت الجلسة، نعيمًا'); };
  $('.ctl', box).onclick = e => { const c = e.target.closest('button')?.dataset.c; if (!c) return; if (c === 'pp') { run = !run; if (run) end = Date.now() + left * 1000; pp(); tick(); } if (c === 'more') { left += 60; total = Math.max(total, left); end += 60000; if (!run) end = Date.now() + left * 1000; tick(); } if (c === 'prev') to(Math.max(0, n - 1)); if (c === 'next') n < S.length - 1 ? to(n + 1) : finish(); };
  $('.plan', box).onclick = e => { const b = e.target.closest('button'); if (b) to(+b.dataset.n); };
  to(0); iv = setInterval(tick, 500); stop.push(() => { clearInterval(iv); lock?.release?.(); ac?.close?.(); });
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
    $('#tot').innerHTML = lines().map(l => `<div class="bl">${img(`pack-${l.p.id}.webp`, '', '')}<span>${l.p.name}${l.q > 1 ? ' × ' + l.q : ''}</span><span>${jd(l.p.price * l.q)}</span></div>`).join('') + `<button class="rm" type="button" data-bag style="justify-self:start">عدّلي السلة</button><hr><div><span>التوصيل</span><span>${fee() ? jd(fee()) : val('ct') ? 'بنأكدها معك' : 'اختاري المحافظة'}</span></div><div class="tl"><span>${fee() ? 'المجموع' : 'المجموع قبل التوصيل'}</span><span>${jd(sub() + (fee() || 0))}</span></div>`;
    const wa = rad('via') === 'wa', k = wa ? 'wa' : 'form', go = $('#gobox'); if (go.dataset.k !== k) { go.dataset.k = k; go.innerHTML = wa ? `<a class="btn" id="send">ابعتي الطلب عالواتساب</a><p>بتنفتح رسالة فيها كل التفاصيل، وإنتِ بتكبسي إرسال.</p>` : `<button class="btn" type="submit">أكّدي الطلب</button><p>ما بتدفعي إشي هلأ. بنتواصل معك أول.</p>`; if (wa) $('#send').addEventListener('click', e => { if (!valid()) e.preventDefault(); }); } if (wa) $('#send').href = `https://wa.me/${SHOP.wa}?text=` + encodeURIComponent(text()); };
  f.addEventListener('input', e => { if (e.target.getAttribute?.('aria-invalid') === 'true') check(e.target.id); upd(); }); f.addEventListener('change', e => { if (rules[e.target.id]) check(e.target.id); upd(); });
  $('#ph').addEventListener('blur', e => { const n = num(e.target.value); if (/^07[789]\d{7}$/.test(n)) e.target.value = n.replace(/(\d{3})(\d{3})(\d{4})/, '$1 $2 $3'); });
  f.addEventListener('submit', e => { e.preventDefault(); if (rad('via') === 'wa') return $('#send').click(); if (!valid()) return; const name = val('nm'), ph = val('ph'), pay = rad('pay'), l = lines(), t = sub() + (fee() || 0), hf = fee();
    main.innerHTML = `<section class="done"><div class="tx">${steps(2)}<h1>تسلمي ${esc(name)}، وصلنا طلبك</h1><p>${l.map(x => x.p.name + (x.q > 1 ? ' × ' + x.q : '')).join('، ')}. ${jd(t)}${hf ? ' مع التوصيل' : ' قبل التوصيل'}.</p><ol class="line3"><li><span>هلأ<br><span class="mut">طلبك مسجّل عنا</span></span></li><li><span>بنحكي معك<br><span class="mut">على <span class="ltr">${esc(ph)}</span>، نأكد العنوان والموعد</span></span></li><li><span>بيوصلك لباب البيت<br><span class="mut">${pay === 'cliq' ? 'الدفع كليك، وبنبعتلك اسم التحويل مع التأكيد' : 'الدفع كاش للمندوب'}</span></span></li></ol><p class="proto">نموذج تصميم: الطلب ما انبعت لحدا لسا. بيشتغل لما نربطه بالداشبورد.</p><a class="u" href="#session">جرّبي وضع الجلسة لحد ما يوصلك</a></div><div class="im">${img(`scene-${l[0].p.id}.jpg`)}</div></section>`;
    livePack = l[0].p.id; view = 'done'; cart = {}; drawCart(); store.set('rouh-draft', { ct: sv.ct }); scrollTo(0, 0); say('تم تأكيد الطلب'); });
  upd();
}

/* ---------- التنقّل: كل رجعة بترجعك لنفس المكان ---------- */
const IN = ['hero', 'packs', 'items', 'help', 'rub', 'ritual', 'know', 'how', 'faq'], VIEWS = ['shop', 'order', 'session'], pos = {}; let click = false, cur = '';
const target = h => h.startsWith('p-') && by(h.slice(2)) || h.startsWith('i-') && item(h.slice(2)) ? h : h.startsWith('shop-') ? 'shop' : VIEWS.includes(h) ? h : 'home';
const jump = (h, b) => { const e = $('#' + h); if (e) e.scrollIntoView({ behavior: b }); };
function render(h, y) {
  stop.forEach(f => f()); stop = []; const t = target(h), p = t.startsWith('p-') && by(t.slice(2)), it = t.startsWith('i-') && item(t.slice(2)); view = t; if (t === 'shop') { const c = h.slice(5); cat = CATS.some(x => x[0] === c) ? c : 'all'; } main.innerHTML = p ? V.product(p) : it ? V.item(it) : V[t]();
  p ? runProduct(p) : it ? runItem(it) : t === 'shop' ? runShop() : t === 'order' ? runOrder() : t === 'session' ? runSession() : runHome(); reveal();
  scrollTo({ top: y || 0, behavior: 'instant' }); if (!y && t === 'home' && IN.includes(h)) jump(h, 'instant'); bar();
  $$('#nav>a,.tabs a').forEach(a => { const x = a.hash.slice(1); x === t ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); }); if (p && p.id !== 'aker') $('#nshop').setAttribute('aria-current', 'true'); if (it) $('#nshop').setAttribute('aria-current', 'true'); if (p || it) $('.tabs a[href="#shop"]').setAttribute('aria-current', 'true');
  document.title = (p || it ? (p ? p.name : it.n) + ' | ' : { shop: 'المتجر | ', order: 'الطلب | ', session: 'وضع الجلسة | ' }[t] || 'متجر ') + 'روح كير';
}
function route() {
  const h = location.hash.slice(1) || 'home', t = target(h), byClick = click; click = false; openCart(false); openQuiz(false); menu(false);
  if (h === 'main') return; if (t === view && t === 'home') { cur = h; return IN.includes(h) ? jump(h, SMOOTH) : scrollTo({ top: 0, behavior: SMOOTH }); } if (t === view) { if (t === 'shop') render(h); return; }
  const y = byClick || !view ? 0 : pos[t]; cur = h; if (!view || CALM) return render(h, y); main.classList.add('out'); setTimeout(() => { render(h, y); main.classList.remove('out'); if (byClick) main.focus({ preventScroll: true }); }, 230);
}
const menu = o => { head.classList.toggle('open', o); $('#menu').setAttribute('aria-expanded', o); };
const bar = () => { head.classList.toggle('solid', scrollY > (view === 'home' ? innerHeight * .8 : 40)); const w = view.startsWith('p-') && by(view.slice(2)); head.classList.toggle('light', view !== 'home' && !w && view !== 'session'); if (w) head.style.cssText = vars(w); else if (view === 'session') head.style.cssText = '--on:#fff'; else if (view !== 'home') head.style.cssText = ''; };
addEventListener('scroll', () => { bar(); if (view && !main.classList.contains('out')) pos[view] = scrollY; }, { passive: true }); addEventListener('hashchange', route);
try { history.scrollRestoration = 'manual'; } catch {}
document.addEventListener('click', e => {
  const t = e.target, a = t.closest('[data-add]'), q = t.closest('#draw [data-q]'), r = t.closest('[data-rm]'), lv = t.closest('[data-live]');
  if (a) add(a.dataset.add, 1, a, 'quiet' in a.dataset);
  if (q) { const id = q.dataset.id, d = q.dataset.q; cart[id] = Math.min(20, Math.max(1, cart[id] + +d)); drawCart(); $(`#draw [data-id="${id}"][data-q="${d}"]`)?.focus(); }
  if (r) { const id = r.dataset.rm, n = cart[id]; delete cart[id]; drawCart(); $('#draw').focus(); toast(`شلنا ${by(id).name}`, () => { cart[id] = n; drawCart(); if (view === 'order') render('order'); }); }
  if ((q || r || a) && view === 'order') { if (!pieces()) render('order'); else $('#of')?.dispatchEvent(new Event('change')); }
  if (lv) { livePack = lv.dataset.live; click = true; location.hash = 'session'; }
  if (t.closest('[data-quiz]')) openQuiz(true); else if (t.closest('[data-close]') || t.id === 'veil') { openCart(false); openQuiz(false); }
  if (t.closest('#bag,[data-bag]')) { menu(false); openCart(true); } if (t.closest('#menu')) menu(!head.classList.contains('open'));
  const l = t.closest('a[href^="#"]'); if (l && !e.defaultPrevented) { click = true; if (l.hash === location.hash) route(); }
});
addEventListener('keydown', e => { if (e.key === 'Escape') { openCart(false); openQuiz(false); menu(false); }
  const box = root.classList.contains('quiz') ? '#quiz' : root.classList.contains('cart') ? '#draw' : ''; if (e.key === 'Tab' && box) { const f = $$('a[href],button:not(:disabled)', $(box)), i = f.indexOf(document.activeElement); if (e.shiftKey ? i <= 0 : i === f.length - 1) { e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0].focus(); } } });
$$('#nav>a').forEach((a, i) => a.style.setProperty('--i', i));
$('#mega').innerHTML = PACKS.map(p => `<a href="#p-${p.id}">${nph(p)}<span>${p.name}</span><small>${jd(p.price)}</small></a>`).join('');
{ const ns = $('#nshop'), mg = $('#mega'); let t; const m = o => { clearTimeout(t); t = setTimeout(() => head.classList.toggle('m', o), o ? 90 : 200); }; [ns, mg].forEach(e => { e.onpointerenter = v => v.pointerType === 'mouse' && innerWidth > 800 && m(true); e.onpointerleave = () => m(false); }); mg.onclick = () => m(false); }
drawCart(); route();
}
