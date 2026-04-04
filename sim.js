'use strict';
// ══════════════════════════════════════════════════════════════
// SIM.JS v7.1 — Simulatore Ammortec
// Layout: ogni tab = geometria + shim (tabella+grafico) + 4 grafici risultati
// Fisica: scaling da dati REF KTM 450 EXC-F MVr
// ══════════════════════════════════════════════════════════════

// ─── Dati REF: KTM 450 EXC-F, MVr, 10 click, T=50°C, olio 14cSt ───
// Colonne: [U_rod m/s, Fshaft kgf, A_clk mm2]
const REF = [
  [0.01354,4.767,6.958],[0.05350,6.618,6.998],[0.10519,10.781,7.118],
  [0.14797,16.100,7.317],[0.21797,25.377,7.596],[0.29120,35.380,7.954],
  [0.36428,46.194,8.392],[0.45108,57.779,8.908],[0.55155,70.047,9.503],
  [0.66575,82.983,10.175],[0.79356,96.455,10.925],[0.93503,110.428,11.752],
  [1.08954,124.416,12.653],[1.25716,138.341,13.630],[1.43782,152.052,14.682],
  [1.61618,165.944,15.804],[1.83779,177.999,16.996],[2.05753,190.400,18.263],
  [2.29046,202.333,19.594],[2.53742,214.514,20.992],[2.79760,226.164,20.992],
  [3.07117,237.395,20.992],[3.36008,250.077,20.992],[3.66273,262.692,20.992],
  [3.98093,277.072,20.992],[4.31537,294.062,20.992],[4.66795,315.908,20.992],
  [5.04584,351.258,20.992],[5.43768,388.169,20.992],[5.84430,426.409,20.992],
  [6.26742,469.069,20.992],[6.70586,515.226,20.992],[7.15976,565.340,20.992],
  [7.63026,621.390,20.992],[8.11670,682.827,20.992],[8.61522,749.982,20.992],
  [9.13686,822.452,20.992],[9.67115,902.399,20.992],[10.21961,985.986,20.992],
  [11.11339,1130.821,20.992]
];
// Parametri del setup REF
const REF_P = {
  drod:12, dvalve:34, rport:6, dport:7, wport:6.5, nport:3,
  dbleed:4.5, max_clks:20, n_clk:10,
  cst40:14, cst100:5.6, sg:0.85, toil:50,
  Ap: Math.PI/4*((34e-3)**2-(12e-3)**2),   // MVr annular area m²
};

const OIL_PRESETS = {
  m5:  {cst40:14,  cst100:5.6, sg:.850, nome:'Motul 5W'},
  m25: {cst40:9,   cst100:3.5, sg:.840, nome:'Motul 2.5W'},
  br5: {cst40:18,  cst100:6.0, sg:.860, nome:'Bel-Ray 5W'},
  wp5: {cst40:15,  cst100:5.8, sg:.852, nome:'WP 5W'},
  sl25:{cst40:8.5, cst100:3.2, sg:.843, nome:'Silkolene 2.5W'},
};

const PISTONI = [
  {brand:'WP',    model:'XPLOR 48',    type:'BVc', drod:16, dvalve:50, rport:10.5, dport:11, wport:17.5, nport:4, dbleed:4.5, max_clks:20},
  {brand:'WP',    model:'XPLOR 48',    type:'MVc', drod:12, dvalve:40, rport:8,    dport:9,  wport:14,   nport:4, dbleed:4.5, max_clks:20},
  {brand:'WP',    model:'XPLOR 48',    type:'MVr', drod:12, dvalve:40, rport:8,    dport:9,  wport:14,   nport:4, dbleed:4.5, max_clks:20},
  {brand:'WP',    model:'XACT Shock',  type:'MVc', drod:12, dvalve:34, rport:6,    dport:7,  wport:12,   nport:3, dbleed:4.5, max_clks:20},
  {brand:'WP',    model:'XACT Shock',  type:'MVr', drod:12, dvalve:34, rport:6,    dport:7,  wport:12,   nport:3, dbleed:4.5, max_clks:20},
  {brand:'KTM',   model:'450 EXC-F',   type:'MVr', drod:12, dvalve:34, rport:6,    dport:7,  wport:6.5,  nport:3, dbleed:4.5, max_clks:20},
  {brand:'Fox',   model:'36 Factory',  type:'BVc', drod:16, dvalve:50, rport:10,   dport:10, wport:16,   nport:4, dbleed:4.5, max_clks:20},
  {brand:'Fox',   model:'36 Factory',  type:'MVr', drod:14, dvalve:46, rport:9,    dport:9,  wport:15,   nport:4, dbleed:4.5, max_clks:20},
  {brand:'Fox',   model:'Float X2',    type:'MVc', drod:12, dvalve:32, rport:6,    dport:7,  wport:11,   nport:4, dbleed:4.5, max_clks:20},
  {brand:'Fox',   model:'Float X2',    type:'MVr', drod:12, dvalve:32, rport:6,    dport:7,  wport:11,   nport:4, dbleed:4.5, max_clks:20},
  {brand:'Ohlins',model:'FGRT 200',    type:'MVr', drod:14, dvalve:40, rport:8,    dport:9,  wport:14,   nport:4, dbleed:4.5, max_clks:20},
  {brand:'Ohlins',model:'FGRT 200',    type:'MVc', drod:14, dvalve:40, rport:8,    dport:9,  wport:14,   nport:4, dbleed:4.5, max_clks:20},
  {brand:'Rock',  model:'Lyrik',       type:'BVc', drod:16, dvalve:48, rport:9,    dport:10, wport:15,   nport:4, dbleed:4.5, max_clks:20},
  {brand:'Rock',  model:'Super Deluxe',type:'MVr', drod:10, dvalve:30, rport:5,    dport:6,  wport:10,   nport:3, dbleed:4.5, max_clks:20},
  {brand:'KYB',   model:'PSF 48',      type:'BVc', drod:16, dvalve:48, rport:10,   dport:11, wport:17,   nport:4, dbleed:4.5, max_clks:20},
  {brand:'KYB',   model:'SSS 48',      type:'MVr', drod:12, dvalve:40, rport:8,    dport:9,  wport:14,   nport:4, dbleed:4.5, max_clks:20},
  {brand:'Showa', model:'SFF Air',     type:'BVc', drod:14, dvalve:46, rport:9,    dport:10, wport:16,   nport:4, dbleed:4.5, max_clks:20},
  {brand:'Showa', model:'SFF-BP',      type:'MVr', drod:12, dvalve:38, rport:7,    dport:8,  wport:13,   nport:4, dbleed:4.5, max_clks:20},
  {brand:'Honda', model:'CRF450',      type:'BVc', drod:16, dvalve:46, rport:9,    dport:8,  wport:10,   nport:4, dbleed:4.5, max_clks:20},
];

// ─── Stato globale simulatore ───
const SIM = {
  vehType:'moto_f',
  activeTab:'bvc',
  geom:{
    bvc:{drod:16, dvalve:50, rport:10.5, dport:11, wport:17.5, nport:4, dbleed:4.5, max_clks:20},
    mvc:{drod:12, dvalve:34, rport:6,    dport:7,  wport:12,   nport:3, dbleed:4.5, max_clks:20},
    mvr:{drod:12, dvalve:34, rport:6,    dport:7,  wport:12,   nport:3, dbleed:4.5, max_clks:20},
  },
  shims:{bvc:[], mvc:[], mvr:[]},
  regs:{
    // LSC agisce su BVc (compression adjuster)
    lsc_n:10, lsc_max:20,
    // HSC agisce su BVc (molla precarico shim)
    hsc_pre:0, hsc_k:0, hsc_d:0,
    // LSR agisce su MVr
    lsr_n:10, lsr_max:20,
    // HSR agisce su MVr (MTB)
    hsr_n:0, hsr_max:10,
    // MVc ha proprio click separato
    mvc_n:10, mvc_max:20,
  },
  oil:{cst40:14, cst100:5.6, sg:.85, toil:50},
  press:{
    fork_type:'air', fork_air_psi:0, ics_k:2.25, ics_p0:0,
    mono_type:'bladder', bladder_psi:180, bladder_len:100, remote_psi:180,
  },
  umax:10, quality:'std',
  dual:false, geomDx:{drod:12,dvalve:34,rport:6,dport:7,wport:12,nport:3,dbleed:4.5,max_clks:20}, shimsDx:[],
  results:{bvc:null, mvc:null, mvr:null},
  baseline:{bvc:null, mvc:null, mvr:null},
  lastVelU:3,
  calcTimer:null,
};

