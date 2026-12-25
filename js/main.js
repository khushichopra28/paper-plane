import { Game } from './game.js';
import { LEVELS } from './levels.js';
import { DESIGNS } from './flight.js';
import { PAPER_COLORS, PAPER_PATTERNS } from './paper.js';

const $ = (s, r = document) => r.querySelector(s);
const root = $('#ui');
const dots = (n, max = 3) =>
  `<span class="dots-mark">${Array.from({ length: max }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span>`;

let game;

root.innerHTML = `
<section class="scr" id="menu">
  <div class="wrap">
    <div class="hero">
      <h1>Paper Plane</h1>
      <p class="desc">Fold · Balance · Glide</p>
    </div>

    <div class="actions">
      <div class="bar-nav">
        <button class="btn play-btn" data-a="quickplay">Play</button>
        <div class="links">
          <button class="link" data-a="levels">Spaces</button>
          <button class="link" data-a="hangar">Workbench</button>
          <button class="link" data-a="howto">Controls</button>
          <button class="link" data-a="settings">Settings</button>
        </div>
      </div>
      <div class="foot">Sixteen Spaces · Local Save</div>
    </div>
  </div>
</section>

<section class="scr" id="levels">
  <div class="top">
    <button class="btn ghost sm" data-a="menu">← Back</button>
    <div class="top-center">
      <span class="kicker">Sixteen Environments</span>
      <h2>Spaces</h2>
    </div>
    <button class="btn ghost sm" data-a="hangar">Workbench</button>
  </div>
  <div class="grid" id="lvgrid"></div>
</section>

<section class="scr" id="hangar">
  <div class="top">
    <button class="btn ghost sm" data-a="menu">← Back</button>
    <div class="top-center">
      <span class="kicker">Airframe &amp; Stock</span>
      <h2>Workbench</h2>
    </div>
    <button class="btn ghost sm" data-a="refold">Replay Fold</button>
  </div>

  <div class="side">
    <div class="dlist" id="designs"></div>
    <div class="panel">
      <label class="rng"><span>Paper Stock</span></label>
      <div class="sw" id="colors" style="margin-top:8px"></div>

      <label class="rng" style="margin-top:14px"><span>Surface Print</span></label>
      <div class="chips" id="patterns" style="margin-top:8px"></div>

      <label class="rng" style="margin-top:14px"><span>Brass Nose Clip</span><span id="clipv">0%</span></label>
      <input type="range" id="clip" min="0" max="100" value="0">
      <p class="muted" style="font-size:10.5px;line-height:1.4;margin-top:2px">Extra nose weight lowers trim angle and steadies crosswind flight.</p>
    </div>
  </div>

  <div class="hint-orbit">Drag to inspect · Scroll to zoom</div>
  <div class="bot">
    <button class="btn pri" data-a="levels">Choose Space →</button>
  </div>
</section>

<section class="scr" id="ready">
  <button class="btn ghost sm back" data-a="levels">← Spaces</button>
  <div class="space-tag" id="readyHint"></div>
  <div class="launch">
    <div class="pw-meta">
      <span id="aimPitch">PITCH 5°</span>
      <span id="pwText">POWER 72%</span>
    </div>
    <div class="pw"><i id="pwbar" style="width:72%"></i></div>
    <button class="btn pri throw-btn" id="throwBtn">Tap or Hold to Throw</button>
    <span class="launch-help">Move to aim · Click / Space to throw · Hold to adjust power</span>
  </div>
</section>

<section class="scr" id="hud">
  <div class="stats">
    <div class="stat"><small>Distance</small><b id="hDist">0.0<span>m</span></b></div>
    <div class="stat"><small>Altitude</small><b id="hAlt">0.0<span>m</span></b></div>
    <div class="stat"><small>Airspeed</small><b id="hSpd">0<span>km/h</span></b></div>
    <div class="stat"><small>Time</small><b id="hTime">0.0<span>s</span></b></div>
  </div>
  <button class="btn ghost sm pbtn" data-a="pause">Pause</button>
  <div class="flag" id="fThermal">Warm Draft</div>
  <div class="flag warn" id="fStall">Nose Down</div>
  <div id="toasts"></div>
  <div class="prog" id="hProgWrap">
    <div class="prog-track"><i id="hProg"></i></div>
    <div class="prog-labels"><span id="pStart">0 m</span><span id="pGoal">24 m</span></div>
  </div>
</section>

<div class="modal" id="pause">
  <div class="panel">
    <span class="kicker">Flight Suspended</span>
    <h2>Paused</h2>
    <div class="row" style="margin-top:20px">
      <button class="btn pri" data-a="resume">Resume</button>
      <button class="btn" data-a="restart">Re-throw</button>
      <button class="btn" data-a="levels">Spaces</button>
    </div>
  </div>
</div>

<div class="modal" id="result">
  <div class="panel" id="resBox"></div>
</div>

<div class="modal" id="howto">
  <div class="panel">
    <span class="kicker">Guide</span>
    <h2>Controls</h2>
    <p class="muted" style="font-size:13px;line-height:1.58">Each plane is balanced to glide straight on its own. Gentle steering helps you catch rising drafts and touch down softly inside the mark.</p>
    <div class="keys">
      <kbd>Tap / Click</kbd><span>Throw cleanly at default balanced power.</span>
      <kbd>Hold Space</kbd><span>Sweep power smoothly between 50% and 100%. Release to throw.</span>
      <kbd>Aim</kbd><span>Move mouse or arrow keys before releasing.</span>
      <kbd>Glide</kbd><span>Arrow keys, WASD, or subtle mouse drift steer the bank.</span>
      <kbd>R / Space</kbd><span>Instant re-throw after touchdown.</span>
      <kbd>P / Esc</kbd><span>Pause flight.</span>
    </div>
    <p class="muted" style="font-size:12px;line-height:1.55">
      Fine rising dust marks <strong>warm drafts</strong> above radiators, Bunsen burners, sunlit pavement, and vents. A small brass pin marks your best distance in each space.
    </p>
    <button class="btn pri" data-a="closeModal">Done</button>
  </div>
</div>

<div class="modal" id="settings">
  <div class="panel">
    <span class="kicker">Preferences</span>
    <h2>Settings</h2>
    <div style="margin-top:12px">
      <div class="setrow"><span>Sound</span><button class="tgl" id="sSound"></button></div>
      <div class="setrow"><span>Volume</span><input type="range" id="sVol" min="0" max="100" style="width:140px;margin:0"></div>
      <div class="setrow"><span>Invert Pitch</span><button class="tgl" id="sInv"></button></div>
      <div class="setrow"><span>Rendering</span><div class="chips"><button class="chip" data-q="high">High</button><button class="chip" data-q="low">Light</button></div></div>
      <div class="setrow"><span>Records</span><button class="btn sm" id="sReset">Clear</button></div>
    </div>
    <button class="btn pri" data-a="closeModal">Done</button>
  </div>
</div>
`;

