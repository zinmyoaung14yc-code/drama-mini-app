(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const tg = window.Telegram?.WebApp;
  if (tg) { tg.ready(); tg.expand(); tg.setHeaderColor?.('#000000'); tg.setBackgroundColor?.('#000000'); }
  const userId = tg?.initDataUnsafe?.user?.id || CONFIG.demoUserId;

  const saved = JSON.parse(localStorage.getItem('dbm') || '{}');
  const state = { vip: !!saved.vip, owned: saved.owned || [], list: saved.list || [], cat: 'Popular', q: '', tab: 'home', pay: 'KBZPay', drama: null, ep: 1, lockedTarget: null };
  const save = () => localStorage.setItem('dbm', JSON.stringify({ vip: state.vip, owned: state.owned, list: state.list }));
  const fmt = n => n.toLocaleString() + ' ' + CONFIG.prices.currency;
  const canWatch = (d, ep) => ep <= CONFIG.freeEpisodes || state.vip || state.owned.includes(d.id);
  const toast = m => { const t = $('#toast'); t.textContent = m; t.classList.remove('hidden'); setTimeout(() => t.classList.add('hidden'), 2200); };

  // ---------- Home ----------
  function renderCats() {
    $('#cats').innerHTML = CONFIG.categories.map(c => `<button class="cat ${c === state.cat ? 'active' : ''}" data-cat="${c}">${c}</button>`).join('');
    $('#topbar').style.display = state.tab === 'home' ? '' : 'none';
  }
  function cardHTML(d) {
    return `<div class="card" data-id="${d.id}"><img loading="lazy" src="${d.cover}" alt="">
      <span class="tag ${d.tag}">${d.tag}</span><span class="eps">${d.eps} EP</span>
      <div class="meta">${d.title}</div></div>`;
  }
  function renderMain() {
    let list = CONFIG.dramas, head = '';
    if (state.tab === 'home') {
      list = list.filter(d => d.cat.includes(state.cat) && d.title.toLowerCase().includes(state.q));
      head = `<div class="flex items-center gap-2 text-xs text-white/60 my-2">Demo:
        <button data-demo="free" class="px-2 py-1 rounded ${!state.vip ? 'bg-pink-600' : 'bg-white/10'}">Free User</button>
        <button data-demo="vip" class="px-2 py-1 rounded ${state.vip ? 'bg-yellow-500 text-black' : 'bg-white/10'}">Monthly VIP</button></div>`;
    } else if (state.tab === 'foryou') {
      list = [...list].sort((a, b) => ((a.id * 7 + new Date().getDate()) % 9) - ((b.id * 7 + new Date().getDate()) % 9));
      head = '<h2 class="font-bold my-3">🔥 သင့်အတွက် အကြံပြုချက်</h2>';
    } else if (state.tab === 'mylist') {
      list = list.filter(d => state.list.includes(d.id));
      head = '<h2 class="font-bold my-3">❤️ My List</h2>';
      if (!list.length) { $('#main').innerHTML = head + '<p class="text-white/50 text-sm">ဇာတ်ကားကို ကြည့်နေစဉ် ❤ နှိပ်ပြီး သိမ်းနိုင်ပါတယ်။</p>'; return; }
    } else {
      $('#main').innerHTML = `<div class="text-center mt-8"><div class="w-20 h-20 rounded-full bg-pink-600 grid place-items-center text-3xl mx-auto">👤</div>
        <p class="mt-3 font-bold">${tg?.initDataUnsafe?.user?.first_name || 'Guest'}</p><p class="text-xs text-white/50">ID: ${userId}</p>
        <p class="mt-3 text-sm">${state.vip ? '👑 Monthly VIP' : 'Free User'}</p>
        <p class="text-xs text-white/50 mt-1">ဝယ်ယူထားသော ဇာတ်ကား: ${state.owned.length} ကား</p>
        <button id="goVip" class="mt-4 px-6 py-2 rounded-full bg-yellow-500 text-black font-bold">VIP ဝယ်ယူရန်</button></div>`;
      return;
    }
    $('#main').innerHTML = head + `<div class="grid grid-cols-3 gap-2">${list.map(cardHTML).join('')}</div>` + (list.length ? '' : '<p class="text-white/50 text-sm mt-4">မတွေ့ပါ</p>');
  }
  function renderNav() {
    const items = [['home', '🏠', 'Home'], ['foryou', '✨', 'For You'], ['mylist', '❤️', 'My List'], ['profile', '👤', 'Profile']];
    $('#nav').innerHTML = items.map(([k, i, l]) => `<button class="nav-i ${state.tab === k ? 'active' : ''}" data-tab="${k}"><span>${i}</span>${l}</button>`).join('');
  }
  function renderVipBtn() { const b = $('#vipBtn'); b.textContent = state.vip ? '👑 VIP' : 'FREE'; b.classList.toggle('on', state.vip); }
  const refresh = () => { renderCats(); renderMain(); renderNav(); renderVipBtn(); };

  // ---------- Player ----------
  const video = $('#video');
  function openPlayer(d, ep) {
    state.drama = d; state.ep = ep;
    $('#player').classList.remove('hidden');
    $('#wm').textContent = 'ID: ' + userId;
    loadEp(ep);
  }
  function loadEp(ep) {
    const d = state.drama;
    if (!canWatch(d, ep)) { video.pause(); state.lockedTarget = ep; return showUnlock(ep); }
    state.ep = ep;
    $('#pTitle').textContent = d.title;
    $('#epBtn').textContent = `📺 အပိုင်း ${ep}/${d.eps}`;
    video.src = d.video?.[ep] || CONFIG.sampleVideo;
    video.play().catch(() => { $('#pauseIcon').classList.remove('hidden'); });
    $('#pauseIcon').classList.add('hidden');
  }
  function closePlayer() { video.pause(); video.removeAttribute('src'); video.load(); $('#player').classList.add('hidden'); }
  function step(n) {
    const t = state.ep + n;
    if (t < 1 || t > state.drama.eps) return toast(t < 1 ? 'ပထမဆုံးအပိုင်း ဖြစ်ပါတယ်' : 'နောက်ဆုံးအပိုင်း ဖြစ်ပါတယ်');
    loadEp(t);
  }
  function openDrawer() {
    const d = state.drama; $('#drawerTitle').textContent = d.title;
    $('#epGrid').innerHTML = Array.from({ length: d.eps }, (_, i) => i + 1).map(n =>
      `<button class="ep-b ${n === state.ep ? 'cur' : ''} ${canWatch(d, n) ? '' : 'lock'}" data-ep="${n}">${canWatch(d, n) ? n : '🔒' + n}</button>`).join('');
    $('#drawer').classList.add('show');
  }

  // ---------- Unlock ----------
  function showUnlock(ep) {
    $('#ulEp').textContent = ep;
    $('#buySingle').innerHTML = `<b>🎬 Single Drama</b><div class="text-xs text-white/60">"${state.drama.title}" ကို အပြီးအစီး</div><div class="font-bold mt-1">${fmt(CONFIG.prices.single)}</div>`;
    $('#buyVip').innerHTML = `<b>👑 All-Access VIP (1 လ)</b><div class="text-xs text-white/70">App ထဲက ဇာတ်ကားအားလုံး အကန့်အသတ်မရှိ</div><div class="font-bold mt-1">${fmt(CONFIG.prices.vip)}</div>`;
    $('#unlock').classList.add('show');
  }
  function purchase(type) {
    // ⚠️ Demo သာ — တကယ့်ငွေပေးချေမှုကို Backend မှ စစ်ဆေးပြီးမှ Unlock လုပ်ရမည်
    const label = type === 'vip' ? 'All-Access VIP' : 'Single Drama';
    const go = ok => {
      if (!ok) return;
      if (type === 'vip') state.vip = true; else if (!state.owned.includes(state.drama.id)) state.owned.push(state.drama.id);
      save(); $('#unlock').classList.remove('show'); renderVipBtn(); toast('✅ Unlock ပြီးပါပြီ'); loadEp(state.lockedTarget);
    };
    const msg = `${state.pay} ဖြင့် ${label} ကို ဝယ်ယူမလား? (Demo)`;
    tg?.showConfirm ? tg.showConfirm(msg, go) : go(confirm(msg));
  }

  // ---------- Events ----------
  document.addEventListener('contextmenu', e => e.preventDefault());
  document.addEventListener('dragstart', e => e.preventDefault());
  document.addEventListener('click', e => {
    const t = e.target.closest('button, .card, [data-close]'); if (!t) return;
    if (t.dataset.cat) { state.cat = t.dataset.cat; refresh(); }
    else if (t.dataset.tab) { state.tab = t.dataset.tab; refresh(); }
    else if (t.dataset.demo) { state.vip = t.dataset.demo === 'vip'; save(); refresh(); }
    else if (t.dataset.pay) { state.pay = t.dataset.pay; document.querySelectorAll('.pay-m').forEach(b => b.classList.toggle('active', b === t)); }
    else if (t.dataset.ep) { $('#drawer').classList.remove('show'); loadEp(+t.dataset.ep); }
    else if (t.dataset.close) $('#' + t.dataset.close).classList.remove('show');
    else if (t.classList.contains('card')) openPlayer(CONFIG.dramas.find(x => x.id == t.dataset.id), 1);
    else if (t.id === 'closePlayer') { $('#unlock').classList.remove('show'); closePlayer(); }
    else if (t.id === 'prevEp') step(-1);
    else if (t.id === 'nextEp') step(1);
    else if (t.id === 'epBtn') openDrawer();
    else if (t.id === 'buySingle') purchase('single');
    else if (t.id === 'buyVip') purchase('vip');
    else if (t.id === 'vipBtn' || t.id === 'goVip') { state.drama = state.drama || CONFIG.dramas[0]; state.lockedTarget = state.ep; showUnlock(CONFIG.freeEpisodes + 1); $('#buySingle').style.display = 'none'; }
  });
  $('#unlock').addEventListener('transitionend', () => {});
  new MutationObserver(() => { if (!$('#unlock').classList.contains('show')) $('#buySingle').style.display = ''; }).observe($('#unlock'), { attributes: true });
  $('#search').addEventListener('input', e => { state.q = e.target.value.toLowerCase(); renderMain(); });
  $('#tapLayer').addEventListener('click', () => {
    if (video.paused) { video.play(); $('#pauseIcon').classList.add('hidden'); } else { video.pause(); $('#pauseIcon').classList.remove('hidden'); }
  });
  video.addEventListener('timeupdate', () => { $('#seek').value = (video.currentTime / (video.duration || 1)) * 100; });
  $('#seek').addEventListener('input', e => { video.currentTime = (e.target.value / 100) * (video.duration || 0); });
  video.addEventListener('ended', () => { if (state.ep < state.drama.eps) step(1); });
  // ❤ My List: player ထဲ title ကို နှိပ်ရင် သိမ်း/ဖယ်
  $('#pTitle').addEventListener('click', () => {
    const id = state.drama.id, i = state.list.indexOf(id);
    i < 0 ? state.list.push(id) : state.list.splice(i, 1); save(); toast(i < 0 ? '❤ My List ထဲ ထည့်ပြီး' : 'My List မှ ဖယ်ပြီး');
  });
  refresh();
})();