'use strict';
// ══════════════════════════════════════════════════════
// SIM.JS — Simulatore sospensioni Ammortec v7
// Tab: BVc | MVc | MVr | Sommario
// ══════════════════════════════════════════════════════

// ── Dati di riferimento KTM 450 EXC-F MVr (restackor.csv) ──
const REF = [[0.01354,4.767,6.958],[0.05350,6.618,6.998],[0.10519,10.781,7.118],[0.14797,16.100,7.317],[0.21797,25.377,7.596],[0.29120,35.380,7.954],[0.36428,46.194,8.392],[0.45108,57.779,8.908],[0.55155,70.047,9.503],[0.66575,82.983,10.175],[0.79356,96.455,10.925],[0.93503,110.428,11.752],[1.08954,124.416,12.653],[1.25716,138.341,13.630],[1.43782,152.052,14.682],[1.61618,165.944,15.804],[1.83779,177.999,16.996],[2.05753,190.400,18.263],[2.29046,202.333,19.594],[2.53742,214.514,20.992],[2.79760,226.164,20.992],[3.07117,237.395,20.992],[3.36008,250.077,20.992],[3.66273,262.692,20.992],[3.98093,277.072,20.992],[4.31537,294.062,20.992],[4.66795,315.908,20.992],[5.04584,351.258,20.992],[5.43768,388.169,20.992],[5.84430,426.409,20.992],[6.26742,469.069,20.992],[6.70586,515.226,20.992],[7.15976,565.340,20.992],[7.63026,621.390,20.992],[8.11670,682.827,20.992],[8.61522,749.982,20.992],[9.13686,822.452,20.992],[9.67115,902.399,20.992],[10.21961,985.986,20.992],[11.11339,1130.821,20.992]];
const REF_P = { drod:12,dvalve:34,rport:6,dport:7,wport:6.5,nport:3,kshim:0.04386,Ableed:6.958e-6,cst40:14,sg:0.85 };

const OIL_PRESETS = {
  m5:  { cst40:14,  cst100:5.6, sg:.850, nome:'Motul 5W' },
  m25: { cst40:9,   cst100:3.5, sg:.840, nome:'Motul 2.5W' },
  br5: { cst40:18,  cst100:6.0, sg:.860, nome:'Bel-Ray 5W' },
  wp5: { cst40:15,  cst100:5.8, sg:.852, nome:'WP 5W' },
  sl25:{ cst40:8.5, cst100:3.2, sg:.843, nome:'Silkolene 2.5W' },
};

const PISTONI = [
  {brand:'WP',   model:'XPLOR 48', type:'BVc', drod:16, dvalve:50, rport:10.5, dport:11, wport:17.5, nport:4},
  {brand:'WP',   model:'XPLOR 48', type:'MVc', drod:12, dvalve:40, rport:8,    dport:9,  wport:14,   nport:4},
  {brand:'WP',   model:'XPLOR 48', type:'MVr', drod:12, dvalve:40, rport:8,    dport:9,  wport:14,   nport:4},
  {brand:'WP',   model:'XACT Shock',type:'MVc',drod:12, dvalve:34, rport:6,    dport:7,  wport:12,   nport:3},
  {brand:'WP',   model:'XACT Shock',type:'MVr',drod:12, dvalve:34, rport:6,    dport:7,  wport:12,   nport:3},
  {brand:'KTM',  model:'450 EXC-F',type:'MVr', drod:12, dvalve:34, rport:6,    dport:7,  wport:6.5,  nport:3},
  {brand:'Fox',  model:'36 Factory',type:'BVc', drod:16, dvalve:50, rport:10,   dport:10, wport:16,   nport:4},
  {brand:'Fox',  model:'36 Factory',type:'MVr', drod:14, dvalve:46, rport:9,    dport:9,  wport:15,   nport:4},
  {brand:'Fox',  model:'Float X2',  type:'MVc', drod:12, dvalve:32, rport:6,    dport:7,  wport:11,   nport:4},
  {brand:'Fox',  model:'Float X2',  type:'MVr', drod:12, dvalve:32, rport:6,    dport:7,  wport:11,   nport:4},
  {brand:'Ohlins',model:'FGRT 200', type:'MVr', drod:14, dvalve:40, rport:8,    dport:9,  wport:14,   nport:4},
  {brand:'Ohlins',model:'FGRT 200', type:'MVc', drod:14, dvalve:40, rport:8,    dport:9,  wport:14,   nport:4},
  {brand:'Rock', model:'Lyrik',     type:'BVc', drod:16, dvalve:48, rport:9,    dport:10, wport:15,   nport:4},
  {brand:'Rock', model:'Super Deluxe',type:'MVr',drod:10,dvalve:30, rport:5,    dport:6,  wport:10,   nport:3},
  {brand:'KYB',  model:'PSF 48',    type:'BVc', drod:16, dvalve:48, rport:10,   dport:11, wport:17,   nport:4},
  {brand:'KYB',  model:'SSS 48',    type:'MVr', drod:12, dvalve:40, rport:8,    dport:9,  wport:14,   nport:4},
  {brand:'Showa',model:'SFF Air',   type:'BVc', drod:14, dvalve:46, rport:9,    dport:10, wport:16,   nport:4},
  {brand:'Showa',model:'SFF-BP',    type:'MVr', drod:12, dvalve:38, rport:7,    dport:8,  wport:13,   nport:4},
  {brand:'Honda',model:'CRF450',    type:'BVc', drod:16, dvalve:46, rport:9,    dport:8,  wport:10,   nport:4},
];

// ── Stato simulatore ──
const SIM = {
  vehType: 'moto_f',   // moto_f | moto_m | mtb_f | mtb_m
  activeTab: 'bvc',    // bvc | mvc | mvr | all
  geom: {
    bvc: { drod:16, dvalve:50, rport:10.5, dport:11, wport:17.5, nport:4 },
    mvc: { drod:12, dvalve:34, rport:6,    dport:7,  wport:12,   nport:3 },
    mvr: { drod:12, dvalve:34, rport:6,    dport:7,  wport:12,   nport:3 },
  },
  shims: { bvc:[], mvc:[], mvr:[] },
  regs: {
    lsc_n:10, lsc_max:20, lsc_db:4.5,
    hsc_pre:0, hsc_d:0, hsc_k:0,
    lsr_n:10, lsr_max:20, lsr_db:4.5,
    hsr_n:0,  hsr_max:10, hsr_db:0,
  },
  oil: { cst40:14, cst100:5.6, sg:.85, toil:50 },
  press: {
    // forcella
    fork_type: 'air',   // air | ics
    fork_air_psi: 0,    // pressione camera aria (psig)
    ics_k: 2.25, ics_p0: 0,
    // mono
    mono_type: 'bladder', // bladder | remote
    bladder_psi: 180, bladder_len: 100,
    remote_psi: 180,
  },
  umax: 10,
  quality: 'std',
  dual: false,
  geomDx: { drod:12, dvalve:34, rport:6, dport:7, wport:12, nport:3 },
  shimsDx: [],
  results: { bvc:null, mvc:null, mvr:null },
  baseline: { bvc:null, mvc:null, mvr:null },
  lastVelU: 3,
  calcTimer: null,
};