const scr = (id) => $('#' + id);
const show = (...ids) => {
  for (const s of document.querySelectorAll('.scr')) s.classList.toggle('on', ids.includes(s.id));
};
const modal = (id, on = true) => scr(id).classList.toggle('on', on);

const ui = {
  state(s) {
    ['pause', 'result'].forEach((m) => modal(m, false));
    if (s === 'menu') show('menu');
    else if (s === 'levels') { buildLevels(); show('levels'); }
    else if (s === 'hangar') show('hangar');
    else if (s === 'ready') {
      const d = game.level;
      const pct = Math.round((d.defPower ?? 0.72) * 100);
      $('#readyHint').innerHTML = `<b>${d.name}</b><small>${d.free ? 'Open Distance' : `Target ${d.goal} m · Master ${d.master} m`}</small>`;
      $('#pwbar').style.width = pct + '%';
      $('#pwText').textContent = `POWER ${pct}%`;
      show('ready');
    } else if (s === 'flight' || s === 'settle') {
      const d = game.level;
      $('#hProgWrap').style.display = d.free ? 'none' : '';
      if (!d.free) $('#pGoal').textContent = `${d.goal} m`;
      show('hud');
    } else if (s === 'paused') { show('hud'); modal('pause'); }
    else if (s === 'result') show('hud');
  },
  aim(p, _on, pitchDeg) {
    const pct = Math.round(p * 100);
    $('#pwbar').style.width = pct + '%';
    $('#pwText').textContent = `POWER ${pct}%`;
    $('#aimPitch').textContent = `PITCH ${Math.round(pitchDeg)}°`;
  },
  toast(text, kind = '') {
    const el = document.createElement('div');
    el.className = 'toast ' + kind;
    el.textContent = text;
    $('#toasts').appendChild(el);
    setTimeout(() => el.remove(), 1900);
  },
  hud(d) {
    $('#hDist').innerHTML = `${d.dist.toFixed(1)}<span>m</span>`;
    $('#hAlt').innerHTML = `${d.alt.toFixed(1)}<span>m</span>`;
    $('#hSpd').innerHTML = `${Math.round(d.speed)}<span>km/h</span>`;
    $('#hTime').innerHTML = `${d.time.toFixed(1)}<span>s</span>`;
    if (!d.free) {
      $('#hProg').style.width = Math.min(100, (d.dist / d.goal) * 100) + '%';
    }
    $('#fThermal').style.display = d.thermal ? 'block' : 'none';
    $('#fStall').style.display = d.stall ? 'block' : 'none';
  },
  result(r) {
    const why = r.inTarget
      ? 'Clean touchdown in target zone'
      : ({ land: r.soft ? 'Gentle touchdown' : 'Firm landing', crash: 'Contacted obstacle', snag: 'Caught in foliage', splash: 'Water landing' }[r.reason] || 'Touchdown');

    const crit = r.free ? '' : `
      <ul class="crit">
        <li class="${r.m[0] ? 'ok' : ''}"><i></i>Reach target distance (${r.def.goal} m)</li>
        <li class="${r.m[1] ? 'ok' : ''}"><i></i>Land in target zone or gentle flare past ${Math.round(r.def.goal * 0.55)} m</li>
        <li class="${r.m[2] ? 'ok' : ''}"><i></i>Master glide (${r.def.master} m)</li>
      </ul>`;

    $('#resBox').innerHTML = `
      <div class="res-head">
        <div>
          <span class="kicker">${r.def.name}</span>
          <p class="muted" style="font-size:12px;margin-top:4px">${why}</p>
        </div>
        ${r.free ? '' : dots(r.marks)}
      </div>
      <div class="res-dist">
        <div class="val">${r.dist.toFixed(1)}<span>m</span></div>
        ${r.newBest ? '<span class="res-badge">New Personal Best</span>' : ''}
      </div>
      <div class="kv">
        <div><b>${r.time.toFixed(1)} s</b><small>Air Time</small></div>
        <div><b>${r.drafts}</b><small>Drafts</small></div>
        <div><b>${r.best.toFixed(1)} m</b><small>Best</small></div>
      </div>
      ${crit}
      <div class="res-actions">
        <button class="btn sm" data-a="levels">Spaces</button>
        <div class="row">
          <button class="btn sm" data-a="hangar">Re-fold</button>
          ${r.hasNext ? '<button class="btn sm" data-a="next">Next →</button>' : ''}
          <button class="btn pri sm" data-a="retry">Throw Again</button>
        </div>
      </div>`;
    setTimeout(() => modal('result'), 220);
  },
};

