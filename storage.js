'use strict';
// ══════════════════════════════════════════════════════
// STORAGE — cloud (window.storage) + localStorage + Gist
// ══════════════════════════════════════════════════════

const CLOUD_PFX = 'am6:';
const LOCAL_PFX = 'am6_';
const GIST_FNAME = 'ammortec_db.json';

// ── cache in-memory ──
const _mem = {};

function hasCloud(){ return typeof window.storage !== 'undefined' && window.storage !== null }
function gistToken(){ return localStorage.getItem('am6_gist_tok') || '' }
function gistId(){ return localStorage.getItem('am6_gist_id') || '' }
function setGistToken(t){ localStorage.setItem('am6_gist_tok', t.trim()) }
function setGistId(id){ localStorage.setItem('am6_gist_id', id) }

// ── lettura ──
async function cloudGet(key){
  if(_mem[key] !== undefined) return _mem[key];
  try {
    if(hasCloud()){
      const r = await window.storage.get(CLOUD_PFX + key, true);
      const v = r ? JSON.parse(r.value) : null;
      _mem[key] = v; return v;
    }
  } catch(e){}
  try {
    const v = localStorage.getItem(LOCAL_PFX + key);
    const p = v ? JSON.parse(v) : null;
    _mem[key] = p; return p;
  } catch { return null }
}

// ── scrittura locale ──
async function cloudSet(key, val){
  _mem[key] = val;
  const j = JSON.stringify(val);
  try { if(hasCloud()){ await window.storage.set(CLOUD_PFX + key, j, true); return } } catch(e){}
  try { localStorage.setItem(LOCAL_PFX + key, j) } catch(e){}
}

// ══ Gist API ══
async function gistSaveAll(DB){
  const token = gistToken(); if(!token) return false;
  const payload = JSON.stringify({ version:6, saved: new Date().toISOString(), ...DB }, null, 2);
  const id = gistId();
  try {
    const resp = await fetch(
      id ? `https://api.github.com/gists/${id}` : 'https://api.github.com/gists',
      { method: id ? 'PATCH' : 'POST',
        headers: { 'Authorization': 'token ' + token, 'Content-Type': 'application/json' },
        body: JSON.stringify({ description:'Ammortec DB', public:false,
          files:{ [GIST_FNAME]:{ content: payload } } }) }
    );
    if(!resp.ok) return false;
    const data = await resp.json();
    if(!id) setGistId(data.id);
    return true;
  } catch(e){ return false }
}

async function gistLoad(){
  const token = gistToken(), id = gistId();
  if(!token || !id) return null;
  try {
    const resp = await fetch(`https://api.github.com/gists/${id}`,
      { headers:{ 'Authorization': 'token ' + token } });
    if(!resp.ok) return null;
    const data = await resp.json();
    const raw = data.files?.[GIST_FNAME]?.content;
    return raw ? JSON.parse(raw) : null;
  } catch { return null }
}

async function gistFindExisting(){
  const token = gistToken(); if(!token) return null;
  try {
    const resp = await fetch('https://api.github.com/gists',
      { headers:{ 'Authorization': 'token ' + token } });
    if(!resp.ok) return null;
    const list = await resp.json();
    const found = list.find(g => g.files && g.files[GIST_FNAME]);
    if(found){ setGistId(found.id); return found.id; }
  } catch {}
  return null;
}

// ── sync status UI ──
function showSync(mode){
  const dot = document.getElementById('sync-dot');
  const lbl = document.getElementById('sync-lbl');
  if(!dot) return;
  const col = mode === 'save' ? 'var(--gold)' : 'var(--blue)';
  dot.style.background = col; dot.style.boxShadow = `0 0 7px ${col}`;
  if(lbl) lbl.textContent = mode === 'save' ? 'salvo…' : 'carico…';
}
function hideSync(isGist){
  const dot = document.getElementById('sync-dot');
  const lbl = document.getElementById('sync-lbl');
  if(!dot) return;
  dot.style.background = 'var(--green)'; dot.style.boxShadow = '0 0 6px var(--green)';
  if(lbl) lbl.textContent = isGist ? 'Gist ✓' : hasCloud() ? 'cloud ✓' : 'locale';
  clearTimeout(dot._ht);
  dot._ht = setTimeout(() => { dot.style.boxShadow = 'none' }, 2500);
}

// ── debounce gist save ──
let _gistTimer = null;
function scheduleGistSave(DB){
  if(!gistToken()) return;
  clearTimeout(_gistTimer);
  _gistTimer = setTimeout(async () => {
    showSync('save');
    const ok = await gistSaveAll(DB);
    hideSync(true);
    const lbl = document.getElementById('sync-lbl');
    if(lbl) lbl.textContent = ok ? 'Gist ✓' : '⚠ Gist err';
  }, 2000);
}