const DEF_SHIMS = () => ([
  {raw:'2x28',d:28,t:.10,n:2,id_int:6},{raw:'3x26',d:26,t:.10,n:3,id_int:6},
  {raw:'24',d:24,t:.10,n:1,id_int:6},{raw:'22',d:22,t:.10,n:1,id_int:6},
  {raw:'20',d:20,t:.10,n:1,id_int:6},{raw:'18',d:18,t:.10,n:1,id_int:6},
  {raw:'16',d:16,t:.10,n:1,id_int:6},{raw:'2x18',d:18,t:.40,n:2,id_int:6},
  {raw:'9',d:9,t:.30,n:1,id_int:6},{raw:'4x9',d:9,t:4.60,n:4,id_int:6},
]);

// ════════════════════════════════════════════════════
// FISICA
// ════════════════════════════════════════════════════
function oilMu(cst40, cst100, sg, T){
  const T1=313.15, T2=373.15;
  const B = Math.log(cst40/cst100) / (1/T1 - 1/T2);
  const A = Math.log(cst40) - B/T1;
  const nu = Math.exp(A + B/(T+273.15)) * 1e-6;
  return { mu: nu*sg*1000, rho: sg*1000 };
}

function bleedArea(n, max, db){
  if(db<=0 || max<=0) return 0;
  const ds=db*1e-3, dt=ds*.5;
  const Awo = Math.PI/4*(ds*ds - dt*dt)*1e6;
  const Ab = Awo*.167;
  return (Ab + (Awo-Ab)*Math.min(1,n/max)) * 1e-6;
}

function shimK(arr, rport){
  const E=206e9, nu=.3;
  if(!arr.length) return REF_P.kshim;
  const active = arr.filter(s => s.d/2 > rport && s.t < .35);
  if(!active.length) return REF_P.kshim;
  const EI = active.reduce((s,x) => {
    const ro=x.d/2*1e-3, ri=(x.id_int||6)/2*1e-3;
    const I = Math.PI*(Math.pow(ro,4)-Math.pow(ri,4))/4;
    return s + x.n*E*Math.pow(x.t*1e-3,3)*I/(12*(1-nu*nu)*Math.pow(ro,4));
  }, 0);
  const refS = [{d:28,t:.1,n:2,id_int:6},{d:26,t:.1,n:3,id_int:6},{d:24,t:.1,n:1,id_int:6},
                {d:22,t:.1,n:1,id_int:6},{d:20,t:.1,n:1,id_int:6},{d:18,t:.1,n:1,id_int:6}];
  const EIr = refS.reduce((s,x) => {
    const ro=x.d/2*1e-3, ri=x.id_int/2*1e-3;
    const I = Math.PI*(Math.pow(ro,4)-Math.pow(ri,4))/4;
    return s + x.n*E*Math.pow(x.t*1e-3,3)*I/(12*(1-nu*nu)*Math.pow(ro,4));
  }, 0);
  return REF_P.kshim * (EIr/Math.max(EI,1e-20)) * Math.pow(rport/REF_P.rport, 4);
}

function interpRef(U){
  if(U <= REF[0][0]) return { F: REF[0][1]*(U/REF[0][0]), Ab: REF[0][2] };
  const last = REF[REF.length-1];
  if(U >= last[0]){
    const p = REF[REF.length-2];
    const t = (U-p[0])/(last[0]-p[0]);
    return { F: p[1]+t*(last[1]-p[1]), Ab: p[2]+t*(last[2]-p[2]) };
  }
  for(let i=0;i<REF.length-1;i++){
    if(U>=REF[i][0] && U<REF[i+1][0]){
      const t=(U-REF[i][0])/(REF[i+1][0]-REF[i][0]);
      return { F: REF[i][1]+t*(REF[i+1][1]-REF[i][1]), Ab: REF[i][2]+t*(REF[i+1][2]-REF[i][2]) };
    }
  }
  return { F:0, Ab:0 };
}

function dampScale(cfg){
  const { mu, rho, Ap, ApRef, Ab, AbRef, ks, nport, dport, wport } = cfg;
  const mus  = Math.pow(mu  / (REF_P.cst40*1e-6*REF_P.sg*1000), .5);
  const rhos = Math.sqrt(rho / 850);
  const As   = Math.pow(Ap / ApRef, 1.5);
  const Knew = nport*(dport+wport)*1e-3;
  const Kref = REF_P.nport*(REF_P.dport+REF_P.wport)*1e-3;
  const gs   = Math.pow(Kref/Knew, .5);
  const ks_f = Math.pow(REF_P.kshim / Math.max(ks,.001), .5);
  const bs   = Math.pow(AbRef / Math.max(Ab,1e-9), .3);
  return mus * rhos * As * gs * ks_f * bs;
}

function calcCurve(valve, geom, shims, regs, oil, umax, npts){
  const PI = Math.PI;
  const { drod, dvalve, rport, dport, wport, nport } = geom;
  const Av = PI/4*(dvalve*.001)**2;
  const Ar = PI/4*(drod*.001)**2;
  const Aa = Av - Ar;

  let Ap, ApRef;
  if(valve==='MVr'){ Ap=Aa; ApRef=PI/4*(.034**2-.012**2); }
  else if(valve==='MVc'){ Ap=Av; ApRef=PI/4*.034**2; }
  else { Ap=Ar; ApRef=PI/4*.012**2; }  // BVc

  const { mu, rho } = oilMu(oil.cst40, oil.cst100, oil.sg, oil.toil);
  const isR = (valve==='MVr');
  const nls = isR ? regs.lsr_n  : regs.lsc_n;
  const mls = isR ? regs.lsr_max: regs.lsc_max;
  const dbl = isR ? regs.lsr_db : regs.lsc_db;
  const hPre = isR
    ? Math.max(0, regs.hsr_n * regs.hsr_db * 0.01)
    : Math.max(0, regs.hsc_pre * regs.hsc_k);

  const Ack  = bleedArea(nls, mls, dbl);
  const Awo  = bleedArea(mls, mls, dbl);
  const Acs  = bleedArea(0,   mls, dbl);
  const AbRef = REF_P.Ableed;

  const ks = shimK(shims, rport);
  const sClk  = dampScale({ mu, rho, Ap, ApRef, Ab:Ack,  AbRef, ks, nport, dport, wport });
  const sWo   = dampScale({ mu, rho, Ap, ApRef, Ab:Awo,  AbRef, ks, nport, dport, wport });
  const sClsd = dampScale({ mu, rho, Ap, ApRef, Ab:Acs,  AbRef, ks, nport, dport, wport });

  const pts = [];
  for(let i=0;i<npts;i++){
    const t = i/(npts-1);
    const U = .01 * Math.exp(t * Math.log(umax/.01));
    let fc = interpRef(U).F * sClk;
    let fw = interpRef(U).F * sWo;
    let fcs= interpRef(U).F * sClsd;
    if(hPre > 0){
      const sig = x => 1/(1+Math.exp(-8*(x-hPre)/Math.max(hPre,.1)));
      fc *= (.25+.75*sig(fc)); fw*=(.25+.75*sig(fw)); fcs*=(.25+.75*sig(fcs));
    }
    fc=Math.max(fc,.01); fw=Math.max(fw,.01); fcs=Math.max(fcs,fc*1.05);
    pts.push({ U, fc, fw, fcs, Yport:ks*fc*.1, Gv:Aa*U*60000, Fstack:ks*fc*.1, P:fc*9.81/Ap/1000, C:fc/U });
  }
  return { pts, ks, valve };
}