function buildLevels() {
  $('#lvgrid').innerHTML = LEVELS.map((l, i) => {
    const sv = game.save.levels[l.id] || {};
    const ok = game.unlocked(i);
    return `
      <div class="lv ${ok ? '' : 'lock'}" data-lv="${l.id}">
        <div>
          <div class="lv-num">
            <span>SPACE ${l.num}</span>
            ${l.free ? '' : dots(sv.marks || 0)}
          </div>
          <div class="lv-title">${l.name}</div>
          <p class="lv-sub">${l.sub}</p>
        </div>
        <div class="lv-foot">
          <span>${l.free ? (sv.best ? `Best ${Number(sv.best).toFixed(1)} m` : 'Endless') : `${l.goal} m${sv.best ? ` · Best ${Number(sv.best).toFixed(1)} m` : ''}`}</span>
          <span class="lv-go">${ok ? '→' : 'Locked'}</span>
        </div>
      </div>`;
  }).join('');
}

function buildHangar() {
  const sv = game.save;
  $('#designs').innerHTML = DESIGNS.map((d) => `
    <div class="dcard ${sv.design === d.id ? 'sel' : ''}" data-d="${d.id}">
      <div class="dcard-head"><b>${d.name}</b><span>${sv.design === d.id ? 'Active' : ''}</span></div>
      <small>${d.tag}</small>
      ${['speed', 'glide', 'stability', 'agility'].map((k) =>
        `<div class="bar"><span>${k}</span><div><i style="width:${d.stats[k] * 20}%"></i></div></div>`
      ).join('')}
    </div>`).join('');

  $('#colors').innerHTML = PAPER_COLORS.map((c) =>
    `<button title="${c.name}" data-c="${c.id}" class="${sv.color === c.id ? 'sel' : ''}" style="background:${c.c}"></button>`
  ).join('');

  $('#patterns').innerHTML = PAPER_PATTERNS.map((p) =>
    `<button class="chip ${sv.pattern === p.id ? 'sel' : ''}" data-p="${p.id}">${p.name}</button>`
  ).join('');

  const pct = Math.round(sv.clip * 100);
  $('#clip').value = pct;
  $('#clipv').textContent = pct + '%';
}