const DEF_SHIMS = () => ([
  {raw:'2x28',d:28,t:.10,n:2,id_int:6},{raw:'3x26',d:26,t:.10,n:3,id_int:6},
  {raw:'24',d:24,t:.10,n:1,id_int:6},{raw:'22',d:22,t:.10,n:1,id_int:6},
  {raw:'20',d:20,t:.10,n:1,id_int:6},{raw:'18',d:18,t:.10,n:1,id_int:6},
  {raw:'16',d:16,t:.10,n:1,id_int:6},{raw:'2x18',d:18,t:.40,n:2,id_int:6},
  {raw:'9',d:9,t:.30,n:1,id_int:6},{raw:'4x9',d:9,t:4.60,n:4,id_int:6},
]);

// ════════════════════════════════════════════════════════════════
// FISICA
// ════════════════════════════════════════════════════════════════

// Viscosità cinematica via metodo Walther (log-log) → restituisce {mu Pa·s, rho kg/m3}
function oilMu(cst40, cst100, sg, T){
  const T1=313.15, T2=373.15, TK=T+273.15;
  const B = Math.log(cst40/cst100)/(1/T1-1/T2);
  const A = Math.log(cst40)-B/T1;
  const nu = Math.exp(A+B/TK)*1e-6;   // m²/s
  return {mu: nu*sg*1000, rho: sg*1000};
}

// Area needle: ago conico, punta = dbleed/2, opening lineare con click
// Restituisce area in m²
function needleArea(n, max_clks, dbleed){
  if(!dbleed||!max_clks) return 0;
  const ds = dbleed*1e-3;
  const dt = ds/2;                           // diametro punta ago
  const dn = ds - (ds-dt)*Math.min(1,n/max_clks);  // diametro ago nella sede
  return Math.max(0, Math.PI/4*(ds*ds - dn*dn));
}

// Rigidità stack shim (metodo anulare EI) → restituisce k_s adimensionale relativo al REF
function shimK(arr, rport){
  const E=206e9, nu=.3;
  if(!arr||!arr.length) return 1.0;
  const active = arr.filter(s=>s.d/2 > rport && s.t < 0.35);
  if(!active.length) return 1.0;
  const calcEI = shims => shims.reduce((s,x)=>{
    const ro=x.d/2*1e-3, ri=(x.id_int||6)/2*1e-3;
    const I=Math.PI*(ro**4-ri**4)/4;
    return s + x.n*E*(x.t*1e-3)**3*I/(12*(1-nu*nu)*ro**4);
  },0);
  const EI_new = calcEI(active);
  const REF_shims=[{d:28,t:.1,n:2,id_int:6},{d:26,t:.1,n:3,id_int:6},{d:24,t:.1,n:1,id_int:6},
                   {d:22,t:.1,n:1,id_int:6},{d:20,t:.1,n:1,id_int:6},{d:18,t:.1,n:1,id_int:6}];
  const EI_ref = calcEI(REF_shims);
  const k_ratio = EI_ref/Math.max(EI_new,1e-30);
  const r_ratio = (rport/REF_P.rport)**4;
  return Math.sqrt(k_ratio * r_ratio);
}

// Interpolazione dati REF
function interpRef(U){
  const last = REF[REF.length-1];
  if(U<=REF[0][0]) return {F:REF[0][1]*(U/REF[0][0]), Ack:REF[0][2]};
  if(U>=last[0]){
    const i=REF.length-2, t=(U-REF[i][0])/(last[0]-REF[i][0]);
    return {F:REF[i][1]+t*(last[1]-REF[i][1]), Ack:REF[i][2]+t*(last[2]-REF[i][2])};
  }
  for(let i=0;i<REF.length-1;i++){
    if(U>=REF[i][0]&&U<REF[i+1][0]){
      const t=(U-REF[i][0])/(REF[i+1][0]-REF[i][0]);
      return {F:REF[i][1]+t*(REF[i+1][1]-REF[i][1]), Ack:REF[i][2]+t*(REF[i+1][2]-REF[i][2])};
    }
  }
  return {F:0, Ack:REF_P.Ack_ref||6.958};
}

// Calcolo area di flusso effettiva = area portuale (aperta da shim) + area needle
// Fstack in kgf, geom in mm/unità, shims array
function calcFlowAreas(shims_calc, geom, fstack_kgf){
  // Yport (sollevamento bordo portuale in mm) ≈ ks * Fstack * scala
  // Approssimazione: Y = Fstack / k_stack dove k_stack è rigidità beam
  // L'area portuale aperta ≈ perimetro_porto × Y
  const rp = geom.rport*1e-3, dp = geom.dport*1e-3, wp = geom.wport*1e-3;
  const N = geom.nport||3;
  // Perimetro portuale = N*(2*dp + 2*wp)
  const perim = N*(2*dp+2*wp);
  const ks = shimK(shims_calc, geom.rport);
  // Y_port mm: scala empirica basata su ks e rport
  const Yport = fstack_kgf * ks * 0.05 * (REF_P.rport/Math.max(geom.rport,1));
  const A_stack = Math.max(0, perim * Yport*1e-3);  // m²
  return {Yport, A_stack_m2: A_stack};
}

// Calcola curva di smorzamento per una valvola
// Ritorna {pts[], ks, valve, shimPts[]} dove shimPts è il profilo di flessione
function calcCurve(valve, geom, shims_calc, regs, oil, umax, npts){
  const PI = Math.PI;
  const {drod,dvalve,rport,dport,wport,nport,dbleed,max_clks} = geom;
  const Av = PI/4*(dvalve*.001)**2;
  const Ar = PI/4*(drod*.001)**2;
  const Aa = Av-Ar;

  // Area pistone pressurizzata per tipo valvola
  let Ap, Ap_ref;
  if(valve==='MVr'){Ap=Aa; Ap_ref=REF_P.Ap;}
  else if(valve==='MVc'){Ap=Av; Ap_ref=PI/4*(REF_P.dvalve*.001)**2;}
  else {Ap=Ar; Ap_ref=PI/4*(REF_P.drod*.001)**2;}

  // Click registri: BVc usa LSC, MVc usa mvc_n, MVr usa LSR
  let n_clk, n_max;
  if(valve==='BVc'){n_clk=regs.lsc_n; n_max=regs.lsc_max||max_clks;}
  else if(valve==='MVc'){n_clk=regs.mvc_n; n_max=regs.mvc_max||max_clks;}
  else {n_clk=regs.lsr_n; n_max=regs.lsr_max||max_clks;}

  const {mu,rho} = oilMu(oil.cst40,oil.cst100,oil.sg,oil.toil);
  const {mu:mu_ref,rho:rho_ref} = oilMu(REF_P.cst40,REF_P.cst100,REF_P.sg,REF_P.toil);

  // Aree needle: setting / wide-open / chiuso
  const A_ndl_clk = needleArea(n_clk, n_max, dbleed);
  const A_ndl_wo  = needleArea(n_max, n_max, dbleed);
  const A_ndl_cls = 0;

  // Area needle REF (10 click, dbleed=4.5, max=20)
  const A_ndl_ref = needleArea(REF_P.n_clk, REF_P.max_clks, REF_P.dbleed);

  // Rigidità shim relativa al REF
  const ks = shimK(shims_calc, rport);

  // HSC: solo su BVc, aggiunge precarico a bassa velocità
  const hsc_force = (valve==='BVc') ? Math.max(0, regs.hsc_pre * regs.hsc_k) : 0;

  // ─── Scaling factor dimensionale ───
  // Regime turbolento (alta vel): F ∝ rho·Ap³·U²/A_eff²
  //   → scale_turb = (rho/rho_ref) · (Ap/Ap_ref)³ · (A_ref/A_eff)²
  // Regime viscoso (bassa vel): F ∝ mu·Ap·U/A_eff
  //   → scale_visc = (mu/mu_ref) · (Ap/Ap_ref) · (A_ref/A_eff)
  // Usiamo blend Re-dipendente

  const pts = [];
  for(let i=0;i<npts;i++){
    const t = i/(npts-1);
    const U = 0.01*Math.exp(t*Math.log(umax/0.01));
    const ref = interpRef(U);
    const F_ref = ref.F;        // kgf nel setup REF
    const A_ref_clk = ref.Ack*1e-6;  // m² area totale (stack+needle) REF a 10clk

    // Area portuale del REF a questa forza
    const A_stack_ref = Math.max(0, A_ref_clk - A_ndl_ref);
    // Area portuale scalata per shim e geometria
    const A_stack_new = A_stack_ref * (1/ks) * (REF_P.rport/Math.max(rport,1))**2;

    // Area totale per ogni condizione di click
    const A_eff_clk = Math.max(1e-9, A_stack_new + A_ndl_clk);
    const A_eff_wo  = Math.max(1e-9, A_stack_new + A_ndl_wo);
    const A_eff_cls = Math.max(1e-9, A_stack_new + A_ndl_cls);

    // Numero di Reynolds per blend viscoso/turbolento
    const d_eff = Math.sqrt(4*A_eff_clk/Math.PI);
    const U_eff = Ap*U/A_eff_clk;
    const Re = rho*U_eff*d_eff/Math.max(mu,1e-10);
    // Blend: 0=viscoso puro, 1=turbolento puro
    const blend = Math.min(1, Re/500);

    const scaleF = (A_eff, A_ref_eff)=>{
      const r_rho   = rho/rho_ref;
      const r_Ap    = Ap/Ap_ref;
      const r_A     = A_ref_eff/A_eff;
      const s_turb  = r_rho * r_Ap**1.5 * r_A**2;
      const s_visc  = (mu/mu_ref) * r_Ap * r_A;
      return s_visc*(1-blend) + s_turb*blend;
    };

    let fc  = F_ref * scaleF(A_eff_clk, A_ref_clk);
    let fw  = F_ref * scaleF(A_eff_wo,  A_ref_clk);
    let fcs = F_ref * scaleF(A_eff_cls, A_ref_clk);

    // HSC: aggiunge forza solo sotto la soglia (sigmoide)
    if(hsc_force>0){
      const sig = x=>1/(1+Math.exp(-6*(x-hsc_force)/Math.max(hsc_force,.1)));
      fc  *= (0.3+0.7*sig(fc));
      fw  *= (0.3+0.7*sig(fw));
      fcs *= (0.3+0.7*sig(fcs));
    }
    fc  = Math.max(fc,  0.01);
    fw  = Math.max(fw,  0.01);
    fcs = Math.max(fcs, fc*1.02);

    // Yport: sollevamento bordo portuale in mm
    const Yport = (A_stack_new * 1e6) / (nport*(2*dport+2*wport));  // mm approssimato

    pts.push({U, fc, fw, fcs,
      Yport: Math.max(0, Yport),
      Aclk: A_eff_clk*1e6,  // mm²
      Awo:  A_eff_wo*1e6,
      Acls: A_eff_cls*1e6,
      Gv: Ap*U*60000,        // L/min
      P: fc*9.81/Ap/1000,    // kPa
      C: fc/U,               // kgf·s/m
    });
  }

  // ─── Profilo flessione shim ───
  // Generiamo N profili a forze crescenti (come ReStackor: 0%, 25%, 50%, 75%, 100% F_max)
  const shimPts = calcShimDeflection(shims_calc, geom, pts);

  return {pts, ks, valve, shimPts};
}