function getPresGas(){
  const s = SIM;
  const isFork = s.vehType.includes('_f');
  if(isFork){
    if(s.press.fork_type === 'air') return s.press.fork_air_psi * 6.895;
    return s.press.ics_p0 * 6.895;
  } else {
    if(s.press.mono_type === 'bladder') return s.press.bladder_psi * 6.895;
    return s.press.remote_psi * 6.895;
  }
}

function calcPressures(resBvc, resMvc, resMvr, pGas){
  if(!resBvc||!resMvc||!resMvr) return null;
  return resMvr.pts.map((p,i) => {
    const Pc = pGas + (resBvc.pts[i]?.P||0);
    const Pr = Pc   - (resMvc.pts[i]?.P||0);
    return { U:p.U, Pc, Pr, Pgas:pGas, cav: Pr < pGas };
  });
}

// ── shim parsing ──
function parseShim(s){
  s=s.trim();
  let m=s.match(/^(\d+)[x*](\d+(?:\.\d+)?)$/i); if(m)return{n:+m[1],d:+m[2]};
  m=s.match(/^(\d+(?:\.\d+)?)$/i); if(m)return{n:1,d:+m[1]};
  return null;
}
function getShimsCalc(arr){
  return arr.map(s=>{
    const p=parseShim(s.raw||String(s.d));
    return p ? {d:p.d,t:s.t,n:p.n,id_int:s.id_int||6} : {d:s.d,t:s.t,n:s.n,id_int:s.id_int||6};
  }).filter(s=>s.d>0&&s.t>0);
}
function interp(pts,U,key){
  if(!pts?.length)return 0;
  if(U<=pts[0].U)return pts[0][key]||0;
  if(U>=pts[pts.length-1].U)return pts[pts.length-1][key]||0;
  for(let i=0;i<pts.length-1;i++){
    if(U>=pts[i].U&&U<pts[i+1].U){
      const t=(U-pts[i].U)/(pts[i+1].U-pts[i].U);
      return(pts[i][key]||0)+t*((pts[i+1][key]||0)-(pts[i][key]||0));
    }
  }
  return 0;
}

// ══════════════════════════════════════════════════════
// INIT & BUILD UI
// ══════════════════════════════════════════════════════
function initSim(){
  SIM.shims.bvc = DEF_SHIMS();
  SIM.shims.mvc = DEF_SHIMS();
  SIM.shims.mvr = DEF_SHIMS();
  SIM.shimsDx   = DEF_SHIMS();
  buildSimUI();
  renderAllShims();
  renderDB();
}

function buildSimUI(){
  buildPressPanel();
  buildRegPanel();
}

function buildPressPanel(){
  const isFork = SIM.vehType.includes('_f');
  const wrap = document.getElementById('press-wrap');
  if(!wrap) return;

  if(isFork){
    wrap.innerHTML = `
      <div class="disc disc-info" style="margin-bottom:10px;"><span>ℹ</span>
        <span>Forcella: definisci pressione camera aria o ICS — usata per calcolo cavitazione nel tab Sommario.</span>
      </div>
      <div class="seg" id="fork-press-seg" style="margin-bottom:10px;">
        <button class="sbtn ${SIM.press.fork_type==='air'?'on':''}" onclick="setForkPressType('air',this)">Air chamber</button>
        <button class="sbtn ${SIM.press.fork_type==='ics'?'on':''}" onclick="setForkPressType('ics',this)">ICS / Serbatoio</button>
      </div>
      <div id="fp-air" style="display:${SIM.press.fork_type==='air'?'block':'none'}">
        <div class="fg c2">
          <div class="f"><label>Pressione aria (psig)</label>
            <input type="number" id="fork_air_psi" value="${SIM.press.fork_air_psi}" step="1" oninput="SIM.press.fork_air_psi=+this.value;schedSim()"></div>
          <div class="f"><label>Nota</label>
            <input type="text" value="Camera positiva" disabled style="opacity:.4"></div>
        </div>
      </div>
      <div id="fp-ics" style="display:${SIM.press.fork_type==='ics'?'block':'none'}">
        <div class="fg c2">
          <div class="f"><label>K.ics (kg/mm)</label>
            <input type="number" id="ics_k" value="${SIM.press.ics_k}" step="0.1" oninput="SIM.press.ics_k=+this.value;schedSim()"></div>
          <div class="f"><label>P.zero (psig)</label>
            <input type="number" id="ics_p0" value="${SIM.press.ics_p0}" step="1" oninput="SIM.press.ics_p0=+this.value;schedSim()"></div>
        </div>
      </div>`;
  } else {
    wrap.innerHTML = `
      <div class="disc disc-info" style="margin-bottom:10px;"><span>ℹ</span>
        <span>Mono: pressione del serbatoio azoto / bladder — soglia cavitazione.</span>
      </div>
      <div class="seg" id="mono-press-seg" style="margin-bottom:10px;">
        <button class="sbtn ${SIM.press.mono_type==='bladder'?'on':''}" onclick="setMonoPressType('bladder',this)">Bladder</button>
        <button class="sbtn ${SIM.press.mono_type==='remote'?'on':''}" onclick="setMonoPressType('remote',this)">Remote res.</button>
      </div>
      <div id="mp-bladder" style="display:${SIM.press.mono_type==='bladder'?'block':'none'}">
        <div class="fg c2">
          <div class="f"><label>P.res (psig)</label>
            <input type="number" id="bladder_psi" value="${SIM.press.bladder_psi}" step="5" oninput="SIM.press.bladder_psi=+this.value;schedSim()"></div>
          <div class="f"><label>L.bladder (mm)</label>
            <input type="number" id="bladder_len" value="${SIM.press.bladder_len}" step="5" oninput="SIM.press.bladder_len=+this.value;schedSim()"></div>
        </div>
      </div>
      <div id="mp-remote" style="display:${SIM.press.mono_type==='remote'?'block':'none'}">
        <div class="fg c2">
          <div class="f"><label>P.remote (psig)</label>
            <input type="number" id="remote_psi" value="${SIM.press.remote_psi}" step="5" oninput="SIM.press.remote_psi=+this.value;schedSim()"></div>
        </div>
      </div>`;
  }
}