function buildSettings() {
  const s = game.save.settings;
  $('#sSound').classList.toggle('on', !s.muted);
  $('#sInv').classList.toggle('on', s.invert);
  $('#sVol').value = s.vol * 100;
  document.querySelectorAll('[data-q]').forEach((b) => b.classList.toggle('sel', b.dataset.q === s.quality));
}

document.addEventListener('click', (e) => {
  const t = e.target.closest('button,[data-lv],.dcard');
  if (!t) return;
  game.sound.init();
  if (t.dataset.lv) {
    const i = LEVELS.findIndex((l) => l.id === t.dataset.lv);
    if (!game.unlocked(i)) return;
    game.sound.click();
    game.startLevel(t.dataset.lv);
    return;
  }
  if (t.dataset.d) { game.sound.click(); game.setDesign(t.dataset.d); buildHangar(); return; }
  if (t.dataset.c) { game.sound.click(); game.setColor(t.dataset.c); buildHangar(); return; }
  if (t.dataset.p) { game.sound.click(); game.setPattern(t.dataset.p); buildHangar(); return; }
  if (t.dataset.q) { game.sound.click(); game.setSetting('quality', t.dataset.q); buildSettings(); return; }
  const a = t.dataset.a;
  if (!a) return;
  game.sound.click();
  const A = {
    quickplay: () => game.startLevel('hall'),
    menu: () => game.go('menu'),
    levels: () => { modal('pause', false); modal('result', false); game.go('levels'); },
    hangar: () => { modal('result', false); game.go('hangar'); buildHangar(); },
    refold: () => game.playFold(2.8),
    howto: () => modal('howto'),
    settings: () => { buildSettings(); modal('settings'); },
    closeModal: () => { modal('howto', false); modal('settings', false); game.save.seen = true; game.persist(); },
    pause: () => game.pause(),
    resume: () => game.resume(),
    restart: () => game.retry(),
    retry: () => game.retry(),
    next: () => game.next(),
  };
  A[a]?.();
});

$('#clip').addEventListener('input', (e) => {
  const v = e.target.value / 100;
  game.setClip(v);
  $('#clipv').textContent = e.target.value + '%';
});
$('#sSound').onclick = () => { game.setSetting('muted', !game.save.settings.muted); buildSettings(); };
$('#sInv').onclick = () => { game.setSetting('invert', !game.save.settings.invert); buildSettings(); };
$('#sVol').oninput = (e) => game.setSetting('vol', e.target.value / 100);
$('#sReset').onclick = () => {
  if (confirm('Clear all flight records and distance pins?')) {
    game.save.levels = {};
    game.persist();
  }
};

const tb = $('#throwBtn');
tb.addEventListener('pointerdown', (e) => {
  e.preventDefault(); e.stopPropagation();
  tb.setPointerCapture?.(e.pointerId);
  game.chargeStart();
});
const tEnd = (e) => { e.stopPropagation(); game.chargeEnd(); };
tb.addEventListener('pointerup', tEnd);
tb.addEventListener('pointercancel', tEnd);

try {
  game = new Game($('#c'), ui);
} catch (err) {
  $('#boot').innerHTML = `<span>WebGL unavailable: ${err.message}</span>`;
  throw err;
}
window.__pp = game;
game.setState('menu');
setTimeout(() => {
  const b = $('#boot');
  b.classList.add('gone');
  setTimeout(() => { b.style.display = 'none'; }, 600);
}, 320);