// ─── Calcolo profilo flessione lamelle ───
// Restituisce array di profili [{force_kgf, shims:[{d,y}]}]
// usando approssimazione viga a sbalzo anulare
function calcShimDeflection(shims_calc, geom, pts){
  const profiles = [];
  const F_steps = [0, 0.25, 0.5, 0.75, 1.0];
  const F_max = pts.length ? pts[pts.length-1].fc : 100;
  const E = 206e9, nu = 0.3;
  const rp = geom.rport, dp = geom.dport;
  // Raggio di applicazione pressione = r_port (mm)
  const r_load = rp;

  F_steps.forEach(frac=>{
    const Fappl = frac*F_max;  // kgf
    const profile = [];
    // Ogni lamella: deflection al bordo esterno
    // y_edge = F·r³/(3EI) dove r = r_outer e I = π(ro⁴-ri⁴)/4
    shims_calc.forEach((s,idx)=>{
      const ro = s.d/2*1e-3;   // m
      const ri = (s.id_int||6)/2*1e-3;
      if(ro<=0||s.t<=0) return;
      const I = Math.PI*(ro**4-ri**4)/4;
      const t = s.t*1e-3;
      const EI = E*t**3/(12*(1-nu*nu));
      // Deflessione al bordo: y = F_per_shim * (r_port)² / (EI * C)
      // C = coefficiente dipendente dal rapporto ri/ro
      const r_eff = r_load*1e-3;
      const F_N = (Fappl*9.81) / Math.max(shims_calc.length,1);
      const y_mm = (F_N * r_eff**2) / (2*Math.PI*EI*1e3 + 1e-10) * s.n * 0.02;
      profile.push({d:s.d, y: Math.min(y_mm, s.d*0.05), n:s.n, t:s.t});
    });
    profiles.push({force:Fappl, shims:profile});
  });
  return profiles;
}

function getPresGas(){
  const s=SIM, isFork=s.vehType.includes('_f');
  if(isFork) return s.press.fork_type==='air' ? s.press.fork_air_psi*6.895 : s.press.ics_p0*6.895;
  return s.press.mono_type==='bladder' ? s.press.bladder_psi*6.895 : s.press.remote_psi*6.895;
}

function calcPressures(resBvc,resMvc,resMvr,pGas){
  if(!resBvc||!resMvc||!resMvr) return null;
  return resMvr.pts.map((p,i)=>({
    U:p.U,
    Pc:pGas+(resBvc.pts[i]?.P||0),
    Pr:(pGas+(resBvc.pts[i]?.P||0))-(resMvc.pts[i]?.P||0),
    Pgas:pGas,
    cav:(pGas+(resBvc.pts[i]?.P||0))-(resMvc.pts[i]?.P||0)<pGas,
  }));
}

// ─── Shim parsing ───
function parseShim(s){
  s=String(s).trim();
  let m=s.match(/^(\d+)[x*](\d+(?:\.\d+)?)$/i); if(m)return{n:+m[1],d:+m[2]};
  m=s.match(/^(\d+(?:\.\d+)?)$/i); if(m)return{n:1,d:+m[1]};
  return null;
}
function getShimsCalc(arr){
  return (arr||[]).flatMap(s=>{
    const p=parseShim(s.raw||String(s.d));
    const base = p?{d:p.d,n:p.n}:{d:s.d,n:s.n||1};
    return [{...base, t:s.t||.1, id_int:s.id_int||6}];
  }).filter(s=>s.d>0&&s.t>0);
}
function interpPts(pts,U,key){
  if(!pts?.length) return 0;
  if(U<=pts[0].U) return pts[0][key]||0;
  if(U>=pts[pts.length-1].U) return pts[pts.length-1][key]||0;
  for(let i=0;i<pts.length-1;i++){
    if(U>=pts[i].U&&U<pts[i+1].U){
      const t=(U-pts[i].U)/(pts[i+1].U-pts[i].U);
      return(pts[i][key]||0)+t*((pts[i+1][key]||0)-(pts[i][key]||0));
    }
  }
  return 0;
}

// ════════════════════════════════════════════════════════════════
// INIT & BUILD UI PANNELLO SINISTRO
// ════════════════════════════════════════════════════════════════
function initSim(){
  SIM.shims.bvc=DEF_SHIMS(); SIM.shims.mvc=DEF_SHIMS(); SIM.shims.mvr=DEF_SHIMS();
  SIM.shimsDx=DEF_SHIMS();
  buildPressPanel(); buildRegPanel();
  renderAllShims();
  renderDB();
}