function setForkPressType(t, btn){
  SIM.press.fork_type = t;
  document.querySelectorAll('#fork-press-seg .sbtn').forEach(b=>b.classList.remove('on'));
  btn.classList.add('on');
  document.getElementById('fp-air').style.display = t==='air'?'block':'none';
  document.getElementById('fp-ics').style.display = t==='ics'?'block':'none';
  schedSim();
}
function setMonoPressType(t, btn){
  SIM.press.mono_type = t;
  document.querySelectorAll('#mono-press-seg .sbtn').forEach(b=>b.classList.remove('on'));
  btn.classList.add('on');
  document.getElementById('mp-bladder').style.display = t==='bladder'?'block':'none';
  document.getElementById('mp-remote').style.display  = t==='remote' ?'block':'none';
  schedSim();
}

function buildRegPanel(){
  const isMTB = SIM.vehType.includes('mtb');
  const r = SIM.regs;
  const wrap = document.getElementById('reg-wrap');
  if(!wrap) return;
  wrap.innerHTML = `
    <div style="background:var(--bg3);border:1px solid var(--line2);border-radius:7px;padding:10px 12px;margin-bottom:8px;">
      <div style="font-size:10px;letter-spacing:1.5px;text-transform:uppercase;color:var(--blue);margin-bottom:8px;font-weight:600;">LSC — Comp. bassa vel.</div>
      <div class="cr"><span class="cr-lbl">Click</span>
        <input type="range" id="lsc_n" min="0" max="30" value="${r.lsc_n}" oninput="SIM.regs.lsc_n=+this.value;g('lsc_v').textContent=this.value;schedSim()">
        <span class="cr-val" id="lsc_v">${r.lsc_n}</span></div>
      <div class="fg c2">
        <div class="f"><label>MAX click</label><input type="number" id="lsc_max" value="${r.lsc_max}" step="1" oninput="SIM.regs.lsc_max=+this.value;schedSim()"></div>
        <div class="f"><label>d.bleed (mm)</label><input type="number" id="lsc_db" value="${r.lsc_db}" step="0.1" oninput="SIM.regs.lsc_db=+this.value;schedSim()"></div>
      </div>
    </div>
    <div style="background:var(--bg3);border:1px solid var(--line2);border-radius:7px;padding:10px 12px;margin-bottom:8px;opacity:.9;">
      <div style="font-size:10px;letter-spacing:1.5px;text-transform:uppercase;color:var(--acc2);margin-bottom:8px;font-weight:600;">HSC — Comp. alta vel.</div>
      <div class="cr"><span class="cr-lbl">Click</span>
        <input type="range" id="hsc_n" min="0" max="20" value="${r.hsc_pre||0}" oninput="SIM.regs.hsc_pre=+this.value;g('hsc_v').textContent=this.value;schedSim()">
        <span class="cr-val" id="hsc_v">${r.hsc_pre||0}</span></div>
      <div class="fg c2">
        <div class="f"><label>Preload (mm)</label><input type="number" id="hsc_pre" value="${r.hsc_pre}" step="0.1" oninput="SIM.regs.hsc_pre=+this.value;schedSim()"></div>
        <div class="f"><label>k (kg/mm)</label><input type="number" id="hsc_k" value="${r.hsc_k}" step="0.1" oninput="SIM.regs.hsc_k=+this.value;schedSim()"></div>
      </div>
    </div>
    <div style="background:var(--bg3);border:1px solid var(--line2);border-radius:7px;padding:10px 12px;margin-bottom:8px;">
      <div style="font-size:10px;letter-spacing:1.5px;text-transform:uppercase;color:var(--green);margin-bottom:8px;font-weight:600;">LSR — Rimbalzo bassa vel.</div>
      <div class="cr"><span class="cr-lbl">Click</span>
        <input type="range" id="lsr_n" min="0" max="30" value="${r.lsr_n}" oninput="SIM.regs.lsr_n=+this.value;g('lsr_v').textContent=this.value;schedSim()">
        <span class="cr-val" id="lsr_v">${r.lsr_n}</span></div>
      <div class="fg c2">
        <div class="f"><label>MAX click</label><input type="number" id="lsr_max" value="${r.lsr_max}" step="1" oninput="SIM.regs.lsr_max=+this.value;schedSim()"></div>
        <div class="f"><label>d.bleed (mm)</label><input type="number" id="lsr_db" value="${r.lsr_db}" step="0.1" oninput="SIM.regs.lsr_db=+this.value;schedSim()"></div>
      </div>
    </div>
    ${isMTB ? `
    <div style="background:var(--bg3);border:1px solid var(--line2);border-radius:7px;padding:10px 12px;margin-bottom:8px;opacity:.9;">
      <div style="font-size:10px;letter-spacing:1.5px;text-transform:uppercase;color:var(--purple);margin-bottom:8px;font-weight:600;">HSR — Rimbalzo alta vel. (MTB)</div>
      <div class="cr"><span class="cr-lbl">Click</span>
        <input type="range" id="hsr_n" min="0" max="20" value="${r.hsr_n}" oninput="SIM.regs.hsr_n=+this.value;g('hsr_v').textContent=this.value;schedSim()">
        <span class="cr-val" id="hsr_v">${r.hsr_n}</span></div>
    </div>` : ''}`;
}

function onVehChange(){
  SIM.vehType = document.getElementById('veh_type')?.value || 'moto_f';
  const isFork = SIM.vehType.includes('_f');
  const dualWrap = document.getElementById('dual-wrap');
  if(dualWrap) dualWrap.style.display = isFork ? 'block' : 'none';
  buildPressPanel();
  buildRegPanel();
  schedSim();
}
function onDualChange(){
  SIM.dual = document.getElementById('dual-stelo')?.checked || false;
  const dxWrap = document.getElementById('geom-dx-wrap');
  if(dxWrap) dxWrap.style.display = SIM.dual ? 'block' : 'none';
  schedSim();
}

// ── tab valvola ──
function setValveTab(tab){
  SIM.activeTab = tab;
  document.querySelectorAll('.vtab').forEach(b=>b.classList.remove('on'));
  document.querySelectorAll('.vpanel').forEach(p=>p.classList.remove('on'));
  const btn = document.querySelector(`.vtab.${tab}`);
  const panel = document.getElementById(`vp-${tab}`);
  if(btn) btn.classList.add('on');
  if(panel) panel.classList.add('on');
  if(tab !== 'all') renderTabResult(tab);
  else renderAllTab();
}

