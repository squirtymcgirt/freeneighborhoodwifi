// City of Schmeattle Municipal Arcade & Civic Guestbook.
// Shared across index.html (post-roll overlay), chambers.html (3D cabinets &
// lectern overlay), and standalone /arcade + /guestbook pages.
(() => {
  'use strict';
  if (window.RickFun) return;

  const GAMES = [
    { id: 0, code: 'DROP', name: 'Never Gonna Drop', sub: 'CRT Brick-Breaker', icon: '🎤', accent: '#ff52d9', par: 1500 },
    { id: 1, code: 'CROSS', name: 'Schmeattle Crossing', sub: 'Main St. Lane-Dodger', icon: '🕺', accent: '#42e3ff', par: 1200 },
    { id: 2, code: 'DEFEND', name: 'Dept. of IT Defender', sub: 'Captive-Portal Shmup', icon: '👾', accent: '#62ff7a', par: 2000 },
  ];

  const MOODS = [
    { id: 0, label: '🎵 Got Rolled', bg: '#2c1f08', fg: '#f3d16b', bd: '#c9a227' },
    { id: 1, label: '📶 10/10 Wi-Fi', bg: '#0c2818', fg: '#7df0a4', bd: '#2f8c54' },
    { id: 2, label: '🏛️ Council Member', bg: '#122645', fg: '#9ecbff', bd: '#3f76c4' },
    { id: 3, label: '🕹️ Arcade Champ', bg: '#2b1236', fg: '#f19cff', bd: '#a64ac9' },
    { id: 4, label: '🕺 Never Leaving', bg: '#30141c', fg: '#ff9eb5', bd: '#c94a6a' },
  ];

  const LS_NAME = 'rr_name';
  const LS_GB = 'rr_gb_local';
  const LS_SC = 'rr_sc_local';

  // Safe storage & canvas helpers for restricted captive-portal WebViews.
  function lsGet(k, def = '') { try { const v = localStorage.getItem(k); return v === null ? def : v; } catch { return def; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch {} }
  function lsJson(k, def) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : def; } catch { return def; } }
  function rrect(c, x, y, w, h, r) { if (c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); }

  // Compact pure-JS SHA-256 (works on both https:// and plain http://10.0.0.1) for
  // 16-bit Proof-of-Work anti-spam / anti-cheat puzzles (~100 ms on a phone).
  const K256 = new Uint32Array([
    0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,
    0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,
    0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,
    0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,
    0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,
    0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,
    0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,
    0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2,
  ]);
  function sha256FirstWord(str) {
    const n = str.length;
    const len = ((n + 9 + 63) >> 6) << 6;
    const b = new Uint8Array(len);
    for (let i = 0; i < n; i++) b[i] = str.charCodeAt(i) & 0xff;
    b[n] = 0x80;
    const dv = new DataView(b.buffer);
    dv.setUint32(len - 4, n * 8, false);
    let h0 = 0x6a09e667, h1 = 0xbb67ae85, h2 = 0x3c6ef372, h3 = 0xa54ff53a;
    let h4 = 0x510e527f, h5 = 0x9b05688c, h6 = 0x1f83d9ab, h7 = 0x5be0cd19;
    const w = new Uint32Array(64);
    for (let off = 0; off < len; off += 64) {
      for (let i = 0; i < 16; i++) w[i] = dv.getUint32(off + i * 4, false);
      for (let i = 16; i < 64; i++) {
        const s0 = ((w[i - 15] >>> 7) | (w[i - 15] << 25)) ^ ((w[i - 15] >>> 18) | (w[i - 15] << 14)) ^ (w[i - 15] >>> 3);
        const s1 = ((w[i - 2] >>> 17) | (w[i - 2] << 15)) ^ ((w[i - 2] >>> 19) | (w[i - 2] << 13)) ^ (w[i - 2] >>> 10);
        w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
      }
      let a = h0, bb = h1, c = h2, d = h3, e = h4, f = h5, g = h6, h = h7;
      for (let i = 0; i < 64; i++) {
        const S1 = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7));
        const ch = (e & f) ^ (~e & g);
        const t1 = (h + S1 + ch + K256[i] + w[i]) >>> 0;
        const S0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10));
        const maj = (a & bb) ^ (a & c) ^ (bb & c);
        const t2 = (S0 + maj) >>> 0;
        h = g; g = f; f = e; e = (d + t1) >>> 0; d = c; c = bb; bb = a; a = (t1 + t2) >>> 0;
      }
      h0 = (h0 + a) >>> 0; h1 = (h1 + bb) >>> 0; h2 = (h2 + c) >>> 0; h3 = (h3 + d) >>> 0;
      h4 = (h4 + e) >>> 0; h5 = (h5 + f) >>> 0; h6 = (h6 + g) >>> 0; h7 = (h7 + h) >>> 0;
    }
    return h0 >>> 0;
  }
  function sha256Bytes(u8) {
    const n = u8.length;
    const len = ((n + 9 + 63) >> 6) << 6;
    const b = new Uint8Array(len);
    b.set(u8, 0);
    b[n] = 0x80;
    const dv = new DataView(b.buffer);
    dv.setUint32(len - 4, n * 8, false);
    let h0 = 0x6a09e667, h1 = 0xbb67ae85, h2 = 0x3c6ef372, h3 = 0xa54ff53a;
    let h4 = 0x510e527f, h5 = 0x9b05688c, h6 = 0x1f83d9ab, h7 = 0x5be0cd19;
    const w = new Uint32Array(64);
    for (let off = 0; off < len; off += 64) {
      for (let i = 0; i < 16; i++) w[i] = dv.getUint32(off + i * 4, false);
      for (let i = 16; i < 64; i++) {
        const s0 = ((w[i - 15] >>> 7) | (w[i - 15] << 25)) ^ ((w[i - 15] >>> 18) | (w[i - 15] << 14)) ^ (w[i - 15] >>> 3);
        const s1 = ((w[i - 2] >>> 17) | (w[i - 2] << 15)) ^ ((w[i - 2] >>> 19) | (w[i - 2] << 13)) ^ (w[i - 2] >>> 10);
        w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
      }
      let a = h0, bb = h1, c = h2, d = h3, e = h4, f = h5, g = h6, h = h7;
      for (let i = 0; i < 64; i++) {
        const S1 = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7));
        const ch = (e & f) ^ (~e & g);
        const t1 = (h + S1 + ch + K256[i] + w[i]) >>> 0;
        const S0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10));
        const maj = (a & bb) ^ (a & c) ^ (bb & c);
        const t2 = (S0 + maj) >>> 0;
        h = g; g = f; f = e; e = (d + t1) >>> 0; d = c; c = bb; bb = a; a = (t1 + t2) >>> 0;
      }
      h0 = (h0 + a) >>> 0; h1 = (h1 + bb) >>> 0; h2 = (h2 + c) >>> 0; h3 = (h3 + d) >>> 0;
      h4 = (h4 + e) >>> 0; h5 = (h5 + f) >>> 0; h6 = (h6 + g) >>> 0; h7 = (h7 + h) >>> 0;
    }
    const out = new Uint8Array(32), odv = new DataView(out.buffer);
    [h0, h1, h2, h3, h4, h5, h6, h7].forEach((v, i) => odv.setUint32(i * 4, v, false));
    return out;
  }
  const VAULT_TAG = 'd2ef48463eb2be3b';
  const VAULT_CT = 'cd09aeaac029d7f32c50a7dc98b4e497a5e29e4dfc565eae34ec4d17242a1dd39ba5a683dfdc032ce467d0dea7338ed6eb057f9c844eec988ef728cb2de2d32c2c15bc4db2c4db836b4b2e15437df0210252515017354c3811f958244fe13481f241afd2e2d0665a0f6fdbb40159bc9e9e09ade1175487ea3782f7fd3592e5155eeedcc599aaae547e6d1f14687ac079ab6c0507500c205ce9aa73cb0edf6aaf9da13d4632d755eb224ed60b7c077cdce47dc5ffd6b8d2ff0bb6e15747ec6c394c6705214f2f8f56c35059e1cbd29ed7541f10f083079b122560d94a3a5e975107';
  function unlockVault(k1, k2, k3) {
    const n1 = String(k1 || '').trim().toUpperCase().replace(/\s+/g, '-');
    const n2 = String(k2 || '').trim().replace(/[,\s]+/g, '');
    const n3 = String(k3 || '').trim().toUpperCase().replace(/\s+/g, '-');
    const seed = new TextEncoder().encode(`schmeattle-114b|${n1}|${n2}|${n3}`);
    let state = new Uint8Array(32);
    const buf = new Uint8Array(32 + seed.length + 4);
    for (let r = 0; r < 8192; r++) {
      buf.set(state, 0);
      buf.set(seed, 32);
      buf[32 + seed.length] = r & 255;
      buf[32 + seed.length + 1] = (r >>> 8) & 255;
      buf[32 + seed.length + 2] = (r >>> 16) & 255;
      buf[32 + seed.length + 3] = (r >>> 24) & 255;
      state = sha256Bytes(buf);
    }
    const tagIn = new Uint8Array(33); tagIn.set(state, 0); tagIn[32] = 0x56;
    const gotTag = Array.from(sha256Bytes(tagIn).slice(0, 8), x => x.toString(16).padStart(2, '0')).join('');
    if (gotTag !== VAULT_TAG) return null;
    const ct = new Uint8Array(VAULT_CT.length / 2);
    for (let i = 0; i < ct.length; i++) ct[i] = parseInt(VAULT_CT.slice(i * 2, i * 2 + 2), 16);
    const pt = new Uint8Array(ct.length);
    const ksIn = new Uint8Array(34); ksIn.set(state, 0); ksIn[32] = 0x4b;
    for (let i = 0; i < ct.length; i += 32) {
      ksIn[33] = (i >> 5) & 255;
      const ks = sha256Bytes(ksIn);
      for (let j = 0; j < 32 && i + j < ct.length; j++) pt[i + j] = ct[i + j] ^ ks[j];
    }
    try { return JSON.parse(new TextDecoder().decode(pt)); } catch { return null; }
  }
  async function solvePow(prefix, bits = 16) {
    const shift = 32 - bits;
    for (let nonce = 0; nonce < 5000000; nonce++) {
      if ((sha256FirstWord(prefix + nonce) >>> shift) === 0) return nonce;
      if ((nonce & 4095) === 4095) await new Promise(r => setTimeout(r, 0));
    }
    return 0;
  }
  async function fetchTicket(kind) {
    try {
      const r = await fetch('e/ticket?k=' + encodeURIComponent(kind), { cache: 'no-store' });
      if (!r.ok) return null;
      return await r.json();
    } catch { return null; }
  }
  function utf8Len(s) {
    try { return new TextEncoder().encode(s).length; }
    catch { return unescape(encodeURIComponent(s)).length; }
  }

  // ---- Identicon avatar (matches dash.html and Rick Watch)
  function avatarSvg(id, size = 32) {
    id = String(id || '00000000');
    let h = 0;
    for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
    const hue = h % 360, bg = `hsl(${hue},52%,16%)`, fg = `hsl(${hue},68%,60%)`;
    let n = h, cells = '';
    for (let y = 0; y < 5; y++) for (let x = 0; x < 3; x++) {
      n = (n * 1103515245 + 12345) >>> 0;
      if ((n >> 16) & 1) {
        const xs = x === 2 ? [2] : [x, 4 - x];
        for (const cx of xs) cells += `<rect x="${cx * 8 + 4}" y="${y * 8 + 4}" width="8" height="8"/>`;
      }
    }
    return `<svg width="${size}" height="${size}" viewBox="0 0 48 48" style="border-radius:${Math.round(size / 4.5)}px;flex:none">` +
      `<rect width="48" height="48" fill="${bg}"/><g fill="${fg}">${cells}</g></svg>`;
  }

  function agoTxt(ms) {
    if (ms == null || ms < 0) return 'earlier';
    const s = Math.floor(ms / 1000);
    if (s < 10) return 'just now';
    if (s < 60) return s + 's ago';
    const m = Math.floor(s / 60);
    if (m < 60) return m + 'm ago';
    const h = Math.floor(m / 60);
    if (h < 24) return h + 'h ago';
    return Math.floor(h / 24) + 'd ago';
  }

  // ---- WebAudio chiptune SFX
  const SFX = {
    ctx: null, muted: false,
    ensure() {
      if (this.muted) return null;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      if (!this.ctx) this.ctx = new AC();
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      return this.ctx;
    },
    tone(freq, dur = 0.08, type = 'square', vol = 0.09, delay = 0, slide = null) {
      const ctx = this.ensure();
      if (!ctx) return;
      const t = ctx.currentTime + delay;
      const osc = ctx.createOscillator(), g = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t);
      if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, slide), t + dur);
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
      osc.connect(g); g.connect(ctx.destination);
      osc.start(t); osc.stop(t + dur + 0.01);
    },
    bounce() { this.tone(440, 0.05, 'square', 0.07, 0, 620); },
    brick(i = 0) { this.tone(330 + (i % 7) * 65, 0.07, 'square', 0.08); },
    hop() { this.tone(280, 0.06, 'triangle', 0.1, 0, 520); },
    pew() { this.tone(860, 0.06, 'sawtooth', 0.06, 0, 260); },
    boom() { this.tone(150, 0.16, 'sawtooth', 0.11, 0, 48); },
    power() { [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.07, 'square', 0.07, i * 0.055)); },
    goal() { [523, 587, 698, 587, 880].forEach((f, i) => this.tone(f, 0.09, 'square', 0.08, i * 0.07)); },
    rickJingle() {
      // 8-bit "Never Gonna Give You Up" hook: C5 D5 F5 D5 A5 A5 G5
      const notes = [
        [523.25, 0.10, 0.00], [587.33, 0.10, 0.11], [698.46, 0.10, 0.22], [587.33, 0.10, 0.33],
        [880.00, 0.20, 0.45], [880.00, 0.20, 0.68], [783.99, 0.32, 0.91],
      ];
      for (const [f, d, at] of notes) this.tone(f, d, 'square', 0.08, at);
    },
  };

  // ---- API layer with graceful localStorage fallback for static GitHub Pages
  let memDevId = '';
  function localId() {
    if (memDevId) return memDevId;
    let id = lsGet('rr_local_dev', '');
    if (!id) { id = Math.floor(Math.random() * 0xffffffff).toString(16).padStart(8, '0'); lsSet('rr_local_dev', id); }
    memDevId = id;
    return id;
  }

  async function apiGetGuestbook() {
    try {
      const r = await fetch('e/guestbook', { cache: 'no-store' });
      if (!r.ok) throw new Error('status ' + r.status);
      return await r.json();
    } catch {
      const entries = lsJson(LS_GB, []);
      return { me: localId(), total: entries.length, entries, offline: true };
    }
  }

  async function apiPostGuestbook(payload) {
    try {
      const r = await fetch('e/guestbook', {
        method: 'POST', cache: 'no-store',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await r.json().catch(() => ({}));
      if (!r.ok) { const err = new Error(data.error || ('HTTP ' + r.status)); err.httpStatus = r.status; throw err; }
      return data;
    } catch (e) {
      if (e && e.httpStatus && e.httpStatus !== 404 && e.httpStatus !== 405) throw e;
      // Static-site offline fallback
      const entries = lsJson(LS_GB, []);
      const me = localId();
      const entry = {
        id: (entries[0]?.id || 0) + 1, agoMs: 0, dev: me,
        mood: payload.mood || 0, name: (payload.name || 'Neighbor').slice(0, 18),
        msg: String(payload.msg || '').slice(0, 140),
      };
      entries.unshift(entry);
      lsSet(LS_GB, JSON.stringify(entries.slice(0, 40)));
      return { me, total: entries.length, entries, offline: true };
    }
  }

  async function apiGetScores() {
    try {
      const r = await fetch('e/scores', { cache: 'no-store' });
      if (!r.ok) throw new Error('status ' + r.status);
      return await r.json();
    } catch {
      const games = lsJson(LS_SC, [[], [], []]);
      return { me: localId(), games, offline: true };
    }
  }

  async function apiPostScore(payload) {
    try {
      const r = await fetch('e/scores', {
        method: 'POST', cache: 'no-store',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await r.json().catch(() => ({}));
      if (!r.ok) { const err = new Error(data.error || ('HTTP ' + r.status)); err.httpStatus = r.status; throw err; }
      return data;
    } catch (e) {
      if (e && e.httpStatus && e.httpStatus !== 404 && e.httpStatus !== 405) throw e;
      const games = lsJson(LS_SC, [[], [], []]);
      const me = localId();
      const tab = games[payload.game] || (games[payload.game] = []);
      const nm = (payload.name || 'NEIGHBOR').slice(0, 12);
      const ex = tab.find(r => r.dev === me && r.name.toLowerCase() === nm.toLowerCase());
      if (ex) { if (payload.score > ex.score) { ex.score = payload.score; ex.stage = payload.stage; } }
      else tab.push({ name: nm, score: payload.score, stage: payload.stage, dev: me });
      tab.sort((a, b) => b.score - a.score);
      games[payload.game] = tab.slice(0, 10);
      lsSet(LS_SC, JSON.stringify(games));
      return { me, games, offline: true };
    }
  }

  // ---- Scoped CSS injection
  function ensureStyles() {
    if (document.getElementById('rr-fun-style')) return;
    const st = document.createElement('style');
    st.id = 'rr-fun-style';
    st.textContent = `
#rr-fun{position:fixed;inset:0;z-index:30;display:none;flex-direction:column;background:rgba(5,12,24,.94);
  color:#dce6f2;font:14px/1.4 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;overflow:hidden;
  padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)}
#rr-fun.open{display:flex}
#rr-fun.page{position:relative;min-height:100vh;inset:auto;background:#061427}
.rf-top{display:flex;align-items:center;gap:8px;padding:10px 12px;background:#0d2a4f;border-bottom:2px solid #c9a227;flex:none}
.rf-brand{display:flex;align-items:center;gap:8px;min-width:0}
.rf-brand b{font:700 14px/1.1 Georgia,serif;color:#fff;white-space:nowrap}
.rf-brand small{display:block;font-size:10px;letter-spacing:.1em;text-transform:uppercase;color:#e8d48a}
.rf-tabs{display:flex;gap:6px;margin-left:auto}
.rf-tab{border:1px solid #2b4e7c;background:#123764;color:#c9d6e8;border-radius:99px;padding:7px 12px;
  font:600 12.5px system-ui;cursor:pointer;white-space:nowrap}
.rf-tab.on{background:#c9a227;color:#121822;border-color:#f0cf65}
.rf-x{border:1px solid #2b4e7c;background:#091e38;color:#dce6f2;border-radius:99px;width:34px;height:34px;
  font:700 16px system-ui;cursor:pointer;display:flex;align-items:center;justify-content:center;flex:none}
.rf-body{flex:1;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:12px;max-width:760px;width:100%;margin:0 auto}
.rf-panel{display:none}.rf-panel.on{display:block}
/* Arcade */
.rf-cabs{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:10px}
.rf-cab{background:#0b203a;border:1px solid #1e3f69;border-top:3px solid var(--acc,#c9a227);border-radius:10px;
  padding:8px 6px;text-align:center;cursor:pointer;color:#dce6f2;transition:transform .12s,background .12s}
.rf-cab.on{background:#133258;border-color:var(--acc,#c9a227);box-shadow:0 0 14px rgba(201,162,39,.25)}
.rf-cab .ic{font-size:20px;display:block;line-height:1.1}
.rf-cab .nm{display:block;font:700 11.5px/1.2 system-ui;margin-top:3px;color:#fff}
.rf-cab .sb{display:block;font-size:10px;color:#8ea6c4;margin-top:1px}
.rf-stage-wrap{position:relative;background:#040b16;border:2px solid #20426e;border-radius:12px;overflow:hidden;
  max-width:390px;margin:0 auto;box-shadow:0 10px 28px #0008,inset 0 0 24px #000a}
.rf-hud{display:flex;align-items:center;justify-content:space-between;padding:7px 10px;background:#09192e;
  border-bottom:1px solid #19365b;font:700 12px ui-monospace,Menlo,monospace;color:#e8d48a}
.rf-hud button{border:1px solid #294c78;background:#102b4d;color:#dce6f2;border-radius:6px;padding:3px 8px;font:600 11px system-ui;cursor:pointer}
.rf-canvas-box{position:relative;width:100%;aspect-ratio:360/440;touch-action:none;user-select:none;-webkit-user-select:none}
#rf-canvas{width:100%;height:100%;display:block;background:#050b14;touch-action:none}
.rf-ov{position:absolute;inset:0;background:rgba(5,12,24,.84);display:flex;flex-direction:column;align-items:center;
  justify-content:center;padding:18px;text-align:center;gap:10px}
.rf-ov.hide{display:none}
.rf-ov h3{font:700 20px Georgia,serif;color:#f3d16b;margin:0}
.rf-ov p{font-size:12.5px;color:#b8c9df;max-width:280px;margin:0}
.rf-ov .bigscore{font:800 32px/1 ui-monospace,monospace;color:#fff;text-shadow:0 0 14px #c9a22788}
.rf-btn{border:0;border-radius:8px;padding:10px 18px;font:700 14px system-ui;cursor:pointer;
  background:linear-gradient(#e0b83a,#c9a227);color:#14181f;box-shadow:0 3px 0 #8a6c10}
.rf-btn:active{transform:translateY(1px)}
.rf-btn.sec{background:#15365e;color:#dce6f2;box-shadow:none;border:1px solid #2c5280}
.rf-dpad{display:none;grid-template-columns:repeat(3,56px);grid-template-rows:repeat(2,44px);gap:6px;
  justify-content:center;padding:8px;background:#071526;border-top:1px solid #163154}
.rf-dpad.on{display:grid}
.rf-dpad button{border:1px solid #2b4e7c;background:#102b4d;color:#e8d48a;border-radius:8px;font:700 18px system-ui;
  cursor:pointer;touch-action:manipulation;user-select:none}
.rf-dpad button:active{background:#c9a227;color:#111}
.rf-dpad .up{grid-column:2;grid-row:1}.rf-dpad .lt{grid-column:1;grid-row:2}.rf-dpad .dn{grid-column:2;grid-row:2}.rf-dpad .rt{grid-column:3;grid-row:2}
.rf-ctrl-hint{font-size:11px;color:#829ab8;text-align:center;padding:6px 8px;background:#071526;border-top:1px solid #132b4a}
.rf-form-inline{display:flex;gap:6px;width:100%;max-width:260px}
.rf-input{width:100%;background:#071526;border:1px solid #2b4e7c;border-radius:8px;padding:9px 10px;
  color:#fff;font:14px system-ui;outline:none}
.rf-input:focus{border-color:#c9a227}
.rf-lb{margin:14px auto 8px;max-width:460px;background:#091c34;border:1px solid #1c3a60;border-radius:10px;overflow:hidden}
.rf-lb h4{font:700 11px system-ui;letter-spacing:.12em;text-transform:uppercase;color:#e8d48a;padding:9px 12px;
  background:#0d2647;border-bottom:1px solid #1c3a60;margin:0;display:flex;justify-content:space-between}
.rf-lb-row{display:flex;align-items:center;gap:9px;padding:7px 12px;border-bottom:1px solid #0f2542;font-size:13px}
.rf-lb-row:last-child{border-bottom:0}
.rf-rk{width:22px;font:700 12px ui-monospace,monospace;color:#8ea6c4}
.rf-rk.top{color:#f3d16b}
.rf-lb-nm{font-weight:600;color:#fff;flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.rf-lb-st{font-size:11px;color:#7e98b8}
.rf-lb-sc{font:700 14px ui-monospace,monospace;color:#62ff7a}
.rf-you{font:700 9.5px system-ui;background:#c9a227;color:#111;border-radius:99px;padding:1px 6px;margin-left:5px;vertical-align:1px}
/* Guestbook */
.rf-gb-card{background:#0b203a;border:1px solid #1d3c63;border-top:3px solid #c9a227;border-radius:10px;padding:12px;margin-bottom:12px}
.rf-gb-card h3{font:700 16px Georgia,serif;color:#fff;margin:0 0 3px}
.rf-gb-card .sub{font-size:12px;color:#8ea6c4;margin:0 0 10px}
.rf-moods{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}
.rf-mood{border:1px solid #264873;background:#07172b;color:#b8c9df;border-radius:99px;padding:5px 10px;font:600 11.5px system-ui;cursor:pointer}
.rf-mood.on{border-color:#c9a227;background:#26200b;color:#f3d16b}
.rf-gb-foot{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:8px}
.rf-cnt{font-size:11px;color:#829ab8}
.rf-err{color:#ff8a80;font-size:12px;margin-top:6px;min-height:16px}
.rf-entries{display:flex;flex-direction:column;gap:8px}
.rf-entry{background:#091c34;border:1px solid #1b385e;border-radius:10px;padding:10px 12px;display:flex;gap:10px;align-items:flex-start}
.rf-entry-body{flex:1;min-width:0}
.rf-entry-hdr{display:flex;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:4px}
.rf-entry-nm{font-weight:700;color:#fff;font-size:13.5px}
.rf-pill{font:600 10.5px system-ui;border-radius:99px;padding:2px 8px;border:1px solid transparent}
.rf-entry-t{margin-left:auto;font-size:11px;color:#7e98b8}
.rf-entry-msg{color:#dce6f2;font-size:13.5px;word-break:break-word;white-space:pre-wrap}
.rf-empty{padding:20px 12px;text-align:center;color:#7e98b8;font-size:13px}
.rf-links{display:flex;gap:8px;margin-left:auto}
.rf-links a{color:#e8d48a;text-decoration:none;font:600 12px system-ui;padding:6px 10px;border:1px solid #2b4e7c;border-radius:99px;background:#0b2342}
.rf-arch-link{background:none;border:0;color:#6f88a8;font:600 11px ui-monospace,monospace;cursor:pointer;padding:2px 6px;border-radius:4px}
.rf-arch-link:hover{color:#e8d48a}
.rf-vault-card{background:#0b203a;border:1px solid #1d3c63;border-top:3px solid #c9a227;border-radius:10px;padding:14px;max-width:460px;margin:0 auto}
.rf-vault-card h3{font:700 16px Georgia,serif;color:#f3d16b;margin:0 0 4px}
.rf-vault-card .sub{font-size:12px;color:#8ea6c4;margin:0 0 12px;line-height:1.45}
.rf-vault-card label{display:block;font:600 11px ui-monospace,monospace;color:#9eb5d1;letter-spacing:.04em;margin:10px 0 4px}
.rf-vault-res{display:none;margin-top:14px;padding:14px;border-radius:10px;background:#161207;border:1.5px solid #c9a227;box-shadow:0 0 24px #c9a22733}
.rf-vault-res.show{display:block}
.rf-vault-res h4{font:700 15px Georgia,serif;color:#f3d16b;margin:0 0 8px}
.rf-vault-res .handle{font:800 18px ui-monospace,monospace;color:#fff;margin-bottom:6px}
.rf-vault-res a{color:#62ff7a;font:600 13px ui-monospace,monospace;word-break:break-all}
.rf-vault-res p{font-size:12.5px;color:#dce6f2;margin:8px 0 0;line-height:1.45}
`;
    document.head.appendChild(st);
  }

  // ---- Shared DOM state
  let root = null, pageMode = false, activeTab = 'arcade', activeGame = 0;
  let openState = false, arcadeBeaconSent = false;
  let gbData = { me: '', total: 0, entries: [] };
  let scData = { me: '', games: [[], [], []] };
  let gbTicket = null, gameTicket = null;
  let selectedMood = 0;
  let stateListeners = [];
  let dataListeners = [];

  // ---- Active game loop state
  let rafId = 0, lastTs = 0, engine = null;
  let keys = Object.create(null);
  let pointerX = null, pointerDown = false;
  let swipeStart = null;

  function emitState() {
    for (const fn of stateListeners) try { fn(openState, activeTab); } catch {}
  }
  function emitData(kind) {
    for (const fn of dataListeners) try { fn(kind, { guestbook: gbData, scores: scData }); } catch {}
  }

  function buildShell(isPage) {
    ensureStyles();
    if (root) return root;
    pageMode = !!isPage;
    root = document.createElement('div');
    root.id = 'rr-fun';
    if (pageMode) root.className = 'open page';
    root.innerHTML = `
      <div class="rf-top">
        <div class="rf-brand">
          <span style="font-size:20px">🏛️</span>
          <div><b>City of Schmeattle</b><small>Municipal Arcade &amp; Ledger</small></div>
        </div>
        <div class="rf-tabs">
          <button type="button" class="rf-tab on" data-tab="arcade">🕹️ Arcade</button>
          <button type="button" class="rf-tab" data-tab="guestbook">📖 Guestbook</button>
        </div>
        ${pageMode
          ? '<div class="rf-links"><a href="/">Portal</a><a href="/chambers">Chambers</a></div>'
          : '<button type="button" class="rf-x" id="rf-close" aria-label="Close">✕</button>'}
      </div>
      <div class="rf-body">
        <section class="rf-panel on" id="rf-p-arcade">
          <div class="rf-cabs" id="rf-cabs"></div>
          <div class="rf-stage-wrap">
            <div class="rf-hud">
              <span id="rf-hud-sc">SCORE 0</span>
              <span id="rf-hud-st">STAGE 1</span>
              <span id="rf-hud-lf">♥♥♥</span>
              <button type="button" id="rf-sfx">🔊 SFX</button>
            </div>
            <div class="rf-canvas-box">
              <canvas id="rf-canvas" width="360" height="440"></canvas>
              <div class="rf-ov" id="rf-ov">
                <h3 id="rf-ov-title"></h3>
                <div class="bigscore" id="rf-ov-score" style="display:none"></div>
                <p id="rf-ov-desc"></p>
                <div class="rf-form-inline" id="rf-sc-form" style="display:none">
                  <input class="rf-input" id="rf-sc-name" maxlength="12" placeholder="Your name / initials" autocomplete="nickname">
                  <button type="button" class="rf-btn" id="rf-sc-save">Save</button>
                </div>
                <div class="rf-err" id="rf-sc-msg" style="min-height:0"></div>
                <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center">
                  <button type="button" class="rf-btn" id="rf-play">▶ PLAY</button>
                </div>
              </div>
            </div>
            <div class="rf-dpad" id="rf-dpad">
              <button type="button" class="up" data-dir="up">▲</button>
              <button type="button" class="lt" data-dir="left">◀</button>
              <button type="button" class="dn" data-dir="down">▼</button>
              <button type="button" class="rt" data-dir="right">▶</button>
            </div>
            <div class="rf-ctrl-hint" id="rf-ctrl-hint"></div>
          </div>
          <div class="rf-lb">
            <h4><span id="rf-lb-title">Top Scores</span><span id="rf-lb-par"></span></h4>
            <div id="rf-lb-list"></div>
          </div>
          <div style="text-align:center;margin-top:4px"><button type="button" class="rf-arch-link" data-open-vault>Municipal Code § 114-B</button></div>
        </section>

        <section class="rf-panel" id="rf-p-guestbook">
          <div class="rf-gb-card">
            <h3>Official Visitor Ledger <span id="rf-gb-total" style="color:#e8d48a;font-size:13px;font-weight:500"></span></h3>
            <p class="sub">Leave a note for the next neighbor who joins Neighborhood_Wifi. <button type="button" class="rf-arch-link" data-open-vault>§ 114-B</button></p>
            <input class="rf-input" id="rf-gb-name" maxlength="18" placeholder="Your name or handle (optional)" autocomplete="nickname">
            <div class="rf-moods" id="rf-moods"></div>
            <textarea class="rf-input" id="rf-gb-msg" rows="2" maxlength="140" placeholder="How did Neighborhood_Wifi get you?"></textarea>
            <div class="rf-gb-foot">
              <span class="rf-cnt"><span id="rf-gb-chars">0</span>/140</span>
              <button type="button" class="rf-btn" id="rf-gb-submit">✍️ Sign the Ledger</button>
            </div>
            <div class="rf-err" id="rf-gb-err"></div>
          </div>
          <div class="rf-entries" id="rf-gb-list"><div class="rf-empty">Loading ledger…</div></div>
        </section>

        <section class="rf-panel" id="rf-p-vault">
          <div class="rf-vault-card">
            <h3>🔐 Municipal Archive Terminal · § 114-B</h3>
            <p class="sub">Dept. of IT sealed transmission. Assemble all three keys from the Captive Portal, the Municipal Arcade, and the 3D Council Chambers to derive the decryption key.</p>
            <label for="rf-vk1">KEY I — PORTAL ORDINANCE CODE</label>
            <input class="rf-input" id="rf-vk1" maxlength="32" placeholder="e.g. ORD-XXXX" autocomplete="off" spellcheck="false">
            <label for="rf-vk2">KEY II — COMBINED ARCADE MUNICIPAL PAR</label>
            <input class="rf-input" id="rf-vk2" maxlength="16" placeholder="Sum of all 3 cabinets' Municipal Par" autocomplete="off" spellcheck="false">
            <label for="rf-vk3">KEY III — REAR DAIS PLAQUE INSCRIPTION</label>
            <input class="rf-input" id="rf-vk3" maxlength="40" placeholder="Behind the council desk in 3D Chambers" autocomplete="off" spellcheck="false">
            <div style="display:flex;align-items:center;gap:10px;margin-top:12px">
              <button type="button" class="rf-btn" id="rf-v-unlock">🔓 Decrypt Record</button>
            </div>
            <div class="rf-err" id="rf-v-err"></div>
            <div class="rf-vault-res" id="rf-v-res">
              <h4 id="rf-v-title"></h4>
              <div class="handle" id="rf-v-handle"></div>
              <a id="rf-v-url" target="_blank" rel="noopener noreferrer"></a>
              <p id="rf-v-note"></p>
            </div>
          </div>
        </section>
      </div>
    `;
    document.body.appendChild(root);

    // Wire tabs & close
    root.querySelectorAll('.rf-tab').forEach(b => b.addEventListener('click', () => setTab(b.dataset.tab)));
    root.querySelector('#rf-close')?.addEventListener('click', close);

    // Build cabinet cards
    const cabs = root.querySelector('#rf-cabs');
    for (const g of GAMES) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'rf-cab' + (g.id === activeGame ? ' on' : '');
      btn.style.setProperty('--acc', g.accent);
      btn.dataset.gid = g.id;
      btn.innerHTML = `<span class="ic">${g.icon}</span><span class="nm"></span><span class="sb"></span>`;
      btn.querySelector('.nm').textContent = g.name;
      btn.querySelector('.sb').textContent = g.sub;
      btn.addEventListener('click', () => selectGame(g.id));
      cabs.appendChild(btn);
    }

    // SFX toggle
    const sfxBtn = root.querySelector('#rf-sfx');
    sfxBtn.addEventListener('click', () => {
      SFX.muted = !SFX.muted;
      sfxBtn.textContent = SFX.muted ? '🔇 MUTE' : '🔊 SFX';
    });

    // Play & Save score buttons
    root.querySelector('#rf-play').addEventListener('click', () => startGame(activeGame));
    root.querySelector('#rf-sc-save').addEventListener('click', submitScore);
    const savedName = lsGet(LS_NAME, '');
    root.querySelector('#rf-sc-name').value = savedName.slice(0, 12);
    root.querySelector('#rf-gb-name').value = savedName.slice(0, 18);

    // Mood buttons
    const moodsEl = root.querySelector('#rf-moods');
    for (const m of MOODS) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'rf-mood' + (m.id === selectedMood ? ' on' : '');
      b.dataset.mid = m.id;
      b.textContent = m.label;
      b.addEventListener('click', () => {
        selectedMood = m.id;
        moodsEl.querySelectorAll('.rf-mood').forEach(x => x.classList.toggle('on', +x.dataset.mid === selectedMood));
      });
      moodsEl.appendChild(b);
    }

    const msgEl = root.querySelector('#rf-gb-msg');
    msgEl.addEventListener('input', () => { root.querySelector('#rf-gb-chars').textContent = msgEl.value.length; });
    root.querySelector('#rf-gb-submit').addEventListener('click', submitGuestbook);

    // Archive § 114-B Vault triggers & decrypt button
    root.querySelectorAll('[data-open-vault]').forEach(b => b.addEventListener('click', () => setTab('vault')));
    const doUnlock = () => {
      const errEl = root.querySelector('#rf-v-err');
      const resEl = root.querySelector('#rf-v-res');
      const k1 = root.querySelector('#rf-vk1').value;
      const k2 = root.querySelector('#rf-vk2').value;
      const k3 = root.querySelector('#rf-vk3').value;
      if (!k1.trim() || !k2.trim() || !k3.trim()) {
        resEl.classList.remove('show');
        errEl.textContent = 'Enter all three Archive § 114-B keys.';
        return;
      }
      const data = unlockVault(k1, k2, k3);
      if (!data) {
        resEl.classList.remove('show');
        errEl.textContent = 'Invalid archive keys — check all three Schmeattle surfaces.';
        SFX.boom();
        return;
      }
      errEl.textContent = '';
      root.querySelector('#rf-v-title').textContent = String(data.title || '');
      root.querySelector('#rf-v-handle').textContent = String(data.handle || '');
      const link = root.querySelector('#rf-v-url');
      const safeUrl = typeof data.url === 'string' && data.url.startsWith('https://github.com/') ? data.url : '';
      link.textContent = safeUrl;
      if (safeUrl) link.setAttribute('href', safeUrl); else link.removeAttribute('href');
      root.querySelector('#rf-v-note').textContent = String(data.note || '');
      resEl.classList.add('show');
      SFX.rickJingle();
    };
    root.querySelector('#rf-v-unlock').addEventListener('click', doUnlock);
    root.querySelectorAll('#rf-vk1,#rf-vk2,#rf-vk3').forEach(inp => inp.addEventListener('keydown', e => {
      if (e.key === 'Enter') { e.preventDefault(); doUnlock(); }
    }));

    // D-pad buttons (used by Schmeattle Crossing)
    root.querySelectorAll('#rf-dpad button').forEach(b => {
      const fire = e => { e.preventDefault(); if (engine && engine.onDir) engine.onDir(b.dataset.dir); };
      b.addEventListener('pointerdown', fire);
    });

    // Canvas pointer/touch controls
    const cv = root.querySelector('#rf-canvas');
    const toLocal = e => {
      const r = cv.getBoundingClientRect();
      return { x: (e.clientX - r.left) * (360 / r.width), y: (e.clientY - r.top) * (440 / r.height) };
    };
    cv.addEventListener('pointerdown', e => {
      cv.setPointerCapture?.(e.pointerId);
      const p = toLocal(e);
      pointerX = p.x; pointerDown = true;
      swipeStart = { x: e.clientX, y: e.clientY, t: performance.now() };
      if (engine && engine.onTapDown) engine.onTapDown(p.x, p.y);
    });
    cv.addEventListener('pointermove', e => {
      if (!pointerDown && e.pointerType !== 'mouse') return;
      const p = toLocal(e);
      pointerX = p.x;
    });
    cv.addEventListener('pointerup', e => {
      pointerDown = false;
      if (swipeStart && engine && engine.onSwipe) {
        const dx = e.clientX - swipeStart.x, dy = e.clientY - swipeStart.y;
        if (Math.hypot(dx, dy) < 22) engine.onSwipe('up');
        else if (Math.abs(dx) > Math.abs(dy)) engine.onSwipe(dx > 0 ? 'right' : 'left');
        else engine.onSwipe(dy > 0 ? 'down' : 'up');
      }
      swipeStart = null;
    });
    cv.addEventListener('pointercancel', () => { pointerDown = false; swipeStart = null; });

    // Keyboard controls (only active while Arcade tab is open and not typing in an input)
    addEventListener('keydown', e => {
      if (!openState && !pageMode) return;
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.code === 'Escape' && !pageMode) { close(); return; }
      if (activeTab !== 'arcade') return;
      keys[e.code] = true;
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
      if (engine && engine.onKeyDown) engine.onKeyDown(e.code);
    });
    addEventListener('keyup', e => { keys[e.code] = false; });
    addEventListener('blur', () => { keys = Object.create(null); pointerDown = false; });

    selectGame(0);
    return root;
  }

  function setTab(tab) {
    activeTab = tab === 'guestbook' ? 'guestbook' : tab === 'vault' ? 'vault' : 'arcade';
    if (!root) return;
    root.querySelectorAll('.rf-tab').forEach(b => b.classList.toggle('on', b.dataset.tab === activeTab));
    root.querySelector('#rf-p-arcade').classList.toggle('on', activeTab === 'arcade');
    root.querySelector('#rf-p-guestbook').classList.toggle('on', activeTab === 'guestbook');
    root.querySelector('#rf-p-vault').classList.toggle('on', activeTab === 'vault');
    if (activeTab !== 'arcade') stopLoop();
    else if (engine && !engine.over) startLoop();
    if (activeTab === 'guestbook') { refreshGuestbook(); if (!gbTicket) fetchTicket('gb').then(t => { if (t) gbTicket = t; }); }
    else if (activeTab === 'arcade') refreshScores();
    emitState();
  }

  function selectGame(gid) {
    activeGame = Math.max(0, Math.min(GAMES.length - 1, gid | 0));
    stopLoop();
    engine = null;
    keys = Object.create(null);
    if (!root) return;
    root.querySelectorAll('.rf-cab').forEach(b => b.classList.toggle('on', +b.dataset.gid === activeGame));
    const g = GAMES[activeGame];
    root.querySelector('#rf-dpad').classList.toggle('on', activeGame === 1);
    root.querySelector('#rf-ctrl-hint').textContent =
      activeGame === 0 ? 'Drag finger on screen (or ←/→ keys) to slide paddle · catch gold power-ups'
      : activeGame === 1 ? 'Tap to hop forward · swipe or use D-pad / arrows · dodge Monday street sweepers!'
      : 'Hold & drag to steer + auto-fire · tap / Space for overdrive · guard your firewalls';
    showOverlay({
      title: g.icon + ' ' + g.name,
      desc: activeGame === 0 ? 'Smash through the pixel microphone, city seal, and cassette stages.'
        : activeGame === 1 ? 'Cross Main St. & router rapids to reach the mythical 50 Mbps Wi-Fi booths.'
        : 'Blast waves of 302 Redirects, Rogue Popups, and Boss CRT TVs.',
      playLabel: '▶ INSERT COIN (FREE)',
    });
    drawAttract(activeGame);
    renderScores();
  }

  function showOverlay({ title, desc, score = null, stage = 1, canSubmit = false, playLabel = '▶ PLAY AGAIN' }) {
    const ov = root.querySelector('#rf-ov');
    ov.classList.remove('hide');
    root.querySelector('#rf-ov-title').textContent = title;
    root.querySelector('#rf-ov-desc').textContent = desc;
    const scEl = root.querySelector('#rf-ov-score');
    if (score !== null) { scEl.style.display = 'block'; scEl.textContent = score.toLocaleString(); }
    else scEl.style.display = 'none';
    const form = root.querySelector('#rf-sc-form');
    form.style.display = canSubmit ? 'flex' : 'none';
    form.dataset.score = score || 0;
    form.dataset.stage = stage || 1;
    root.querySelector('#rf-sc-save').disabled = false;
    root.querySelector('#rf-sc-save').textContent = 'Save';
    root.querySelector('#rf-sc-msg').textContent = '';
    root.querySelector('#rf-play').textContent = playLabel;
  }

  function drawAttract(gid) {
    const cv = root.querySelector('#rf-canvas');
    const c = cv.getContext('2d');
    const g = GAMES[gid];
    c.fillStyle = '#050b14'; c.fillRect(0, 0, 360, 440);
    c.strokeStyle = '#10243d'; c.lineWidth = 1;
    for (let y = 0; y < 440; y += 22) { c.beginPath(); c.moveTo(0, y); c.lineTo(360, y); c.stroke(); }
    for (let x = 0; x < 360; x += 22) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 440); c.stroke(); }
    c.fillStyle = g.accent; c.globalAlpha = 0.16;
    c.beginPath(); c.arc(180, 210, 110, 0, Math.PI * 2); c.fill();
    c.globalAlpha = 1;
  }

  function updateHud(score, stage, lives) {
    root.querySelector('#rf-hud-sc').textContent = 'SCORE ' + Math.floor(score);
    root.querySelector('#rf-hud-st').textContent = 'STAGE ' + stage;
    root.querySelector('#rf-hud-lf').textContent = '♥'.repeat(Math.max(0, lives)) || '☠';
  }

  function stopLoop() { if (rafId) { cancelAnimationFrame(rafId); rafId = 0; } }
  function startLoop() {
    stopLoop();
    lastTs = performance.now();
    const cv = root.querySelector('#rf-canvas'), ctx = cv.getContext('2d');
    const step = ts => {
      const dt = Math.min(0.033, Math.max(0.001, (ts - lastTs) / 1000));
      lastTs = ts;
      if (engine && engine.over) {
        engine.draw(ctx);
        updateHud(engine.score, engine.stage, engine.lives);
        onGameOver(engine.score, engine.stage);
        return;
      }
      if (engine && !engine.over) {
        engine.update(dt);
        engine.draw(ctx);
        updateHud(engine.score, engine.stage, engine.lives);
        if (engine.over) onGameOver(engine.score, engine.stage);
      }
      if (engine && !engine.over) rafId = requestAnimationFrame(step);
      else rafId = 0;
    };
    rafId = requestAnimationFrame(step);
  }

  function startGame(gid) {
    SFX.ensure();
    if (!arcadeBeaconSent) {
      arcadeBeaconSent = true;
      fetch('e/arcade', { cache: 'no-store', keepalive: true }).catch(() => {});
    }
    root.querySelector('#rf-ov').classList.add('hide');
    pointerX = null; pointerDown = false; keys = Object.create(null);
    gameTicket = null;
    fetchTicket('s' + gid).then(t => { if (t && activeGame === gid) gameTicket = t; });
    engine = gid === 0 ? makeBrickBreaker() : gid === 1 ? makeCrossing() : makeDefender();
    updateHud(0, 1, engine.lives);
    startLoop();
  }

  function onGameOver(score, stage) {
    stopLoop();
    const list = (scData.games && scData.games[activeGame]) || [];
    const top = list.length ? list[0].score : GAMES[activeGame].par;
    const isRecord = score > 0 && score >= top;
    if (isRecord) SFX.rickJingle(); else SFX.boom();
    const beatPar = score >= GAMES[activeGame].par;
    const parClue = beatPar ? ' · Archive § 114-B Key II: sum all three cabinets\u2019 Municipal Par.' : '';
    showOverlay({
      title: isRecord ? '🏆 NEW RECORD!' : 'GAME OVER',
      desc: (isRecord ? 'You beat the Schmeattle Municipal record! Claim your spot on the cabinet.' : `Reached Stage ${stage}. Post your score to the board:`) + parClue,
      score: Math.floor(score),
      stage,
      canSubmit: score > 0,
      playLabel: '▶ PLAY AGAIN',
    });
  }

  async function submitScore() {
    const form = root.querySelector('#rf-sc-form');
    const btn = root.querySelector('#rf-sc-save');
    const msg = root.querySelector('#rf-sc-msg');
    const name = root.querySelector('#rf-sc-name').value.trim() || 'NEIGHBOR';
    lsSet(LS_NAME, name);
    btn.disabled = true; btn.textContent = 'Verifying…';
    try {
      const score = +form.dataset.score, stage = +form.dataset.stage;
      const body = { game: activeGame, score, stage, name };
      const tkt = gameTicket;
      if (tkt && tkt.sig) {
        body.t = tkt.t; body.sig = tkt.sig;
        body.pow = await solvePow(`${tkt.t}:s${activeGame}:${tkt.sig}:${score}:`, tkt.bits || 16);
      }
      scData = await apiPostScore(body);
      gameTicket = null;
      renderScores();
      emitData('scores');
      msg.style.color = '#62ff7a';
      msg.textContent = 'Saved to the Schmeattle leaderboard!';
      btn.textContent = 'Saved ✓';
    } catch (e) {
      msg.style.color = '#ff8a80';
      msg.textContent = e.message || 'Could not save score.';
      btn.disabled = false; btn.textContent = 'Save';
    }
  }

  // =========================================================================
  // GAME 0: NEVER GONNA DROP (Neon CRT Brick-Breaker)
  // =========================================================================
  function makeBrickBreaker() {
    const W = 360, H = 440;
    const PATTERNS = [
      // Stage 1: Classic Pixel Microphone
      [
        '...GGGG...',
        '..GCCCCG..',
        '..GCCCCG..',
        '..GCCCCG..',
        '...GGGG...',
        '....MM....',
        '....MM....',
        '...BBBB...',
      ],
      // Stage 2: Schmeattle Seal
      [
        '..GGGGGG..',
        '.GNNNNNNG.',
        'GN.YYYY.NG',
        'GNYYYYYYNG',
        'GN.YYYY.NG',
        '.GNNNNNNG.',
        '..GGGGGG..',
      ],
      // Stage 3: Cassette Tape
      [
        'BBBBBBBBBB',
        'BCCCCCCCCB',
        'BC.G..G.CB',
        'BC.G..G.CB',
        'BCCCCCCCCB',
        'B..GGGG..B',
        'BBBBBBBBBB',
      ],
    ];
    const COL = { G: '#f3d16b', C: '#42e3ff', M: '#ff52d9', B: '#5e8bff', N: '#2b5ca8', Y: '#62ff7a' };
    const st = {
      score: 0, stage: 1, lives: 3, over: false,
      px: W / 2, pw: 74, wideT: 0, laserT: 0, fireCd: 0,
      balls: [], bricks: [], drops: [], lasers: [], sparks: [],
      spawnStage(n) {
        const pat = PATTERNS[(n - 1) % PATTERNS.length];
        this.bricks = [];
        const cols = pat[0].length, bw = 31, bh = 16, gap = 3;
        const ox = (W - (cols * (bw + gap) - gap)) / 2;
        for (let r = 0; r < pat.length; r++) for (let c = 0; c < cols; c++) {
          const ch = pat[r][c];
          if (ch === '.') continue;
          const hp = (ch === 'G' && n >= 2) ? 2 : 1;
          this.bricks.push({ x: ox + c * (bw + gap), y: 44 + r * (bh + gap), w: bw, h: bh, col: COL[ch] || '#42e3ff', hp, gold: ch === 'G' });
        }
        this.resetBall();
      },
      resetBall() {
        const spd = 235 + Math.min(110, (this.stage - 1) * 24);
        const ang = -Math.PI / 2 + (Math.random() - 0.5) * 0.7;
        this.balls = [{ x: this.px, y: H - 56, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, r: 6 }];
      },
      burst(x, y, col) {
        for (let i = 0; i < 6; i++) {
          const a = Math.random() * Math.PI * 2, s = 40 + Math.random() * 90;
          this.sparks.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 0.35, col });
        }
      },
      update(dt) {
        if (this.wideT > 0) this.wideT -= dt;
        if (this.laserT > 0) this.laserT -= dt;
        const targetW = this.wideT > 0 ? 116 : 74;
        this.pw += (targetW - this.pw) * Math.min(1, dt * 10);

        const move = (keys.ArrowRight || keys.KeyD ? 1 : 0) - (keys.ArrowLeft || keys.KeyA ? 1 : 0);
        if (move) { this.px += move * 330 * dt; pointerX = null; }
        else if (pointerX !== null) { this.px += (pointerX - this.px) * Math.min(1, dt * 28); }
        this.px = Math.max(this.pw / 2 + 4, Math.min(W - this.pw / 2 - 4, this.px));

        if (this.laserT > 0) {
          this.fireCd -= dt;
          if (this.fireCd <= 0) {
            this.fireCd = 0.28;
            this.lasers.push({ x: this.px - this.pw * 0.35, y: H - 44 }, { x: this.px + this.pw * 0.35, y: H - 44 });
            SFX.pew();
          }
        }
        for (let i = this.lasers.length - 1; i >= 0; i--) {
          const L = this.lasers[i]; L.y -= 440 * dt;
          if (L.y < 0) { this.lasers.splice(i, 1); continue; }
          for (let j = this.bricks.length - 1; j >= 0; j--) {
            const b = this.bricks[j];
            if (L.x >= b.x && L.x <= b.x + b.w && L.y >= b.y && L.y <= b.y + b.h) {
              this.lasers.splice(i, 1);
              this.hitBrick(j);
              break;
            }
          }
        }

        for (let bi = this.balls.length - 1; bi >= 0; bi--) {
          const b = this.balls[bi];
          b.x += b.vx * dt; b.y += b.vy * dt;
          if (b.x < b.r) { b.x = b.r; b.vx = Math.abs(b.vx); SFX.bounce(); }
          if (b.x > W - b.r) { b.x = W - b.r; b.vx = -Math.abs(b.vx); SFX.bounce(); }
          if (b.y < b.r) { b.y = b.r; b.vy = Math.abs(b.vy); SFX.bounce(); }
          // Paddle
          const py = H - 38;
          if (b.vy > 0 && b.y + b.r >= py && b.y - b.r <= py + 12 && Math.abs(b.x - this.px) <= this.pw / 2 + b.r) {
            const rel = Math.max(-1, Math.min(1, (b.x - this.px) / (this.pw / 2)));
            const spd = Math.min(410, Math.hypot(b.vx, b.vy) * 1.015);
            const ang = -Math.PI / 2 + rel * 1.05;
            b.vx = Math.cos(ang) * spd; b.vy = Math.sin(ang) * spd; b.y = py - b.r;
            SFX.bounce();
          }
          // Bricks
          for (let j = this.bricks.length - 1; j >= 0; j--) {
            const br = this.bricks[j];
            if (b.x + b.r > br.x && b.x - b.r < br.x + br.w && b.y + b.r > br.y && b.y - b.r < br.y + br.h) {
              const ox = Math.min(b.x + b.r - br.x, br.x + br.w - (b.x - b.r));
              const oy = Math.min(b.y + b.r - br.y, br.y + br.h - (b.y - b.r));
              if (ox < oy) b.vx = -b.vx; else b.vy = -b.vy;
              this.hitBrick(j);
              break;
            }
          }
          if (b.y > H + 16) this.balls.splice(bi, 1);
        }

        if (!this.balls.length) {
          this.lives--; SFX.boom();
          if (this.lives <= 0) this.over = true;
          else this.resetBall();
        }

        for (let i = this.drops.length - 1; i >= 0; i--) {
          const d = this.drops[i]; d.y += 135 * dt;
          if (d.y > H + 20) { this.drops.splice(i, 1); continue; }
          if (Math.abs(d.y - (H - 36)) < 18 && Math.abs(d.x - this.px) < this.pw / 2 + 12) {
            this.drops.splice(i, 1); SFX.power(); this.score += 150;
            if (d.kind === 'M' && this.balls.length) {
              const src = this.balls[0];
              for (const sgn of [-1, 1]) this.balls.push({ x: src.x, y: src.y, vx: src.vx * 0.7 + sgn * 120, vy: -Math.abs(src.vy || 240), r: 6 });
            } else if (d.kind === 'W') this.wideT = 10;
            else if (d.kind === 'L') this.laserT = 8;
          }
        }
        for (let i = this.sparks.length - 1; i >= 0; i--) {
          const s = this.sparks[i]; s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt;
          if (s.life <= 0) this.sparks.splice(i, 1);
        }
        if (!this.bricks.length) {
          this.stage++; this.score += 500; SFX.goal();
          this.spawnStage(this.stage);
        }
      },
      hitBrick(idx) {
        const br = this.bricks[idx];
        br.hp--;
        if (br.hp <= 0) {
          this.bricks.splice(idx, 1);
          this.score += br.gold ? 100 : 50;
          this.burst(br.x + br.w / 2, br.y + br.h / 2, br.col);
          SFX.brick(idx);
          if (br.gold && Math.random() < 0.45) {
            const kinds = ['M', 'W', 'L'];
            this.drops.push({ x: br.x + br.w / 2, y: br.y + br.h / 2, kind: kinds[Math.floor(Math.random() * 3)] });
          }
        } else {
          this.score += 25; SFX.bounce();
        }
      },
      draw(c) {
        c.fillStyle = '#050b14'; c.fillRect(0, 0, W, H);
        c.strokeStyle = '#0d2038'; c.lineWidth = 1;
        for (let y = 0; y < H; y += 28) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
        for (const br of this.bricks) {
          c.fillStyle = br.col; c.fillRect(br.x, br.y, br.w, br.h);
          c.fillStyle = 'rgba(255,255,255,.28)'; c.fillRect(br.x, br.y, br.w, 3);
          if (br.hp > 1) { c.strokeStyle = '#fff'; c.lineWidth = 1.5; c.strokeRect(br.x + 1, br.y + 1, br.w - 2, br.h - 2); }
        }
        for (const d of this.drops) {
          c.fillStyle = d.kind === 'M' ? '#ff52d9' : d.kind === 'W' ? '#42e3ff' : '#f3d16b';
          c.beginPath(); rrect(c, d.x - 12, d.y - 8, 24, 16, 6); c.fill();
          c.fillStyle = '#09111f'; c.font = '700 10px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle';
          c.fillText(d.kind, d.x, d.y + 1);
        }
        c.fillStyle = '#ff52d9';
        for (const L of this.lasers) c.fillRect(L.x - 1.5, L.y - 8, 3, 12);
        // Paddle
        c.fillStyle = this.laserT > 0 ? '#ff52d9' : '#c9a227';
        c.beginPath(); rrect(c, this.px - this.pw / 2, H - 38, this.pw, 12, 6); c.fill();
        c.fillStyle = '#fff4c2'; c.fillRect(this.px - this.pw / 2 + 8, H - 36, this.pw - 16, 3);
        // Balls
        for (const b of this.balls) {
          c.fillStyle = '#fff'; c.beginPath(); c.arc(b.x, b.y, b.r, 0, Math.PI * 2); c.fill();
          c.fillStyle = '#42e3ff'; c.beginPath(); c.arc(b.x - 1.5, b.y - 1.5, 2.5, 0, Math.PI * 2); c.fill();
        }
        for (const s of this.sparks) {
          c.globalAlpha = Math.max(0, s.life * 2.5); c.fillStyle = s.col; c.fillRect(s.x, s.y, 3, 3);
        }
        c.globalAlpha = 1;
      },
    };
    st.spawnStage(1);
    return st;
  }

  // =========================================================================
  // GAME 1: SCHMEATTLE CROSSING (Frogger / Crossy Lane-Dodger)
  // =========================================================================
  function makeCrossing() {
    const W = 360, H = 440, COLS = 9, ROWS = 11, CW = 40, RH = 40;
    const GOAL_COLS = [1, 4, 7];
    const st = {
      score: 0, stage: 1, lives: 3, over: false,
      px: 4 * CW + 20, row: 10, maxRow: 10,
      goals: [false, false, false], lanes: [],
      buildLanes() {
        const sp = 1 + (this.stage - 1) * 0.22;
        this.lanes = [
          null, // row 0: goal booths
          { kind: 'log', dir: 1, spd: 62 * sp, len: 92, gap: 170, col: '#8d5b34', items: [20, 190] },
          { kind: 'log', dir: -1, spd: 82 * sp, len: 74, gap: 155, col: '#2b5ca8', items: [60, 215] },
          { kind: 'log', dir: 1, spd: 70 * sp, len: 104, gap: 185, col: '#8d5b34', items: [10, 195] },
          { kind: 'log', dir: -1, spd: 58 * sp, len: 86, gap: 165, col: '#2b5ca8', items: [80, 245] },
          null, // row 5: safe civic plaza median
          { kind: 'car', dir: -1, spd: 112 * sp, len: 56, col: '#e0a93b', label: 'SWEEPER', items: [40, 220] },
          { kind: 'car', dir: 1, spd: 95 * sp, len: 42, col: '#ff52d9', label: 'CRT', items: [0, 145, 290] },
          { kind: 'car', dir: -1, spd: 130 * sp, len: 70, col: '#42e3ff', label: 'BUS', items: [110, 290] },
          { kind: 'car', dir: 1, spd: 82 * sp, len: 46, col: '#ff7066', label: '302', items: [20, 190] },
          null, // row 10: start sidewalk
        ];
      },
      resetPlayer() { this.px = 4 * CW + 20; this.row = 10; this.maxRow = 10; },
      hop(dir) {
        if (this.over) return;
        SFX.hop();
        if (dir === 'up') {
          this.row = Math.max(0, this.row - 1);
          if (this.row < this.maxRow) { this.score += 20; this.maxRow = this.row; }
        } else if (dir === 'down') this.row = Math.min(10, this.row + 1);
        else if (dir === 'left') this.px = Math.max(20, this.px - CW);
        else if (dir === 'right') this.px = Math.min(W - 20, this.px + CW);
        if (this.row === 0) {
          let hit = -1;
          for (let i = 0; i < GOAL_COLS.length; i++)
            if (!this.goals[i] && Math.abs(this.px - (GOAL_COLS[i] * CW + 20)) < 28) { hit = i; break; }
          if (hit >= 0) {
            this.goals[hit] = true; this.score += 250; SFX.goal();
            if (this.goals.every(Boolean)) {
              this.stage++; this.score += 500; this.goals = [false, false, false]; this.buildLanes();
            }
            this.resetPlayer();
          } else {
            this.die();
          }
        }
      },
      onDir(d) { this.hop(d); },
      onSwipe(d) { this.hop(d); },
      onKeyDown(code) {
        if (code === 'ArrowUp' || code === 'KeyW') this.hop('up');
        else if (code === 'ArrowDown' || code === 'KeyS') this.hop('down');
        else if (code === 'ArrowLeft' || code === 'KeyA') this.hop('left');
        else if (code === 'ArrowRight' || code === 'KeyD') this.hop('right');
      },
      die() {
        this.lives--; SFX.boom();
        if (this.lives <= 0) this.over = true;
        else this.resetPlayer();
      },
      update(dt) {
        for (const ln of this.lanes) {
          if (!ln) continue;
          for (let i = 0; i < ln.items.length; i++) {
            ln.items[i] += ln.dir * ln.spd * dt;
            if (ln.dir > 0 && ln.items[i] > W + 20) ln.items[i] = -ln.len - 20;
            if (ln.dir < 0 && ln.items[i] + ln.len < -20) ln.items[i] = W + 20;
          }
        }
        const ln = this.lanes[this.row];
        if (!ln) return;
        if (ln.kind === 'car') {
          for (const x of ln.items)
            if (this.px + 12 > x && this.px - 12 < x + ln.len) { this.die(); return; }
        } else if (ln.kind === 'log') {
          let onLog = false;
          for (const x of ln.items)
            if (this.px >= x - 6 && this.px <= x + ln.len + 6) { onLog = true; break; }
          if (!onLog) { this.die(); return; }
          this.px += ln.dir * ln.spd * dt;
          if (this.px < 8 || this.px > W - 8) this.die();
        }
      },
      draw(c) {
        // Zones
        c.fillStyle = '#0c233c'; c.fillRect(0, 0, W, RH); // goal bank
        c.fillStyle = '#072b4d'; c.fillRect(0, RH, W, RH * 4); // river
        c.fillStyle = '#263a2c'; c.fillRect(0, RH * 5, W, RH); // median
        c.fillStyle = '#1b2029'; c.fillRect(0, RH * 6, W, RH * 4); // Main St.
        c.fillStyle = '#2b3647'; c.fillRect(0, RH * 10, W, RH); // start sidewalk
        // Road dashes
        c.strokeStyle = '#c9a22766'; c.setLineDash([12, 12]); c.lineWidth = 2;
        for (let r = 7; r <= 9; r++) { c.beginPath(); c.moveTo(0, r * RH); c.lineTo(W, r * RH); c.stroke(); }
        c.setLineDash([]);
        // Goal booths ("50 Mbps")
        for (let i = 0; i < GOAL_COLS.length; i++) {
          const gx = GOAL_COLS[i] * CW + 4;
          c.fillStyle = this.goals[i] ? '#2f8c54' : '#133763';
          c.strokeStyle = this.goals[i] ? '#62ff7a' : '#c9a227'; c.lineWidth = 2;
          c.beginPath(); rrect(c, gx, 4, 32, 32, 6); c.fill(); c.stroke();
          c.fillStyle = '#fff'; c.font = '700 11px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle';
          c.fillText(this.goals[i] ? '🎵' : '📶', gx + 16, 20);
        }
        // Lanes
        for (let r = 1; r < ROWS - 1; r++) {
          const ln = this.lanes[r];
          if (!ln) continue;
          const y = r * RH + 6;
          for (const x of ln.items) {
            c.fillStyle = ln.col;
            c.beginPath(); rrect(c, x, y, ln.len, 28, ln.kind === 'log' ? 10 : 5); c.fill();
            if (ln.kind === 'car') {
              c.fillStyle = '#09111f'; c.font = '700 9px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle';
              c.fillText(ln.label, x + ln.len / 2, y + 14);
            } else {
              c.fillStyle = '#ffffff44'; c.fillRect(x + 8, y + 6, ln.len - 16, 4);
            }
          }
        }
        // Player (Schmeattle Wi-Fi seeker)
        const py = this.row * RH + 20;
        c.fillStyle = '#f3d16b'; c.beginPath(); c.arc(this.px, py, 13, 0, Math.PI * 2); c.fill();
        c.strokeStyle = '#0d2a4f'; c.lineWidth = 2; c.stroke();
        c.fillStyle = '#0d2a4f'; c.fillRect(this.px - 5, py - 4, 3, 4); c.fillRect(this.px + 2, py - 4, 3, 4);
      },
    };
    st.buildLanes();
    return st;
  }

  // =========================================================================
  // GAME 2: DEPT. OF IT DEFENDER (Galaga / Invaders Shmup)
  // =========================================================================
  function makeDefender() {
    const W = 360, H = 440;
    const st = {
      score: 0, stage: 1, lives: 3, over: false,
      px: W / 2, fireCd: 0, boostCd: 0, dir: 1, dropCd: 0,
      bullets: [], eBullets: [], enemies: [], shields: [], sparks: [],
      spawnWave(n) {
        this.enemies = [];
        const rows = 4, cols = 7;
        for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
          const kind = r === 0 ? 'CRT' : r === 1 ? 'POP' : '302';
          this.enemies.push({
            x: 42 + c * 44, y: 52 + r * 34, w: 30, h: 20, kind,
            hp: r === 0 && n >= 2 ? 2 : 1,
            col: r === 0 ? '#ff52d9' : r === 1 ? '#f3d16b' : '#42e3ff',
          });
        }
        if (n === 1) {
          this.shields = [68, 180, 292].map(x => ({ x: x - 26, y: H - 96, w: 52, h: 14, hp: 5 }));
        }
      },
      shoot(boost = false) {
        if (boost) {
          if (this.boostCd > 0) return;
          this.boostCd = 0.7;
          for (const dx of [-10, 0, 10]) this.bullets.push({ x: this.px + dx, y: H - 52, vy: -440 });
          SFX.power();
        } else {
          if (this.fireCd > 0) return;
          this.fireCd = 0.22;
          this.bullets.push({ x: this.px, y: H - 52, vy: -420 });
          SFX.pew();
        }
      },
      onKeyDown(code) { if (code === 'Space') this.shoot(true); },
      onTapDown() { this.shoot(true); },
      update(dt) {
        if (this.fireCd > 0) this.fireCd -= dt;
        if (this.boostCd > 0) this.boostCd -= dt;
        const move = (keys.ArrowRight || keys.KeyD ? 1 : 0) - (keys.ArrowLeft || keys.KeyA ? 1 : 0);
        if (move) { this.px += move * 260 * dt; pointerX = null; }
        else if (pointerX !== null) { this.px += (pointerX - this.px) * Math.min(1, dt * 22); }
        this.px = Math.max(20, Math.min(W - 20, this.px));
        if (pointerDown || keys.ArrowUp || keys.KeyW || keys.Space) this.shoot(false);

        // Enemy formation march
        const spd = (34 + (28 - this.enemies.length) * 2.2) * (1 + (this.stage - 1) * 0.18);
        let edge = false;
        for (const e of this.enemies) {
          e.x += this.dir * spd * dt;
          if ((this.dir > 0 && e.x + e.w / 2 > W - 12) || (this.dir < 0 && e.x - e.w / 2 < 12)) edge = true;
        }
        if (edge) {
          this.dir = -this.dir;
          for (const e of this.enemies) {
            e.y += 14;
            if (e.y + e.h / 2 >= H - 56) { this.over = true; return; }
          }
        }
        // Enemy fire
        this.dropCd -= dt;
        if (this.dropCd <= 0 && this.enemies.length) {
          this.dropCd = Math.max(0.35, 1.1 - this.stage * 0.1);
          const shooter = this.enemies[Math.floor(Math.random() * this.enemies.length)];
          this.eBullets.push({ x: shooter.x, y: shooter.y + 12, vy: 185 + this.stage * 18 });
        }
        // Player bullets
        for (let i = this.bullets.length - 1; i >= 0; i--) {
          const b = this.bullets[i]; b.y += b.vy * dt;
          if (b.y < 0) { this.bullets.splice(i, 1); continue; }
          for (let j = this.enemies.length - 1; j >= 0; j--) {
            const e = this.enemies[j];
            if (Math.abs(b.x - e.x) < e.w / 2 + 3 && Math.abs(b.y - e.y) < e.h / 2 + 4) {
              this.bullets.splice(i, 1);
              e.hp--;
              if (e.hp <= 0) {
                this.enemies.splice(j, 1);
                this.score += e.kind === 'CRT' ? 150 : e.kind === 'POP' ? 100 : 60;
                SFX.brick(j);
                for (let k = 0; k < 5; k++) this.sparks.push({ x: e.x, y: e.y, vx: (Math.random() - 0.5) * 140, vy: (Math.random() - 0.5) * 140, life: 0.3, col: e.col });
              } else SFX.bounce();
              break;
            }
          }
        }
        // Enemy bullets
        for (let i = this.eBullets.length - 1; i >= 0; i--) {
          const b = this.eBullets[i]; b.y += b.vy * dt;
          if (b.y > H) { this.eBullets.splice(i, 1); continue; }
          let hitShield = false;
          for (const s of this.shields) {
            if (s.hp > 0 && b.x >= s.x && b.x <= s.x + s.w && b.y >= s.y && b.y <= s.y + s.h) {
              s.hp--; this.eBullets.splice(i, 1); hitShield = true; SFX.bounce(); break;
            }
          }
          if (hitShield) continue;
          if (Math.abs(b.x - this.px) < 16 && Math.abs(b.y - (H - 36)) < 14) {
            this.eBullets.splice(i, 1); this.lives--; SFX.boom();
            if (this.lives <= 0) this.over = true;
          }
        }
        for (let i = this.sparks.length - 1; i >= 0; i--) {
          const s = this.sparks[i]; s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt;
          if (s.life <= 0) this.sparks.splice(i, 1);
        }
        if (!this.enemies.length) {
          this.stage++; this.score += 500; SFX.goal();
          this.spawnWave(this.stage);
        }
      },
      draw(c) {
        c.fillStyle = '#050b14'; c.fillRect(0, 0, W, H);
        // Starfield
        c.fillStyle = '#33537d';
        for (let i = 0; i < 24; i++) c.fillRect((i * 53) % W, ((i * 97 + Math.floor(performance.now() / 40)) % H), 2, 2);
        // Firewalls
        for (const s of this.shields) {
          if (s.hp <= 0) continue;
          c.fillStyle = `rgba(98,255,122,${0.25 + s.hp * 0.15})`;
          c.beginPath(); rrect(c, s.x, s.y, s.w, s.h, 4); c.fill();
        }
        // Enemies
        c.font = '700 9px ui-monospace,monospace'; c.textAlign = 'center'; c.textBaseline = 'middle';
        for (const e of this.enemies) {
          c.fillStyle = e.col;
          c.beginPath(); rrect(c, e.x - e.w / 2, e.y - e.h / 2, e.w, e.h, 4); c.fill();
          c.fillStyle = '#07111f'; c.fillText(e.kind, e.x, e.y + 0.5);
        }
        // Bullets
        c.fillStyle = '#62ff7a';
        for (const b of this.bullets) c.fillRect(b.x - 1.5, b.y - 8, 3, 12);
        c.fillStyle = '#ff6b6b';
        for (const b of this.eBullets) c.fillText('♪', b.x, b.y);
        // Router ship
        c.fillStyle = '#c9a227';
        c.beginPath();
        c.moveTo(this.px, H - 52); c.lineTo(this.px - 16, H - 28); c.lineTo(this.px + 16, H - 28); c.closePath(); c.fill();
        c.fillStyle = '#42e3ff'; c.fillRect(this.px - 3, H - 40, 6, 6);
        for (const s of this.sparks) {
          c.globalAlpha = Math.max(0, s.life * 3); c.fillStyle = s.col; c.fillRect(s.x, s.y, 3, 3);
        }
        c.globalAlpha = 1;
      },
    };
    st.spawnWave(1);
    return st;
  }

  // ---- Render High Scores & Guestbook
  function renderScores() {
    if (!root) return;
    const g = GAMES[activeGame];
    const list = (scData.games && scData.games[activeGame]) || [];
    root.querySelector('#rf-lb-title').textContent = g.name + ' · Top 10';
    root.querySelector('#rf-lb-par').textContent = 'Municipal Par ' + g.par.toLocaleString();
    const box = root.querySelector('#rf-lb-list');
    box.innerHTML = '';
    if (!list.length) {
      const em = document.createElement('div');
      em.className = 'rf-empty';
      em.textContent = `No scores yet on ${g.name}. Beat Municipal Par (${g.par.toLocaleString()})!`;
      box.appendChild(em);
      return;
    }
    list.forEach((row, idx) => {
      const el = document.createElement('div');
      el.className = 'rf-lb-row';
      const rk = document.createElement('span');
      rk.className = 'rf-rk' + (idx < 3 ? ' top' : '');
      rk.textContent = '#' + (idx + 1);
      const av = document.createElement('span');
      av.innerHTML = avatarSvg(row.dev, 24);
      const nm = document.createElement('span');
      nm.className = 'rf-lb-nm';
      nm.textContent = row.name || 'NEIGHBOR';
      if (scData.me && row.dev === scData.me) {
        const you = document.createElement('span'); you.className = 'rf-you'; you.textContent = 'YOU'; nm.appendChild(you);
      }
      const st = document.createElement('span');
      st.className = 'rf-lb-st';
      st.textContent = 'Stg ' + (row.stage || 1);
      const sc = document.createElement('span');
      sc.className = 'rf-lb-sc';
      sc.textContent = Number(row.score || 0).toLocaleString();
      el.append(rk, av, nm, st, sc);
      box.appendChild(el);
    });
  }

  function renderGuestbook() {
    if (!root) return;
    const entries = gbData.entries || [];
    root.querySelector('#rf-gb-total').textContent = gbData.total ? `· ${gbData.total} signed` : '';
    const box = root.querySelector('#rf-gb-list');
    box.innerHTML = '';
    if (!entries.length) {
      const em = document.createElement('div');
      em.className = 'rf-empty';
      em.textContent = 'The ledger is freshly opened. Be the first neighbor to sign!';
      box.appendChild(em);
      return;
    }
    for (const e of entries) {
      const card = document.createElement('div');
      card.className = 'rf-entry';
      const av = document.createElement('div');
      av.innerHTML = avatarSvg(e.dev, 34);
      const body = document.createElement('div');
      body.className = 'rf-entry-body';
      const hdr = document.createElement('div');
      hdr.className = 'rf-entry-hdr';
      const nm = document.createElement('span');
      nm.className = 'rf-entry-nm';
      nm.textContent = e.name || 'Neighbor';
      if (gbData.me && e.dev === gbData.me) {
        const you = document.createElement('span'); you.className = 'rf-you'; you.textContent = 'YOU'; nm.appendChild(you);
      }
      const m = MOODS[e.mood] || MOODS[0];
      const pill = document.createElement('span');
      pill.className = 'rf-pill';
      pill.textContent = m.label;
      pill.style.background = m.bg; pill.style.color = m.fg; pill.style.borderColor = m.bd;
      const tm = document.createElement('span');
      tm.className = 'rf-entry-t';
      tm.textContent = agoTxt(e.agoMs);
      hdr.append(nm, pill, tm);
      const msg = document.createElement('div');
      msg.className = 'rf-entry-msg';
      msg.textContent = e.msg || '';
      body.append(hdr, msg);
      card.append(av, body);
      box.appendChild(card);
    }
  }

  async function refreshGuestbook() {
    gbData = await apiGetGuestbook();
    renderGuestbook();
    emitData('guestbook');
    return gbData;
  }

  async function refreshScores() {
    scData = await apiGetScores();
    renderScores();
    emitData('scores');
    return scData;
  }

  async function submitGuestbook() {
    const err = root.querySelector('#rf-gb-err');
    const btn = root.querySelector('#rf-gb-submit');
    const nameEl = root.querySelector('#rf-gb-name');
    const msgEl = root.querySelector('#rf-gb-msg');
    const name = nameEl.value.trim() || 'Neighbor';
    const msg = msgEl.value.trim();
    err.textContent = '';
    if (!msg) { err.textContent = 'Write a note before signing.'; msgEl.focus(); return; }
    lsSet(LS_NAME, name);
    btn.disabled = true; btn.textContent = 'Signing…';
    try {
      const body = { name, msg, mood: selectedMood };
      const tkt = gbTicket || await fetchTicket('gb');
      if (tkt && tkt.sig) {
        body.t = tkt.t; body.sig = tkt.sig;
        body.pow = await solvePow(`${tkt.t}:gb:${tkt.sig}:`, tkt.bits || 16);
      }
      gbData = await apiPostGuestbook(body);
      gbTicket = null;
      fetchTicket('gb').then(t => { if (t) gbTicket = t; });
      msgEl.value = '';
      root.querySelector('#rf-gb-chars').textContent = '0';
      renderGuestbook();
      emitData('guestbook');
      SFX.power();
    } catch (e) {
      if (e && e.httpStatus === 400 && /ticket/i.test(e.message || '')) {
        gbTicket = null; fetchTicket('gb').then(t => { if (t) gbTicket = t; });
      }
      err.textContent = e.message || 'Could not sign right now.';
    } finally {
      btn.disabled = false; btn.textContent = '✍️ Sign the Ledger';
    }
  }

  function open(tab = 'arcade', opts = {}) {
    buildShell(false);
    openState = true;
    root.classList.add('open');
    if (typeof opts.game === 'number') selectGame(opts.game);
    setTab(tab);
  }

  function close() {
    if (!root || pageMode) return;
    openState = false;
    stopLoop();
    keys = Object.create(null); pointerDown = false;
    root.classList.remove('open');
    emitState();
  }

  function mountPage(tab = 'arcade') {
    buildShell(true);
    openState = true;
    const p = new URLSearchParams(location.search);
    if (p.has('game')) selectGame(+p.get('game'));
    if (p.get('tab') === 'vault') tab = 'vault';
    setTab(tab);
  }

  async function fetchSummary() {
    const [guestbook, scores] = await Promise.all([apiGetGuestbook(), apiGetScores()]);
    gbData = guestbook; scData = scores;
    if (root) { renderGuestbook(); renderScores(); }
    return { guestbook, scores };
  }

  window.RickFun = {
    GAMES, MOODS, avatar: avatarSvg,
    open, close, mountPage, fetchSummary, refreshGuestbook, refreshScores,
    isOpen: () => openState,
    onStateChange: fn => stateListeners.push(fn),
    onDataChange: fn => dataListeners.push(fn),
  };
})();