function buildPressPanel(){
  const isFork=SIM.vehType.includes('_f');
  const w=document.getElementById('press-wrap'); if(!w)return;
  if(isFork){
    w.innerHTML=`
      <div class="seg" id="fork-press-seg" style="margin-bottom:9px">
        <button class="sbtn ${SIM.press.fork_type==='air'?'on':''}" onclick="setForkPressType('air',this)">Air</button>
        <button class="sbtn ${SIM.press.fork_type==='ics'?'on':''}" onclick="setForkPressType('ics',this)">ICS</button>
      </div>
      <div id="fp-air" style="display:${SIM.press.fork_type==='air'?'block':'none'}">
        <div class="f"><label>P. aria (psig)</label>
          <input type="number" id="fork_air_psi" value="${SIM.press.fork_air_psi}" step="1"
            oninput="SIM.press.fork_air_psi=+this.value;schedSim()"></div>
      </div>
      <div id="fp-ics" style="display:${SIM.press.fork_type==='ics'?'block':'none'}">
        <div class="fg c2">
          <div class="f"><label>K.ics (kg/mm)</label><input type="number" id="ics_k" value="${SIM.press.ics_k}" step="0.1" oninput="SIM.press.ics_k=+this.value;schedSim()"></div>
          <div class="f"><label>P.zero (psig)</label><input type="number" id="ics_p0" value="${SIM.press.ics_p0}" step="1" oninput="SIM.press.ics_p0=+this.value;schedSim()"></div>
        </div>
      </div>`;
  } else {
    w.innerHTML=`
      <div class="seg" id="mono-press-seg" style="margin-bottom:9px">
        <button class="sbtn ${SIM.press.mono_type==='bladder'?'on':''}" onclick="setMonoPressType('bladder',this)">Bladder</button>
        <button class="sbtn ${SIM.press.mono_type==='remote'?'on':''}" onclick="setMonoPressType('remote',this)">Remote</button>
      </div>
      <div id="mp-bladder" style="display:${SIM.press.mono_type==='bladder'?'block':'none'}">
        <div class="fg c2">
          <div class="f"><label>P.res (psig)</label><input type="number" id="bladder_psi" value="${SIM.press.bladder_psi}" step="5" oninput="SIM.press.bladder_psi=+this.value;schedSim()"></div>
          <div class="f"><label>L.bladder (mm)</label><input type="number" id="bladder_len" value="${SIM.press.bladder_len}" step="5" oninput="SIM.press.bladder_len=+this.value;schedSim()"></div>
        </div>
      </div>
      <div id="mp-remote" style="display:${SIM.press.mono_type==='remote'?'block':'none'}">
        <div class="f"><label>P.remote (psig)</label><input type="number" id="remote_psi" value="${SIM.press.remote_psi}" step="5" oninput="SIM.press.remote_psi=+this.value;schedSim()"></div>
      </div>`;
  }
}

function buildRegPanel(){
  const r=SIM.regs, isMTB=SIM.vehType.includes('mtb');
  const w=document.getElementById('reg-wrap'); if(!w)return;
  w.innerHTML=`
    <div style="font-size:10px;letter-spacing:1.5px;text-transform:uppercase;color:var(--txt3);margin-bottom:7px">
      LSC / HSC → agiscono su <span style="color:var(--acc)">BVc</span> &nbsp;·&nbsp;
      LSR → agisce su <span style="color:var(--green)">MVr</span> &nbsp;·&nbsp;
      MVC → agisce su <span style="color:var(--blue)">MVc</span>
    </div>

    <div style="background:var(--bg3);border:1px solid rgba(232,69,60,.2);border-radius:7px;padding:9px 11px;margin-bottom:7px">
      <div style="font-size:10px;letter-spacing:1.5px;text-transform:uppercase;color:var(--acc);font-weight:600;margin-bottom:7px">LSC — Comp. bassa vel. (→BVc)</div>
      <div class="cr"><span class="cr-lbl">Click</span>
        <input type="range" min="0" max="30" value="${r.lsc_n}"
          oninput="SIM.regs.lsc_n=+this.value;g('lv-lsc').textContent=this.value;schedSim()">
        <span class="cr-val" id="lv-lsc">${r.lsc_n}</span></div>
      <div class="fg c2">
        <div class="f"><label>MAX click</label><input type="number" value="${r.lsc_max}" step="1" oninput="SIM.regs.lsc_max=+this.value;schedSim()"></div>
      </div>
    </div>

    <div style="background:var(--bg3);border:1px solid rgba(255,107,53,.2);border-radius:7px;padding:9px 11px;margin-bottom:7px">
      <div style="font-size:10px;letter-spacing:1.5px;text-transform:uppercase;color:var(--acc2);font-weight:600;margin-bottom:7px">HSC — Comp. alta vel. (→BVc spring)</div>
      <div class="fg c2">
        <div class="f"><label>Preload (mm)</label><input type="number" value="${r.hsc_pre}" step="0.5" oninput="SIM.regs.hsc_pre=+this.value;schedSim()"></div>
        <div class="f"><label>k (kg/mm)</label><input type="number" value="${r.hsc_k}" step="0.5" oninput="SIM.regs.hsc_k=+this.value;schedSim()"></div>
      </div>
    </div>

    <div style="background:var(--bg3);border:1px solid rgba(41,201,122,.2);border-radius:7px;padding:9px 11px;margin-bottom:7px">
      <div style="font-size:10px;letter-spacing:1.5px;text-transform:uppercase;color:var(--green);font-weight:600;margin-bottom:7px">LSR — Rimbalzo bassa vel. (→MVr)</div>
      <div class="cr"><span class="cr-lbl">Click</span>
        <input type="range" min="0" max="30" value="${r.lsr_n}"
          oninput="SIM.regs.lsr_n=+this.value;g('lv-lsr').textContent=this.value;schedSim()">
        <span class="cr-val" id="lv-lsr">${r.lsr_n}</span></div>
      <div class="fg c2">
        <div class="f"><label>MAX click</label><input type="number" value="${r.lsr_max}" step="1" oninput="SIM.regs.lsr_max=+this.value;schedSim()"></div>
      </div>
    </div>

    <div style="background:var(--bg3);border:1px solid rgba(59,142,234,.2);border-radius:7px;padding:9px 11px;margin-bottom:7px">
      <div style="font-size:10px;letter-spacing:1.5px;text-transform:uppercase;color:var(--blue);font-weight:600;margin-bottom:7px">MVC click — Comp. pistone (→MVc)</div>
      <div class="cr"><span class="cr-lbl">Click</span>
        <input type="range" min="0" max="30" value="${r.mvc_n}"
          oninput="SIM.regs.mvc_n=+this.value;g('lv-mvc').textContent=this.value;schedSim()">
        <span class="cr-val" id="lv-mvc">${r.mvc_n}</span></div>
    </div>

    ${isMTB?`
    <div style="background:var(--bg3);border:1px solid rgba(155,110,243,.2);border-radius:7px;padding:9px 11px;margin-bottom:7px">
      <div style="font-size:10px;letter-spacing:1.5px;text-transform:uppercase;color:var(--purple);font-weight:600;margin-bottom:7px">HSR — Rimbalzo alta vel. (MTB →MVr)</div>
      <div class="cr"><span class="cr-lbl">Click</span>
        <input type="range" min="0" max="20" value="${r.hsr_n}"
          oninput="SIM.regs.hsr_n=+this.value;g('lv-hsr').textContent=this.value;schedSim()">
        <span class="cr-val" id="lv-hsr">${r.hsr_n}</span></div>
    </div>`:``}`;
}

function setForkPressType(t,btn){
  SIM.press.fork_type=t;
  document.querySelectorAll('#fork-press-seg .sbtn').forEach(b=>b.classList.remove('on'));
  btn.classList.add('on');
  document.getElementById('fp-air').style.display=t==='air'?'block':'none';
  document.getElementById('fp-ics').style.display=t==='ics'?'block':'none';
  schedSim();
}
function setMonoPressType(t,btn){
  SIM.press.mono_type=t;
  document.querySelectorAll('#mono-press-seg .sbtn').forEach(b=>b.classList.remove('on'));
  btn.classList.add('on');
  document.getElementById('mp-bladder').style.display=t==='bladder'?'block':'none';
  document.getElementById('mp-remote').style.display=t==='remote'?'block':'none';
  schedSim();
}

function onVehChange(){
  SIM.vehType=document.getElementById('veh_type')?.value||'moto_f';
  const isFork=SIM.vehType.includes('_f');
  const dw=document.getElementById('dual-wrap'); if(dw)dw.style.display=isFork?'block':'none';
  buildPressPanel(); buildRegPanel(); schedSim();
}
function onDualChange(){
  SIM.dual=document.getElementById('dual-stelo')?.checked||false;
  const dw=document.getElementById('geom-dx-wrap'); if(dw)dw.style.display=SIM.dual?'block':'none';
  schedSim();
}

// ─── Tab valvola ───
function setValveTab(tab){
  SIM.activeTab=tab;
  document.querySelectorAll('.vtab').forEach(b=>b.classList.remove('on'));
  document.querySelectorAll('.vpanel').forEach(p=>p.classList.remove('on'));
  const btn=document.querySelector(`.vtab.${tab}`);
  const panel=document.getElementById(`vp-${tab}`);
  if(btn)btn.classList.add('on');
  if(panel)panel.classList.add('on');
  if(tab!=='all') renderValvePanel(tab);
  else renderAllTab();
}