// ── shim tables ──
function shimTbodyHTML(valve, side){
  const arr = side === 'dx' ? SIM.shimsDx : SIM.shims[valve];
  return arr.map((s,i) => `
    <tr><td class="snum">${i+1}</td>
      <td><input class="si d" value="${s.raw||s.d}" placeholder="NxØ"
        onchange="updShim('${valve}','${side}',${i},this.value)"
        oninput="updShim('${valve}','${side}',${i},this.value)"></td>
      <td><input class="si id" type="number" step="0.5" value="${s.id_int||6}"
        onchange="getShimArr('${valve}','${side}')[${i}].id_int=+this.value;schedSim()"></td>
      <td><input class="si t" type="number" step="0.05" value="${s.t}"
        onchange="getShimArr('${valve}','${side}')[${i}].t=parseFloat(this.value)||.1;schedSim()"></td>
      <td><button class="delbtn" onclick="delShim('${valve}','${side}',${i})">✕</button></td>
    </tr>`).join('');
}
function getShimArr(valve, side){
  return side === 'dx' ? SIM.shimsDx : SIM.shims[valve];
}
function updShim(valve, side, i, raw){
  const p = parseShim(raw);
  const arr = getShimArr(valve, side);
  if(p) arr[i] = {...arr[i], d:p.d, n:p.n, raw};
  else arr[i].raw = raw;
  schedSim();
}
function delShim(valve, side, i){
  getShimArr(valve,side).splice(i,1);
  renderShimTable(valve, side);
  schedSim();
}
function addShim(valve, side){
  getShimArr(valve,side).push({raw:'',d:0,t:.10,n:1,id_int:6});
  renderShimTable(valve, side);
  const id = `stb-${valve}-${side}`;
  const rows = document.getElementById(id)?.querySelectorAll('tr');
  if(rows?.length) rows[rows.length-1].querySelector('input')?.focus();
}
function renderShimTable(valve, side){
  const el = document.getElementById(`stb-${valve}-${side}`);
  if(el) el.innerHTML = shimTbodyHTML(valve, side);
}
function renderAllShims(){
  ['bvc','mvc','mvr'].forEach(v => {
    renderShimTable(v,'sx');
  });
  if(SIM.dual) renderShimTable('mvr','dx');
}

// ══════════════════════════════════════════════════════
// CALCOLO
// ══════════════════════════════════════════════════════
function schedSim(){
  clearTimeout(SIM.calcTimer);
  const el = document.getElementById('calc-status');
  if(el) el.textContent = '⏳';
  SIM.calcTimer = setTimeout(runSim, 420);
}

function runSim(){
  clearTimeout(SIM.calcTimer);
  const btn = document.getElementById('run-btn');
  if(btn){ btn.disabled=true; btn.querySelector('#run-icon').textContent='⏳'; }
  const cs = document.getElementById('calc-status');
  if(cs) cs.textContent = 'Calcolo…';

  setTimeout(() => {
    try {
      const qMap = { fast:20, std:40, fine:80 };
      const npts = qMap[SIM.quality] || 40;
      const umax = SIM.umax || 10;
      const oil  = SIM.oil;
      const regs = SIM.regs;

      SIM.results.bvc = calcCurve('BVc', SIM.geom.bvc, getShimsCalc(SIM.shims.bvc), regs, oil, umax, npts);
      SIM.results.mvc = calcCurve('MVc', SIM.geom.mvc, getShimsCalc(SIM.shims.mvc), regs, oil, umax, npts);
      SIM.results.mvr = calcCurve('MVr', SIM.geom.mvr, getShimsCalc(SIM.shims.mvr), regs, oil, umax, npts);

      // Rende il tab attivo
      if(SIM.activeTab === 'all') renderAllTab();
      else renderTabResult(SIM.activeTab);

      if(cs) cs.textContent = '✓';
    } catch(e){ console.error(e); if(cs) cs.textContent = '⚠'; }
    if(btn){ btn.disabled=false; btn.querySelector('#run-icon').textContent='▶'; }
  }, 50);
}

// ══════════════════════════════════════════════════════
// RENDER PER TAB SINGOLO
// ══════════════════════════════════════════════════════
function renderTabResult(valve){
  const res = SIM.results[valve];
  if(!res) return;
  const tab = valve; // bvc / mvc / mvr
  const colMap = { bvc:'var(--acc)', mvc:'var(--blue)', mvr:'var(--green)' };
  const col = colMap[tab] || 'var(--acc)';

  drawSingleDamping(`chart-${tab}`, res.pts, col, SIM.baseline[tab]?.pts);
  drawSingleStack(`chart-stack-${tab}`, getShimsCalc(SIM.shims[tab]), SIM.geom[tab], res.pts);
  fillSingleTable(`tbody-${tab}`, res.pts);
  updateVelReadouts(`vel-readouts-${tab}`, res.pts, SIM.lastVelU);
}

// ── disegna grafico damping singola valvola ──
function drawSingleDamping(elId, pts, col, blPts){
  const el = document.getElementById(elId);
  if(!el) return;
  const W=el.clientWidth||680, H=280;
  const pl={t:15,r:15,b:34,l:56}, cW=W-pl.l-pl.r, cH=H-pl.t-pl.b;
  const maxU = Math.max(...pts.map(p=>p.U));
  const allF = [...pts.map(p=>p.fcs), ...(blPts||[]).map(p=>p.fcs||p.fc)];
  const maxF = Math.max(...allF)*1.06;
  const sx=u=>pl.l+(u/maxU)*cW, sy=f=>pl.t+cH-(f/maxF)*cH;

  const pathF=(arr,key,stroke,dash,sw=2)=>{
    const d=arr.map((p,i)=>(i?'L':'M')+sx(p.U).toFixed(1)+','+sy(p[key]).toFixed(1)).join('');
    return `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${sw}" stroke-dasharray="${dash||''}" stroke-linecap="round"/>`;
  };
  let grid='',labY='',labX='';
  for(let i=0;i<=4;i++){
    const fv=maxF/4*i, y=sy(fv);
    grid+=`<line x1="${pl.l}" x2="${pl.l+cW}" y1="${y.toFixed(1)}" y2="${y.toFixed(1)}" stroke="var(--line)" stroke-width="1"/>`;
    labY+=`<text x="${pl.l-5}" y="${(y+4).toFixed(1)}" text-anchor="end" fill="var(--txt3)" font-size="10" font-family="JetBrains Mono,monospace">${Math.round(fv)}</text>`;
  }
  for(let u=0;u<=maxU;u+=Math.ceil(maxU/5)){
    labX+=`<text x="${sx(u).toFixed(1)}" y="${H-4}" text-anchor="middle" fill="var(--txt3)" font-size="10" font-family="JetBrains Mono,monospace">${u.toFixed(0)}</text>`;
  }
  const blLine = blPts ? pathF(blPts,'fc','var(--gold)','8,4',1.5) : '';
  const marker = buildVelMarker(pts, sx, sy, maxF, pl, cH);

  el.innerHTML=`<svg width="100%" height="${H}" viewBox="0 0 ${W} ${H}">
    ${grid}${labY}${labX}
    ${pathF(pts,'fw','#3a4a68','4,3',1.5)}
    ${pathF(pts,'fcs','#4a5a80','2,4',1.5)}
    ${pathF(pts,'fc',col,'',2.5)}
    ${blLine}
    <g id="vm-${elId}">${marker}</g>
  </svg>`;
}

function buildVelMarker(pts, sx, sy, maxF, pl, cH){
  const U=SIM.lastVelU, fc=interp(pts,U,'fc');
  const x=sx(U).toFixed(1), y=sy(fc).toFixed(1);
  return `<line x1="${x}" y1="${pl.t}" x2="${x}" y2="${pl.t+cH}" stroke="var(--gold)" stroke-width="1" opacity=".5"/>
          <circle cx="${x}" cy="${y}" r="5" fill="var(--gold)" opacity=".9"/>
          <text x="${(+x+8).toFixed(1)}" y="${(+y-5).toFixed(1)}" fill="var(--gold)" font-size="10" font-family="JetBrains Mono,monospace">${fc.toFixed(0)} kgf</text>`;
}