// ─── Shim tables ───
function shimRowHTML(valve,side,i,s){
  return `<tr>
    <td class="snum">${i+1}</td>
    <td><input class="si d" value="${s.raw||s.d}" placeholder="2x28"
      onchange="updShim('${valve}','${side}',${i},this.value)"></td>
    <td><input class="si id" type="number" step="0.5" min="3" value="${s.id_int||6}"
      onchange="getShimArr('${valve}','${side}')[${i}].id_int=+this.value;schedSim()"></td>
    <td><input class="si t" type="number" step="0.05" min="0.05" value="${s.t}"
      onchange="getShimArr('${valve}','${side}')[${i}].t=parseFloat(this.value)||.1;schedSim()"></td>
    <td><button class="delbtn" onclick="delShim('${valve}','${side}',${i})">✕</button></td>
  </tr>`;
}
function getShimArr(valve,side){ return side==='dx'?SIM.shimsDx:SIM.shims[valve]; }
function updShim(valve,side,i,raw){
  const p=parseShim(raw), arr=getShimArr(valve,side);
  if(p)arr[i]={...arr[i],d:p.d,n:p.n,raw};
  else arr[i].raw=raw;
  schedSim();
}
function delShim(valve,side,i){ getShimArr(valve,side).splice(i,1); renderShimTable(valve,side); schedSim(); }
function addShim(valve,side){
  getShimArr(valve,side).push({raw:'',d:0,t:.10,n:1,id_int:6});
  renderShimTable(valve,side);
  const rows=document.getElementById(`stb-${valve}-${side}`)?.querySelectorAll('tr');
  if(rows?.length)rows[rows.length-1].querySelector('input')?.focus();
}
function renderShimTable(valve,side){
  const el=document.getElementById(`stb-${valve}-${side}`); if(!el)return;
  el.innerHTML=getShimArr(valve,side).map((s,i)=>shimRowHTML(valve,side,i,s)).join('');
}
function renderAllShims(){
  ['bvc','mvc','mvr'].forEach(v=>renderShimTable(v,'sx'));
  if(SIM.dual)renderShimTable('mvr','dx');
}

// ════════════════════════════════════════════════════════════════
// CALCOLO
// ════════════════════════════════════════════════════════════════
function schedSim(){
  clearTimeout(SIM.calcTimer);
  const cs=document.getElementById('calc-status'); if(cs)cs.textContent='⏳';
  SIM.calcTimer=setTimeout(runSim,420);
}
function runSim(){
  clearTimeout(SIM.calcTimer);
  const btn=document.getElementById('run-btn');
  if(btn){btn.disabled=true; const ri=btn.querySelector('#run-icon'); if(ri)ri.textContent='⏳';}
  const cs=document.getElementById('calc-status'); if(cs)cs.textContent='Calcolo…';
  setTimeout(()=>{
    try{
      const qMap={fast:20,std:40,fine:80};
      const npts=qMap[SIM.quality]||40;
      SIM.results.bvc=calcCurve('BVc',SIM.geom.bvc,getShimsCalc(SIM.shims.bvc),SIM.regs,SIM.oil,SIM.umax,npts);
      SIM.results.mvc=calcCurve('MVc',SIM.geom.mvc,getShimsCalc(SIM.shims.mvc),SIM.regs,SIM.oil,SIM.umax,npts);
      SIM.results.mvr=calcCurve('MVr',SIM.geom.mvr,getShimsCalc(SIM.shims.mvr),SIM.regs,SIM.oil,SIM.umax,npts);
      if(SIM.activeTab==='all')renderAllTab(); else renderValvePanel(SIM.activeTab);
      if(cs)cs.textContent='✓';
    }catch(e){console.error(e);if(cs)cs.textContent='⚠ '+e.message;}
    if(btn){btn.disabled=false; const ri=btn.querySelector('#run-icon'); if(ri)ri.textContent='▶';}
  },50);
}

// ════════════════════════════════════════════════════════════════
// RENDER PANNELLO SINGOLA VALVOLA
// ════════════════════════════════════════════════════════════════
function renderValvePanel(valve){
  const res=SIM.results[valve]; if(!res)return;
  const colMap={bvc:'var(--acc)',mvc:'var(--blue)',mvr:'var(--green)'};
  const col=colMap[valve]||'var(--acc)';

  // 1. Grafico deflection shim (accanto alla tabella)
  drawShimDeflection(`shim-defl-${valve}`, res.shimPts, SIM.geom[valve], col);

  // 2. Yport vs Fstack
  drawYportChart(`chart-yport-${valve}`, res.pts, col);

  // 3. Area flusso vs Fstack
  drawAreaChart(`chart-area-${valve}`, res.pts, col);

  // 4. Damping force vs velocity
  drawDampingChart(`chart-damp-${valve}`, res.pts, col, SIM.baseline[valve]?.pts);

  // 5. Coefficiente vs velocity
  drawCoeffChart(`chart-coeff-${valve}`, res.pts, col);

  // 6. KPI al cursore
  updateVelKPI(`vel-kpi-${valve}`, res.pts);
}

// ─── SVG helpers ───
function svgLine(x1,y1,x2,y2,stroke,sw,dash){
  return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${stroke}" stroke-width="${sw}" ${dash?`stroke-dasharray="${dash}"`:''}/>`;
}
function svgPath(pts,sx,sy,key,stroke,sw,dash){
  const d=pts.map((p,i)=>(i?'L':'M')+sx(p.U).toFixed(1)+','+sy(p[key]).toFixed(1)).join('');
  return `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" ${dash?`stroke-dasharray="${dash}"`:''}/>`;
}
function svgGrid(W,H,pl,nx,ny,xmax,ymax){
  let g='',lx='',ly='';
  for(let i=0;i<=ny;i++){
    const yv=ymax/ny*i, y=pl.t+(H-pl.t-pl.b)*(1-i/ny);
    g+=svgLine(pl.l,y,W-pl.r,y,'var(--line)',1);
    ly+=`<text x="${(pl.l-4).toFixed(1)}" y="${(y+4).toFixed(1)}" text-anchor="end" fill="var(--txt3)" font-size="9" font-family="JetBrains Mono,monospace">${ymax>100?Math.round(yv):yv.toFixed(1)}</text>`;
  }
  for(let i=0;i<=nx;i++){
    const xv=xmax/nx*i, x=pl.l+(W-pl.l-pl.r)*(i/nx);
    g+=svgLine(x,pl.t,x,H-pl.b,'var(--line)',1);
    lx+=`<text x="${x.toFixed(1)}" y="${(H-2).toFixed(1)}" text-anchor="middle" fill="var(--txt3)" font-size="9" font-family="JetBrains Mono,monospace">${xv.toFixed(xv<1?2:0)}</text>`;
  }
  return {g,lx,ly};
}

// ─── 1. Shim deflection profile ───
function drawShimDeflection(elId, shimPts, geom, col){
  const el=document.getElementById(elId); if(!el||!shimPts?.length)return;
  const W=el.clientWidth||300, H=220;
  // Ogni profilo è una curva a gradini radiali
  // X = raggio shim (mm), Y = deflection (mm)
  const allShims=shimPts[shimPts.length-1]?.shims||[];
  if(!allShims.length){el.innerHTML='<div class="chart-empty" style="height:220px">Nessuna lamella</div>';return;}
  const maxR=Math.max(...allShims.map(s=>s.d/2))*1.05;
  const maxY=Math.max(...shimPts.flatMap(p=>p.shims.map(s=>s.y)))*1.15||0.5;
  const pl={t:10,r:12,b:28,l:40}, cW=W-pl.l-pl.r, cH=H-pl.t-pl.b;
  const sx=r=>pl.l+(r/maxR)*cW, sy=y=>pl.t+cH-(y/maxY)*cH;

  const colors=['rgba(232,69,60,.25)','rgba(232,69,60,.45)','rgba(232,69,60,.65)','rgba(232,69,60,.82)','var(--acc)'];
  // Linee griglia porto
  const rp=geom.rport, dp=geom.dport;
  const portLines=`
    ${svgLine(sx(rp),pl.t,sx(rp),pl.t+cH,'rgba(59,142,234,.3)',1,'3,3')}
    ${svgLine(sx(rp+dp),pl.t,sx(rp+dp),pl.t+cH,'rgba(59,142,234,.2)',1,'3,3')}
    <text x="${sx(rp+dp/2).toFixed(1)}" y="${pl.t+10}" text-anchor="middle" fill="rgba(59,142,234,.6)" font-size="8">porto</text>`;

  let paths='';
  shimPts.forEach((profile,pi)=>{
    if(!profile.shims.length)return;
    // Profilo a gradini: per ogni lamella disegna un segmento orizzontale + salto
    let d=`M${sx(0).toFixed(1)},${sy(0).toFixed(1)}`;
    let prevY=0;
    // Ordina per raggio decrescente (come nello stack reale)
    const sorted=[...profile.shims].sort((a,b)=>b.d-a.d);
    sorted.forEach(s=>{
      const r_in=s.id_int/2||3, r_out=s.d/2;
      const y=s.y;
      // Salto verticale al raggio interno
      d+=`L${sx(r_in).toFixed(1)},${sy(prevY).toFixed(1)}`;
      d+=`L${sx(r_in).toFixed(1)},${sy(y).toFixed(1)}`;
      // Linea orizzontale fino al raggio esterno
      d+=`L${sx(r_out).toFixed(1)},${sy(y).toFixed(1)}`;
      prevY=y;
    });
    paths+=`<path d="${d}" fill="none" stroke="${colors[pi]}" stroke-width="${pi===shimPts.length-1?2:1}" stroke-linecap="round"/>`;
  });

  // Labels assi
  let labX='',labY='';
  [0,maxR/4,maxR/2,3*maxR/4,maxR].forEach(r=>{
    labX+=`<text x="${sx(r).toFixed(1)}" y="${H-2}" text-anchor="middle" fill="var(--txt3)" font-size="8" font-family="JetBrains Mono,monospace">${r.toFixed(0)}</text>`;
  });
  [0,maxY/2,maxY].forEach(y=>{
    labY+=`<text x="${(pl.l-3).toFixed(1)}" y="${(sy(y)+3).toFixed(1)}" text-anchor="end" fill="var(--txt3)" font-size="8" font-family="JetBrains Mono,monospace">${y.toFixed(2)}</text>`;
  });

  el.innerHTML=`<svg width="100%" height="${H}" viewBox="0 0 ${W} ${H}">
    ${svgLine(pl.l,pl.t,pl.l,pl.t+cH,'var(--line2)',1)}
    ${svgLine(pl.l,pl.t+cH,W-pl.r,pl.t+cH,'var(--line2)',1)}
    ${portLines}${paths}${labX}${labY}
    <text x="${(pl.l+cW/2).toFixed(1)}" y="${H-1}" text-anchor="middle" fill="var(--txt3)" font-size="8">Raggio [mm]</text>
    <text x="7" y="${(pl.t+cH/2).toFixed(1)}" text-anchor="middle" fill="var(--txt3)" font-size="8" transform="rotate(-90,7,${pl.t+cH/2})">Flex [mm]</text>
  </svg>`;
}

// ─── 2. Yport vs Fstack ───
function drawYportChart(elId, pts, col){
  const el=document.getElementById(elId); if(!el||!pts?.length)return;
  const W=el.clientWidth||320, H=160;
  const pl={t:8,r:12,b:28,l:42};
  const maxF=Math.max(...pts.map(p=>p.fc))*1.05;
  const maxY=Math.max(...pts.map(p=>p.Yport))*1.1||0.5;
  const sx=f=>pl.l+(f/maxF)*(W-pl.l-pl.r);
  const sy=y=>pl.t+(H-pl.t-pl.b)*(1-y/maxY);
  const d=pts.map((p,i)=>(i?'L':'M')+sx(p.fc).toFixed(1)+','+sy(p.Yport).toFixed(1)).join('');
  const {g,lx,ly}=svgGrid(W,H,pl,4,3,maxF,maxY);
  el.innerHTML=`<svg width="100%" height="${H}" viewBox="0 0 ${W} ${H}">
    ${g}${lx}${ly}
    <path d="${d}" fill="none" stroke="${col}" stroke-width="2" stroke-linecap="round"/>
    <text x="${(W/2).toFixed(1)}" y="${H-1}" text-anchor="middle" fill="var(--txt3)" font-size="8">Fstack [kgf]</text>
    <text x="6" y="${((H)/2).toFixed(1)}" text-anchor="middle" fill="var(--txt3)" font-size="8" transform="rotate(-90,6,${(H/2).toFixed(1)})">Yport [mm]</text>
  </svg>`;
}

// ─── 3. Area flusso vs Fstack ───
function drawAreaChart(elId, pts, col){
  const el=document.getElementById(elId); if(!el||!pts?.length)return;
  const W=el.clientWidth||320, H=160;
  const pl={t:8,r:12,b:28,l:42};
  const maxF=Math.max(...pts.map(p=>p.fc))*1.05;
  const maxA=Math.max(...pts.map(p=>p.Awo))*1.1||30;
  const sx=f=>pl.l+(f/maxF)*(W-pl.l-pl.r);
  const sy=a=>pl.t+(H-pl.t-pl.b)*(1-a/maxA);
  const mkPath=(key,stroke,dash)=>{
    const d=pts.map((p,i)=>(i?'L':'M')+sx(p.fc).toFixed(1)+','+sy(p[key]).toFixed(1)).join('');
    return `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="1.5" stroke-linecap="round" ${dash?`stroke-dasharray="${dash}"`:''}/>`;
  };
  const {g,lx,ly}=svgGrid(W,H,pl,4,3,maxF,maxA);
  el.innerHTML=`<svg width="100%" height="${H}" viewBox="0 0 ${W} ${H}">
    ${g}${lx}${ly}
    ${mkPath('Acls','rgba(92,104,128,.6)','4,3')}
    ${mkPath('Aclk',col)}
    ${mkPath('Awo','rgba(255,255,255,.35)','6,3')}
    <text x="${(pl.l+8).toFixed(1)}" y="${pl.t+10}" fill="${col}" font-size="8">Setting</text>
    <text x="${(pl.l+8).toFixed(1)}" y="${pl.t+19}" fill="rgba(255,255,255,.35)" font-size="8">Wide open</text>
    <text x="${(pl.l+8).toFixed(1)}" y="${pl.t+28}" fill="rgba(92,104,128,.6)" font-size="8">Chiuso</text>
    <text x="${(W/2).toFixed(1)}" y="${H-1}" text-anchor="middle" fill="var(--txt3)" font-size="8">Fstack [kgf]</text>
    <text x="6" y="${(H/2).toFixed(1)}" text-anchor="middle" fill="var(--txt3)" font-size="8" transform="rotate(-90,6,${(H/2).toFixed(1)})">Area [mm²]</text>
  </svg>`;
}

// ─── 4. Damping force vs velocity ───
function drawDampingChart(elId, pts, col, blPts){
  const el=document.getElementById(elId); if(!el||!pts?.length)return;
  const W=Math.max(el.clientWidth||0, el.parentElement?.clientWidth||0, el.closest('.step-content')?.clientWidth||0)||580, H=220;
  const pl={t:12,r:16,b:30,l:50};
  const maxU=Math.max(...pts.map(p=>p.U));
  const allF=[...pts.map(p=>p.fcs),...(blPts||[]).map(p=>p.fcs||p.fc)];
  const maxF=Math.max(...allF)*1.08;
  const sx=u=>pl.l+(u/maxU)*(W-pl.l-pl.r);
  const sy=f=>pl.t+(H-pl.t-pl.b)*(1-f/maxF);
  const {g,lx,ly}=svgGrid(W,H,pl,5,4,maxU,maxF);

  // Marker velocità cursore
  const Uc=SIM.lastVelU;
  const fc=interpPts(pts,Uc,'fc');
  const mx=sx(Uc), my=sy(fc);
  const marker=`
    ${svgLine(mx,pl.t,mx,H-pl.b,'var(--gold)',1,'3,3')}
    <circle cx="${mx.toFixed(1)}" cy="${my.toFixed(1)}" r="5" fill="var(--gold)" opacity=".9"/>
    <text x="${(mx+7).toFixed(1)}" y="${(my-4).toFixed(1)}" fill="var(--gold)" font-size="10" font-family="JetBrains Mono,monospace">${fc.toFixed(0)} kgf</text>`;

  const blPath=blPts?svgPath(blPts,sx,sy,'fc','var(--gold)',1.5,'8,4'):'';
  el.innerHTML=`<svg width="100%" height="${H}" viewBox="0 0 ${W} ${H}">
    ${g}${lx}${ly}
    ${svgPath(pts,sx,sy,'fw','rgba(92,104,128,.5)',1.5,'5,3')}
    ${svgPath(pts,sx,sy,'fcs','rgba(92,104,128,.7)',1.5,'3,4')}
    ${svgPath(pts,sx,sy,'fc',col,'',2.5)}
    ${blPath}${marker}
    <text x="${(W/2).toFixed(1)}" y="${H-1}" text-anchor="middle" fill="var(--txt3)" font-size="9">Velocità [m/s]</text>
    <text x="8" y="${(H/2).toFixed(1)}" text-anchor="middle" fill="var(--txt3)" font-size="9" transform="rotate(-90,8,${(H/2).toFixed(1)})">Forza [kgf]</text>
  </svg>`;
}