// ── disegna stack visivo ──
function drawSingleStack(elId, shims, geom, pts){
  const el = document.getElementById(elId);
  if(!el||!shims?.length){ if(el) el.innerHTML='<div class="chart-empty" style="height:200px">Inserisci shim stack</div>'; return; }
  const W=el.clientWidth||680, H=200;
  const pl={t:12,r:15,b:10,l:15}, cW=W-pl.l-pl.r, cH=H-pl.t-pl.b;
  const dm=Math.max(...shims.map(s=>s.d)), cx=pl.l+cW/2;
  const sc=Math.min((cW/2-5)/(.5*dm),(cH-5)/shims.length/4);
  const cols=['#e8453c','#ff6b35','#f0a030','#e8c040','#a8c840','#40c8a0','#40a0e8','#7060e8','#c060e8','#e060c0'];
  const rp=geom.rport, dp=geom.dport;
  const rO=(rp+dp)*sc, rI=rp*sc;
  let svg='', y=pl.t+3;
  const Yp = pts ? interp(pts,SIM.lastVelU,'Yport')||0 : 0;
  [[rI,'rgba(59,142,234,.2)'],[rO,'rgba(59,142,234,.12)']].forEach(([r,c])=>{
    svg+=`<line x1="${(cx-r).toFixed(1)}" y1="${pl.t}" x2="${(cx-r).toFixed(1)}" y2="${pl.t+cH}" stroke="${c}" stroke-width="1" stroke-dasharray="3,3"/>`;
    svg+=`<line x1="${(cx+r).toFixed(1)}" y1="${pl.t}" x2="${(cx+r).toFixed(1)}" y2="${pl.t+cH}" stroke="${c}" stroke-width="1" stroke-dasharray="3,3"/>`;
  });
  const sh = Math.max(3,Math.min(12,(cH-4)/shims.length));
  shims.forEach((s,i)=>{
    const r=s.d/2*sc, x1=cx-r, x2=cx+r, c=cols[i%cols.length];
    svg+=`<rect x="${x1.toFixed(1)}" y="${y.toFixed(1)}" width="${(x2-x1).toFixed(1)}" height="${sh}" fill="${c}" opacity=".75" rx="1"/>`;
    if(r>35) svg+=`<text x="${cx}" y="${(y+sh/2+3.5).toFixed(1)}" text-anchor="middle" fill="white" font-size="8" font-family="JetBrains Mono,monospace">${s.n>1?s.n+'×':''}ø${s.d} t${s.t}</text>`;
    y+=sh+1;
  });
  if(Yp>.001) svg+=`<text x="${pl.l+4}" y="${pl.t+13}" fill="var(--gold)" font-size="10">Y=${Yp.toFixed(3)}mm</text>`;
  el.innerHTML=`<svg width="100%" height="${H}" viewBox="0 0 ${W} ${H}">${svg}</svg>`;
}

function fillSingleTable(tbodyId, pts){
  const el=document.getElementById(tbodyId); if(!el)return;
  el.innerHTML=pts.map(p=>`<tr>
    <td>${p.U.toFixed(3)}</td><td>${(p.U*1.12).toFixed(3)}</td><td>${(p.U*.85).toFixed(3)}</td>
    <td>${p.Gv.toFixed(1)}</td><td>${(p.Fstack||0).toFixed(2)}</td>
    <td style="color:var(--acc);font-weight:500">${p.fc.toFixed(1)}</td>
    <td>${p.P.toFixed(0)}</td><td>${(p.Yport||0).toFixed(4)}</td><td>${p.C.toFixed(1)}</td>
  </tr>`).join('');
}

function updateVelReadouts(elId, pts, U){
  const el=document.getElementById(elId); if(!el)return;
  const fc=interp(pts,U,'fc'), fw=interp(pts,U,'fw'), fcs=interp(pts,U,'fcs');
  el.innerHTML=[{l:'F setting',v:fc.toFixed(1),u:'kgf',c:'var(--acc)'},
    {l:'F wide open',v:fw.toFixed(1),u:'kgf',c:'var(--txt2)'},
    {l:'F chiuso',v:fcs.toFixed(1),u:'kgf',c:'var(--txt3)'}]
    .map(x=>`<div class="kpi-card"><div class="kpi-lbl">${x.l}</div>
      <div class="kpi-val" style="color:${x.c}">${x.v} <span style="font-size:10px;color:var(--txt3)">${x.u}</span></div></div>`).join('');
}

// ══════════════════════════════════════════════════════
// TAB SOMMARIO (ALL)
// ══════════════════════════════════════════════════════
function renderAllTab(){
  const { bvc, mvc, mvr } = SIM.results;
  if(!bvc||!mvc||!mvr) return;

  // Curva sommativa: comp = BVc + MVc, rimbalzo = MVr
  const npts = bvc.pts.length;
  const ptsComp = bvc.pts.map((p,i)=>({
    U:p.U,
    fc: p.fc + (mvc.pts[i]?.fc||0),
    fw: p.fw + (mvc.pts[i]?.fw||0),
    fcs:p.fcs+ (mvc.pts[i]?.fcs||0),
  }));
  const ptsReb = mvr.pts;

  drawSummaryChart(ptsComp, ptsReb);
  drawPressureChart(bvc, mvc, mvr);
  renderCavSummary(bvc, mvc, mvr);
  updateVelSummary(ptsComp, ptsReb);
}

function drawSummaryChart(ptsComp, ptsReb){
  const el=document.getElementById('chart-all'); if(!el)return;
  const W=el.clientWidth||700, H=300;
  const pl={t:15,r:15,b:34,l:56}, cW=W-pl.l-pl.r, cH=H-pl.t-pl.b;
  const allPts=[...ptsComp,...ptsReb];
  const maxU=Math.max(...allPts.map(p=>p.U));
  const maxF=Math.max(...allPts.map(p=>p.fcs))*1.08;
  const sx=u=>pl.l+(u/maxU)*cW, sy=f=>pl.t+cH-(f/maxF)*cH;
  const path=(arr,key,col,dash,sw=2)=>{
    const d=arr.map((p,i)=>(i?'L':'M')+sx(p.U).toFixed(1)+','+sy(p[key]).toFixed(1)).join('');
    return `<path d="${d}" fill="none" stroke="${col}" stroke-width="${sw}" stroke-dasharray="${dash||''}" stroke-linecap="round"/>`;
  };
  let grid='',labY='',labX='';
  for(let i=0;i<=4;i++){
    const fv=maxF/4*i,y=sy(fv);
    grid+=`<line x1="${pl.l}" x2="${pl.l+cW}" y1="${y.toFixed(1)}" y2="${y.toFixed(1)}" stroke="var(--line)" stroke-width="1"/>`;
    labY+=`<text x="${pl.l-5}" y="${(y+4).toFixed(1)}" text-anchor="end" fill="var(--txt3)" font-size="10" font-family="JetBrains Mono,monospace">${Math.round(fv)}</text>`;
  }
  for(let u=0;u<=maxU;u+=Math.ceil(maxU/5)){
    labX+=`<text x="${sx(u).toFixed(1)}" y="${H-4}" text-anchor="middle" fill="var(--txt3)" font-size="10" font-family="JetBrains Mono,monospace">${u.toFixed(0)}</text>`;
  }
  el.innerHTML=`<svg width="100%" height="${H}" viewBox="0 0 ${W} ${H}">
    ${grid}${labY}${labX}
    ${path(ptsComp,'fw','#3a4068','4,3',1.5)}
    ${path(ptsReb,'fw','#303a60','4,3',1.5)}
    ${path(ptsComp,'fc','var(--acc)','',2.5)}
    ${path(ptsReb,'fc','var(--green)','',2.5)}
    <text x="${pl.l+10}" y="${pl.t+15}" fill="var(--acc)" font-size="11">▬ Comp.</text>
    <text x="${pl.l+90}" y="${pl.t+15}" fill="var(--green)" font-size="11">▬ Rimbalzo</text>
  </svg>`;
}