// ─── 5. Coefficiente smorzamento ───
function drawCoeffChart(elId, pts, col){
  const el=document.getElementById(elId); if(!el||!pts?.length)return;
  const W=Math.max(el.clientWidth||0, el.parentElement?.clientWidth||0, el.closest('.step-content')?.clientWidth||0)||580, H=160;
  const pl={t:8,r:16,b:28,l:50};
  const maxU=Math.max(...pts.map(p=>p.U));
  const maxC=Math.max(...pts.map(p=>p.C))*1.1;
  const sx=u=>pl.l+(u/maxU)*(W-pl.l-pl.r);
  const sy=c=>pl.t+(H-pl.t-pl.b)*(1-c/maxC);
  const {g,lx,ly}=svgGrid(W,H,pl,5,3,maxU,maxC);
  el.innerHTML=`<svg width="100%" height="${H}" viewBox="0 0 ${W} ${H}">
    ${g}${lx}${ly}
    ${svgPath(pts,sx,sy,'C',col,'',2)}
    <text x="${(W/2).toFixed(1)}" y="${H-1}" text-anchor="middle" fill="var(--txt3)" font-size="9">Velocità [m/s]</text>
    <text x="8" y="${(H/2).toFixed(1)}" text-anchor="middle" fill="var(--txt3)" font-size="9" transform="rotate(-90,8,${(H/2).toFixed(1)})">C [kgf·s/m]</text>
  </svg>`;
}

// ─── KPI al cursore ───
function updateVelKPI(elId, pts){
  const el=document.getElementById(elId); if(!el)return;
  const U=SIM.lastVelU;
  const fc=interpPts(pts,U,'fc'), fw=interpPts(pts,U,'fw'), fcs=interpPts(pts,U,'fcs');
  const C=interpPts(pts,U,'C'), Yp=interpPts(pts,U,'Yport'), Ac=interpPts(pts,U,'Aclk');
  el.innerHTML=[
    {l:'F setting',v:fc.toFixed(1),u:'kgf',c:'var(--acc)'},
    {l:'F wide open',v:fw.toFixed(1),u:'kgf',c:'var(--txt2)'},
    {l:'F chiuso',v:fcs.toFixed(1),u:'kgf',c:'var(--txt3)'},
    {l:'Coeff. C',v:C.toFixed(1),u:'kgf·s/m',c:'var(--gold)'},
    {l:'Y.port',v:Yp.toFixed(3),u:'mm',c:'var(--blue)'},
    {l:'A.clk',v:Ac.toFixed(2),u:'mm²',c:'var(--green)'},
  ].map(x=>`<div class="kpi-card">
    <div class="kpi-lbl">${x.l}</div>
    <div class="kpi-val" style="color:${x.c};font-size:14px">${x.v} <span style="font-size:10px;color:var(--txt3)">${x.u}</span></div>
  </div>`).join('');
}

// ─── Slider velocità globale ───
function updateVelSlider(){
  const r=document.getElementById('vel-range'); if(!r)return;
  const pct=parseInt(r.value)/100;
  SIM.lastVelU=0.01*Math.exp(pct*Math.log(SIM.umax/0.01));
  // Sincronizza tutti gli slider
  ['','bvc','mvc','mvr','all'].forEach(s=>{
    const id='vel-range'+(s?'-'+s:'');
    const vi='vel-val'+(s?'-'+s:'');
    const re=document.getElementById(id); if(re&&re!==r)re.value=r.value;
    const ve=document.getElementById(vi); if(ve)ve.textContent=SIM.lastVelU.toFixed(2);
  });
  // Aggiorna grafici
  const tab=SIM.activeTab;
  if(tab==='all'){
    const {bvc,mvc,mvr}=SIM.results;
    if(bvc&&mvc&&mvr){
      const pC=bvc.pts.map((p,i)=>({...p,fc:p.fc+(mvc.pts[i]?.fc||0),fw:p.fw+(mvc.pts[i]?.fw||0),fcs:p.fcs+(mvc.pts[i]?.fcs||0)}));
      updateVelKPI('vel-kpi-all',pC);
    }
  } else {
    const res=SIM.results[tab]; if(!res)return;
    const colMap={bvc:'var(--acc)',mvc:'var(--blue)',mvr:'var(--green)'};
    drawDampingChart(`chart-damp-${tab}`,res.pts,colMap[tab],SIM.baseline[tab]?.pts);
    updateVelKPI(`vel-kpi-${tab}`,res.pts);
  }
}

// ════════════════════════════════════════════════════════════════
// RENDER TAB SOMMARIO
// ════════════════════════════════════════════════════════════════
function renderAllTab(){
  const {bvc,mvc,mvr}=SIM.results;
  if(!bvc||!mvc||!mvr){
    document.getElementById('chart-all').innerHTML='<div class="chart-empty">Calcola le tre valvole prima</div>';
    return;
  }
  const pC=bvc.pts.map((p,i)=>({...p,
    fc:p.fc+(mvc.pts[i]?.fc||0),fw:p.fw+(mvc.pts[i]?.fw||0),fcs:p.fcs+(mvc.pts[i]?.fcs||0),C:(p.fc+(mvc.pts[i]?.fc||0))/p.U
  }));
  drawDampingChart('chart-all', pC,'var(--gold)', null);
  drawCoeffChart('chart-coeff-all', pC,'var(--gold)');
  drawPressureChart();
  renderCavAlert();
  updateVelKPI('vel-kpi-all', pC);
}

function drawPressureChart(){
  const el=document.getElementById('chart-press-all'); if(!el)return;
  const {bvc,mvc,mvr}=SIM.results;
  const pGas=getPresGas();
  const ps=calcPressures(bvc,mvc,mvr,pGas);
  if(!ps||!ps.length){el.innerHTML='<div class="chart-empty" style="height:180px">Imposta pressurizzazione</div>';return;}
  const W=el.clientWidth||640, H=180;
  const pl={t:8,r:16,b:28,l:55};
  const maxU=Math.max(...ps.map(p=>p.U));
  const maxP=Math.max(...ps.map(p=>p.Pc))*1.1;
  const sx=u=>pl.l+(u/maxU)*(W-pl.l-pl.r);
  const sy=p=>pl.t+(H-pl.t-pl.b)*(1-p/maxP);
  const {g,lx,ly}=svgGrid(W,H,pl,5,3,maxU,maxP);
  const ygas=sy(pGas);
  const hasCav=ps.some(p=>p.cav);
  const dPc=ps.map((p,i)=>(i?'L':'M')+sx(p.U).toFixed(1)+','+sy(p.Pc).toFixed(1)).join('');
  const dPr=ps.map((p,i)=>(i?'L':'M')+sx(p.U).toFixed(1)+','+sy(p.Pr).toFixed(1)).join('');
  el.innerHTML=`<svg width="100%" height="${H}" viewBox="0 0 ${W} ${H}">
    ${g}${lx}${ly}
    ${svgLine(pl.l,ygas,W-pl.r,ygas,'var(--gold)',1.5,'6,3')}
    <text x="${W-pl.r-3}" y="${(ygas-3).toFixed(1)}" text-anchor="end" fill="var(--gold)" font-size="9">P.gas</text>
    <path d="${dPc}" fill="none" stroke="var(--acc)" stroke-width="2"/>
    <path d="${dPr}" fill="none" stroke="var(--blue)" stroke-width="2" stroke-dasharray="5,3"/>
    <text x="${(pl.l+8).toFixed(1)}" y="${pl.t+11}" fill="var(--acc)" font-size="9">Pc</text>
    <text x="${(pl.l+8).toFixed(1)}" y="${pl.t+21}" fill="var(--blue)" font-size="9">Pr</text>
    ${hasCav?`<text x="${(W-pl.r-3).toFixed(1)}" y="${pl.t+13}" text-anchor="end" fill="var(--acc)" font-size="11" font-weight="700">⚠ CAVITAZIONE</text>`:''}
    <text x="${(W/2).toFixed(1)}" y="${H-1}" text-anchor="middle" fill="var(--txt3)" font-size="9">Velocità [m/s]</text>
    <text x="8" y="${(H/2).toFixed(1)}" text-anchor="middle" fill="var(--txt3)" font-size="9" transform="rotate(-90,8,${(H/2).toFixed(1)})">P [kPa]</text>
  </svg>`;
}

function renderCavAlert(){
  const el=document.getElementById('cav-summary'); if(!el)return;
  const {bvc,mvc,mvr}=SIM.results;
  const pGas=getPresGas();
  const ps=calcPressures(bvc,mvc,mvr,pGas);
  if(!ps){el.innerHTML='';return;}
  const hasCav=ps.some(p=>p.cav);
  const minMargin=Math.min(...ps.map(p=>p.Pr-pGas));
  el.innerHTML=hasCav
    ?`<div class="alert alert-err"><span>⚠</span><span>Cavitazione rilevata — Pr scende sotto P.gas. Aumenta BVc o pressione serbatoio.</span></div>`
    :`<div class="alert alert-ok"><span>✓</span><span>No cavitazione. Margine: <strong>${minMargin.toFixed(0)} kPa</strong></span></div>`;
}