function drawPressureChart(resBvc, resMvc, resMvr){
  const el=document.getElementById('chart-press-all'); if(!el)return;
  const pGas = getPresGas();
  const ps = calcPressures(resBvc, resMvc, resMvr, pGas);
  if(!ps){ el.innerHTML='<div class="chart-empty" style="height:200px">Calcola prima le curve</div>'; return; }

  const W=el.clientWidth||700, H=200;
  const pl={t:13,r:15,b:30,l:56}, cW=W-pl.l-pl.r, cH=H-pl.t-pl.b;
  const maxU=Math.max(...ps.map(p=>p.U));
  const maxP=Math.max(...ps.map(p=>p.Pc))*1.1;
  const sx=u=>pl.l+(u/maxU)*cW, sy=p=>pl.t+cH-(p/maxP)*cH;
  const path=(arr,key,col,dash)=>{
    const d=arr.map((p,i)=>(i?'L':'M')+sx(p.U).toFixed(1)+','+sy(p[key]).toFixed(1)).join('');
    return `<path d="${d}" fill="none" stroke="${col}" stroke-width="2" stroke-dasharray="${dash||''}"/>`;
  };
  const ygas=sy(pGas);
  let grid='',labY='';
  for(let i=0;i<=3;i++){
    const pv=maxP/3*i,y=sy(pv);
    grid+=`<line x1="${pl.l}" x2="${pl.l+cW}" y1="${y.toFixed(1)}" y2="${y.toFixed(1)}" stroke="var(--line)" stroke-width="1"/>`;
    labY+=`<text x="${pl.l-5}" y="${(y+4).toFixed(1)}" text-anchor="end" fill="var(--txt3)" font-size="9" font-family="JetBrains Mono,monospace">${Math.round(pv)}</text>`;
  }
  const hasCav=ps.some(p=>p.cav);
  el.innerHTML=`<svg width="100%" height="${H}" viewBox="0 0 ${W} ${H}">
    ${grid}${labY}
    <line x1="${pl.l}" x2="${pl.l+cW}" y1="${ygas.toFixed(1)}" y2="${ygas.toFixed(1)}" stroke="var(--gold)" stroke-width="1.5" stroke-dasharray="6,3" opacity=".7"/>
    <text x="${pl.l+cW-3}" y="${(ygas-3).toFixed(1)}" text-anchor="end" fill="var(--gold)" font-size="9">P.gas</text>
    ${path(ps,'Pc','var(--acc)')}
    ${path(ps,'Pr','var(--blue)','5,3')}
    <text x="${pl.l+8}" y="${pl.t+13}" fill="var(--acc)" font-size="10">Pc</text>
    <text x="${pl.l+8}" y="${pl.t+24}" fill="var(--blue)" font-size="10">Pr</text>
    ${hasCav?`<text x="${pl.l+cW-3}" y="${pl.t+13}" text-anchor="end" fill="var(--acc)" font-size="11" font-weight="700">⚠ CAVITAZIONE</text>`:''}
  </svg>`;
}

function renderCavSummary(resBvc, resMvc, resMvr){
  const el=document.getElementById('cav-summary'); if(!el)return;
  const pGas=getPresGas();
  const ps=calcPressures(resBvc,resMvc,resMvr,pGas);
  if(!ps){el.innerHTML='';return;}
  const hasCav=ps.some(p=>p.cav);
  const minPr=Math.min(...ps.map(p=>p.Pr));
  const cavU=ps.find(p=>p.cav)?.U;
  el.innerHTML=hasCav
    ? `<div class="alert alert-err"><span>⚠</span><span>Cavitazione a <strong>${cavU?.toFixed(2)} m/s</strong> — Pr scende sotto P.gas (${Math.round(pGas)} kPa). Aumenta resistenza BVc o pressione serbatoio.</span></div>`
    : `<div class="alert alert-ok"><span>✓</span><span>Nessuna cavitazione. Margine minimo: <strong>${(minPr-pGas).toFixed(0)} kPa</strong>.</span></div>`;
}

function updateVelSummary(ptsComp, ptsReb){
  const U=SIM.lastVelU;
  const el=document.getElementById('vel-readouts-all'); if(!el)return;
  const fc_c=interp(ptsComp,U,'fc'), fc_r=interp(ptsReb,U,'fc');
  el.innerHTML=[
    {l:'Comp. totale',v:fc_c.toFixed(1),u:'kgf',c:'var(--acc)'},
    {l:'Rimbalzo',v:fc_r.toFixed(1),u:'kgf',c:'var(--green)'},
    {l:'U slider',v:U.toFixed(2),u:'m/s',c:'var(--gold)'},
  ].map(x=>`<div class="kpi-card"><div class="kpi-lbl">${x.l}</div>
    <div class="kpi-val" style="color:${x.c}">${x.v} <span style="font-size:10px;color:var(--txt3)">${x.u}</span></div></div>`).join('');
}

// ── velocity slider globale ──
function updateVelSlider(){
  const r = document.getElementById('vel-range'); if(!r)return;
  const umax = SIM.umax||10;
  const pct = parseInt(r.value)/100;
  SIM.lastVelU = .01*Math.exp(pct*Math.log(umax/.01));
  document.getElementById('vel-val').textContent = SIM.lastVelU.toFixed(2);

  const tab = SIM.activeTab;
  if(tab==='all'){
    const {bvc,mvc,mvr}=SIM.results;
    if(bvc&&mvc&&mvr){
      const pC=bvc.pts.map((p,i)=>({U:p.U,fc:p.fc+(mvc.pts[i]?.fc||0),fw:p.fw+(mvc.pts[i]?.fw||0),fcs:p.fcs+(mvc.pts[i]?.fcs||0)}));
      updateVelSummary(pC,mvr.pts);
    }
  } else {
    const res=SIM.results[tab]; if(!res)return;
    updateVelReadouts(`vel-readouts-${tab}`,res.pts,SIM.lastVelU);
    drawSingleStack(`chart-stack-${tab}`,getShimsCalc(SIM.shims[tab]),SIM.geom[tab],res.pts);
  }
}

// ── baseline ──
function saveBaseline(){
  const tab=SIM.activeTab; if(tab==='all'){alert('Salva la baseline su un tab specifico (BVc/MVc/MVr).');return;}
  const res=SIM.results[tab]; if(!res){alert('Calcola prima.');return;}
  SIM.baseline[tab]=res;
  alert(`Baseline ${tab.toUpperCase()} salvata.`);
}
function clearBaseline(){
  const tab=SIM.activeTab;
  SIM.baseline[tab]=null;
  if(SIM.results[tab]) renderTabResult(tab);
}

// ── Database pistoni ──
let _dbTypeF='all';
function renderDB(q){
  q=(q||'').toLowerCase();
  const el=document.getElementById('piston-list'); if(!el)return;
  const fl=PISTONI.filter(p=>(_dbTypeF==='all'||p.type===_dbTypeF)&&(!q||[p.brand,p.model,p.type].join(' ').toLowerCase().includes(q)));
  const bc={WP:'#3d9be9',Fox:'#e8453c',Ohlins:'#f0a500',Rock:'#27ae60',KYB:'#e87840',Showa:'#9b59b6',Honda:'#e74c3c'};
  el.innerHTML=fl.map((p,i)=>`<div class="pcard">
    <div class="plogo" style="color:${bc[p.brand]||'var(--txt2)'};">${p.brand.slice(0,3).toUpperCase()}</div>
    <div style="flex:1">
      <div class="pname">${p.brand} ${p.model}</div>
      <div style="font-size:11px;color:var(--txt2);font-family:var(--fm);margin-top:1px">D.rod=${p.drod} · D.valve=${p.dvalve} · N=${p.nport}</div>
      <div style="margin-top:3px"><span class="badge badge-${p.type==='BVc'?'err':p.type==='MVc'?'blue':'ok'}">${p.type}</span></div>
    </div>
    <button class="usebtn" onclick="applyPiston(${PISTONI.indexOf(p)})">Usa →</button>
  </div>`).join('');
}
function setDBType(t){ _dbTypeF=t; renderDB(document.getElementById('db-search')?.value); }
function applyPiston(i){
  const p=PISTONI[i];
  const valve=p.type.toLowerCase();
  SIM.geom[valve]={drod:p.drod,dvalve:p.dvalve,rport:p.rport,dport:p.dport,wport:p.wport,nport:p.nport};
  // Aggiorna input UI del tab corrispondente
  const pfx = valve+'_';
  ['drod','dvalve','rport','dport','wport','nport'].forEach(k=>{
    const el=document.getElementById(pfx+k); if(el) el.value=p[k];
  });
  setValveTab(valve);
  schedSim();
}

// ── Foto AI ──
async function analyzePhoto(input){
  const file=input?.files?.[0]; if(!file)return;
  const reader=new FileReader();
  reader.onload=async e=>{
    const b64=e.target.result.split(',')[1], mt=file.type||'image/jpeg';
    const prev=document.getElementById('photo-preview');
    if(prev){prev.style.display='block';prev.innerHTML=`<img src="${e.target.result}" style="width:100%;border-radius:8px;border:1px solid var(--line);max-height:140px;object-fit:contain;">`;}
    const st=document.getElementById('ai-status'); if(st)st.textContent='Analisi AI…';
    const pg=document.getElementById('ai-progress'); if(pg)pg.style.width='30%';
    try{
      const resp=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({model:'claude-sonnet-4-20250514',max_tokens:600,messages:[{role:'user',content:[{type:'image',source:{type:'base64',media_type:mt,data:b64}},{type:'text',text:'Sei esperto sospensioni moto/MTB. Analizza la foto e stima i parametri geometrici ReStackor. Rispondi SOLO in JSON valido senza backtick:\n{"identified":"descrizione","drod":num,"dvalve":num,"rport":num,"dport":num,"wport":num,"nport":num,"type":"BVc|MVc|MVr","brand":"string","confidence":"low|medium|high","notes":"string"}\nSe non puoi stimare un valore metti null.'}]}]})});
      const data=await resp.json(); const txt=data.content?.[0]?.text||'{}';
      if(pg)pg.style.width='100%'; if(st)st.textContent='';
      let parsed; try{parsed=JSON.parse(txt.trim())}catch{parsed={confidence:'low',notes:'Risposta non parsabile.'}}
      const cc={high:'var(--green)',medium:'var(--gold)',low:'var(--acc)'}[parsed.confidence]||'var(--txt2)';
      const fields=[['Componente',parsed.identified,''],['D.rod',parsed.drod,'mm'],['D.valve',parsed.dvalve,'mm'],['r.port',parsed.rport,'mm'],['d.port',parsed.dport,'mm'],['N.port',parsed.nport,''],['Tipo',parsed.type,'']].filter(([,v])=>v!=null);
      const res=document.getElementById('ai-results'); if(!res)return;
      res.innerHTML=`<div style="background:var(--bg3);border:1px solid var(--line2);border-radius:8px;padding:12px;margin-top:9px;">
        <div style="display:flex;justify-content:space-between;margin-bottom:9px;font-size:10px;letter-spacing:1.5px;text-transform:uppercase;"><span style="color:var(--txt2)">RISULTATI AI</span><span style="color:${cc};font-weight:600">${(parsed.confidence||'').toUpperCase()}</span></div>
        ${fields.map(([k,v,u])=>`<div style="display:flex;justify-content:space-between;padding:4px 0;border-bottom:1px solid rgba(26,32,48,.5);font-size:12px;"><span style="color:var(--txt2)">${k}</span><span style="font-family:var(--fm);color:var(--acc)">${v} <span style="color:var(--txt3);font-size:10px">${u}</span></span></div>`).join('')}
        ${parsed.notes?`<div style="margin-top:7px;font-size:11px;color:var(--txt3)">${parsed.notes}</div>`:''}
        <button class="usebtn" style="width:100%;margin-top:9px;border-radius:5px;padding:8px;" onclick='applyAIGeom(${JSON.stringify(JSON.stringify(parsed))})'>✓ Applica</button>
      </div>`;
    }catch(e){if(pg)pg.style.width='0%';if(st)st.textContent='Errore API.';}
  };
  reader.readAsDataURL(file);
}
function applyAIGeom(jsonStr){
  const p=JSON.parse(jsonStr);
  const valve=(p.type||'mvr').toLowerCase();
  const geom=SIM.geom[valve]||SIM.geom.mvr;
  ['drod','dvalve','rport','dport','wport','nport'].forEach(k=>{ if(p[k]!=null) geom[k]=p[k]; });
  setValveTab(valve); schedSim();
  document.getElementById('modal-geom')?.classList.remove('on');
}

// ── Geom modal tab ──
function setGeomTab(tab, btn){
  ['db','manual','photo'].forEach(t=>{ const el=document.getElementById('gt-'+t); if(el)el.style.display=t===tab?'block':'none'; });
  document.querySelectorAll('#geom-seg .sbtn').forEach(b=>b.classList.remove('on'));
  btn.classList.add('on');
}