// ─── Baseline ───
function saveBaseline(){
  const tab=SIM.activeTab;
  if(tab==='all'){alert('Salva la baseline su un tab specifico.');return;}
  if(!SIM.results[tab]){alert('Calcola prima.');return;}
  SIM.baseline[tab]={...SIM.results[tab]};
  const el=document.getElementById(`bl-lbl-${tab}`);
  if(el)el.textContent='Baseline ✓';
  schedSim();
}
function clearBaseline(){
  const tab=SIM.activeTab;
  SIM.baseline[tab]=null;
  const el=document.getElementById(`bl-lbl-${tab}`);
  if(el)el.textContent='Baseline';
  if(SIM.results[tab])renderValvePanel(tab);
}

// ─── Database pistoni ───
let _dbTypeF='all';
function renderDB(q){
  q=(q||'').toLowerCase();
  const el=document.getElementById('piston-list'); if(!el)return;
  const fl=PISTONI.filter(p=>(_dbTypeF==='all'||p.type.toLowerCase()===_dbTypeF)
    &&(!q||[p.brand,p.model,p.type].join(' ').toLowerCase().includes(q)));
  const bc={WP:'#3d9be9',Fox:'#e8453c',Ohlins:'#f0a500',Rock:'#27ae60',KYB:'#e87840',Showa:'#9b59b6',Honda:'#e74c3c'};
  el.innerHTML=fl.map(p=>`<div class="pcard">
    <div class="plogo" style="color:${bc[p.brand]||'var(--txt2)'}">${p.brand.slice(0,3).toUpperCase()}</div>
    <div style="flex:1">
      <div style="font-weight:600;font-size:13px">${p.brand} ${p.model}</div>
      <div style="font-size:10px;color:var(--txt2);font-family:var(--fm);margin-top:1px">D.rod=${p.drod} · D.v=${p.dvalve} · N=${p.nport} · D.bleed=${p.dbleed}</div>
      <div style="margin-top:3px"><span class="badge badge-${p.type==='BVc'?'err':p.type==='MVc'?'blue':'ok'}">${p.type}</span></div>
    </div>
    <button class="usebtn" onclick="applyPiston(${PISTONI.indexOf(p)})">Usa →</button>
  </div>`).join('');
}
function setDBType(t){_dbTypeF=t;renderDB(document.getElementById('db-search')?.value);}
function applyPiston(i){
  const p=PISTONI[i];
  const v=p.type.toLowerCase();
  SIM.geom[v]={drod:p.drod,dvalve:p.dvalve,rport:p.rport,dport:p.dport,wport:p.wport,nport:p.nport,dbleed:p.dbleed,max_clks:p.max_clks};
  ['drod','dvalve','rport','dport','wport','nport','dbleed','max_clks'].forEach(k=>{
    const el=document.getElementById(`${v}_${k}`); if(el)el.value=p[k];
  });
  setValveTab(v); schedSim();
}

// ─── Foto AI ───
async function analyzePhoto(input){
  const file=input?.files?.[0]; if(!file)return;
  const reader=new FileReader();
  reader.onload=async e=>{
    const b64=e.target.result.split(',')[1],mt=file.type||'image/jpeg';
    const prev=document.getElementById('photo-preview');
    if(prev){prev.style.display='block';prev.innerHTML=`<img src="${e.target.result}" style="width:100%;border-radius:8px;border:1px solid var(--line);max-height:130px;object-fit:contain;">`;}
    const st=document.getElementById('ai-status'); if(st)st.textContent='Analisi…';
    const pg=document.getElementById('ai-progress'); if(pg)pg.style.width='35%';
    try{
      const resp=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({model:'claude-sonnet-4-20250514',max_tokens:600,messages:[{role:'user',content:[{type:'image',source:{type:'base64',media_type:mt,data:b64}},{type:'text',text:'Sei esperto sospensioni moto/MTB. Analizza la foto e stima i parametri geometrici. Rispondi SOLO in JSON valido:\n{"identified":"string","drod":num,"dvalve":num,"rport":num,"dport":num,"wport":num,"nport":num,"dbleed":num,"type":"BVc|MVc|MVr","brand":"string","confidence":"low|medium|high","notes":"string"}\nSe non puoi stimare un valore metti null.'}]}]})});
      const data=await resp.json(); const txt=data.content?.[0]?.text||'{}';
      if(pg)pg.style.width='100%'; if(st)st.textContent='';
      let parsed; try{parsed=JSON.parse(txt.trim())}catch{parsed={confidence:'low',notes:'Parsing fallito.'}}
      const cc={high:'var(--green)',medium:'var(--gold)',low:'var(--acc)'}[parsed.confidence]||'var(--txt2)';
      const fields=[['Componente',parsed.identified,''],['D.rod',parsed.drod,'mm'],['D.valve',parsed.dvalve,'mm'],['r.port',parsed.rport,'mm'],['d.port',parsed.dport,'mm'],['N.port',parsed.nport,''],['D.bleed',parsed.dbleed,'mm'],['Tipo',parsed.type,'']].filter(([,v])=>v!=null);
      const res=document.getElementById('ai-results'); if(!res)return;
      res.innerHTML=`<div style="background:var(--bg3);border:1px solid var(--line2);border-radius:8px;padding:10px;margin-top:8px">
        <div style="display:flex;justify-content:space-between;margin-bottom:8px;font-size:10px;letter-spacing:1.5px;text-transform:uppercase">
          <span style="color:var(--txt2)">ANALISI AI</span><span style="color:${cc};font-weight:600">${(parsed.confidence||'').toUpperCase()}</span></div>
        ${fields.map(([k,v,u])=>`<div style="display:flex;justify-content:space-between;padding:3px 0;border-bottom:1px solid rgba(26,32,48,.5);font-size:11px"><span style="color:var(--txt2)">${k}</span><span style="font-family:var(--fm);color:var(--acc)">${v} <span style="color:var(--txt3);font-size:10px">${u}</span></span></div>`).join('')}
        ${parsed.notes?`<div style="margin-top:6px;font-size:11px;color:var(--txt3)">${parsed.notes}</div>`:''}
        <button class="usebtn" style="width:100%;margin-top:8px;border-radius:5px;padding:7px" onclick='applyAIGeom(${JSON.stringify(JSON.stringify(parsed))})'>✓ Applica geometria</button>
      </div>`;
    }catch(e){if(pg)pg.style.width='0%';if(st)st.textContent='Errore API.';}
  };
  reader.readAsDataURL(file);
}
function applyAIGeom(jsonStr){
  const p=JSON.parse(jsonStr);
  const v=(p.type||'mvr').toLowerCase();
  const g=SIM.geom[v]||SIM.geom.mvr;
  ['drod','dvalve','rport','dport','wport','nport','dbleed'].forEach(k=>{if(p[k]!=null)g[k]=p[k];});
  setValveTab(v); schedSim();
  document.getElementById('modal-geom')?.classList.remove('on');
}
function setGeomTab(tab,btn){
  ['db','manual'].forEach(t=>{const el=document.getElementById('gt-'+t);if(el)el.style.display=t===tab?'block':'none';});
  document.querySelectorAll('#geom-seg .sbtn').forEach(b=>b.classList.remove('on'));
  btn.classList.add('on');
}

// ════════════════════════════════════════════════════════════════
// RESIZE + helpers extra
// ════════════════════════════════════════════════════════════════

// Ridisegna i grafici del tab attivo quando il pannello si ridimensiona
let _resizeTimer = null;
if(typeof ResizeObserver !== 'undefined'){
  const ro = new ResizeObserver(()=>{
    clearTimeout(_resizeTimer);
    _resizeTimer = setTimeout(()=>{
      const tab = SIM.activeTab;
      if(tab && tab !== 'all' && SIM.results[tab]) renderValvePanel(tab);
      else if(tab === 'all') renderAllTab();
    }, 150);
  });
  // Osserva sim-right una volta che l'app è caricata
  document.addEventListener('DOMContentLoaded',()=>{
    const sr = document.getElementById('view-sim');
    if(sr) ro.observe(sr);
  });
}

// buildSimUI — chiamata da index.html nav()
function buildSimUI(){
  buildPressPanel();
  buildRegPanel();
}
