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
// Modello: piastra anulare con carico distribuito su r.port, incastro al raggio interno (clamp)
// Formula Roark: y(r) = q*a⁴/(64*D) * f(r/a) dove D = E*t³/(12*(1-ν²))
// Per stack: ogni lamella è caricata dalla forza trasmessa da quella sopra
// Restituisce array di profili [{force_kgf, shims:[{d,t,n,id_int, y_edge_mm, y_profile:[{r,y}]}]}]
function calcShimDeflection(shims_calc, geom, pts){
  const E = 206e9, nu = 0.3;
  const rp_mm = geom.rport;      // raggio interno carico (mm)
  const F_max_kgf = pts.length ? pts[Math.floor(pts.length*0.6)].fc : 50;  // usa ~60% Fmax per display

  // Passi di forza: 0, 25%, 50%, 75%, 100% di F_max_display
  const F_steps = [0, 0.25, 0.5, 0.75, 1.0].map(f=>f*F_max_kgf);

  // Calcola rigidità stack cumulativa
  const shimsSorted = [...shims_calc].sort((a,b)=>b.d-a.d); // dalla più grande alla più piccola

  const profiles = F_steps.map(F_kgf=>{
    const F_N = F_kgf * 9.80665;  // Newton totali sulla valvola

    // Calcola deflessione cumulativa per ogni lamella
    // La lamella #1 (più grande) riceve la pressione, le altre la scaricano
    let cumY = 0;  // deflessione accumulata dalle lamelle più grandi
    const shimData = shimsSorted.map((s, idx)=>{
      const ro = s.d / 2;          // mm raggio esterno
      const ri = (s.id_int||6)/2;  // mm raggio interno (clamp)
      const t  = s.t;              // mm spessore
      if(ro<=0||t<=0) return {d:s.d,t,n:s.n,id_int:s.id_int||6,y_edge:0,y_profile:[]};

      // Solo le lamelle che coprono la porta contribuiscono alla flessione
      const active = ro > rp_mm * 0.9;
      if(!active) return {d:s.d,t,n:s.n,id_int:s.id_int||6,y_edge:cumY,y_profile:[]};

      // Rigidità flessionale piastra anulare
      const D = E * (t*1e-3)**3 / (12*(1-nu**2));  // N·m

      // Forza su questa lamella = totale / N_shims_attivi (approssimazione)
      const n_active = shimsSorted.filter(x=>x.d/2 > rp_mm*0.9).length || 1;
      const F_shim = F_N / n_active * s.n;

      // y_edge: deflessione al bordo esterno (raggio ro)
      // Approx viga a sbalzo circolare caricata al raggio a=rp_mm, incastrata a ri
      const a  = rp_mm * 1e-3;  // m, raggio carico
      const b  = ri * 1e-3;     // m, raggio incastro
      const r0 = ro * 1e-3;     // m, raggio esterno (libero)
      // Formula semplificata per piastra anulare:
      const y_m = F_shim * a**2 / (4*Math.PI*D) * (
        Math.log(a/Math.max(b,a*0.1)) +
        (a**2 - r0**2)/(2*a**2) * (1 - 2*Math.log(a/Math.max(r0,a*0.01)))
      );
      const y_mm = Math.abs(y_m) * 1000; // mm

      // Profilo radiale: campiona da ri a ro
      const npts_r = 12;
      const y_profile = [];
      for(let k=0;k<=npts_r;k++){
        const r = ri + (ro-ri)*k/npts_r;  // mm
        const r_m = r*1e-3;
        // Interpolazione lineare semplificata: y varia da 0 (al clamp) a y_mm (al bordo porto)
        const y_r = y_mm * Math.max(0, (r_m-b)) / Math.max(a-b, 1e-6);
        y_profile.push({r, y: Math.min(y_r, y_mm*2)});
      }

      cumY += y_mm;
      return {d:s.d, t, n:s.n, id_int:s.id_int||6, y_edge:cumY, y_profile};
    });

    return {force:F_kgf, shims:shimData};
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
  if(tab==='compare') renderCompareTab();
  else if(tab!=='all') renderValvePanel(tab);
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

// ─── 1. Shim deflection — vista laterale amplificata 20x ───
// Ogni lamella = rettangolo con spessore reale + curva di flessione colorata
function drawShimDeflection(elId, shimPts, geom, col){
  const el = document.getElementById(elId);
  if(!el) return;

  // Usa l'ultimo profilo (forza massima ~60%)
  const lastProfile = shimPts?.[shimPts.length-1];
  const shims = lastProfile?.shims?.filter(s=>s.d>0&&s.t>0) || [];
  if(!shims.length){
    el.innerHTML='<div class="chart-empty" style="height:300px">Inserisci lo shim stack</div>';
    return;
  }

  const AMP = 20;
  const W = Math.max(el.clientWidth||0, el.parentElement?.clientWidth||0, el.closest('.step-content')?.clientWidth||0)||400;
  const H = 300;
  const pl = {t:26, r:18, b:38, l:52};
  const cW = W-pl.l-pl.r, cH = H-pl.t-pl.b;

  // Costruisce stack dal basso: lamelle ordinate per diametro decrescente
  const sortedShims = [...shims].sort((a,b)=>b.d-a.d);
  let zCursor = 0;
  const shimStack = sortedShims.map(s=>{ const z0=zCursor; zCursor+=s.t; return {...s,z0}; });
  const totalThick = zCursor;

  // Range Y: spessore totale + deflessione amplificata max
  const maxDeflAmp = Math.max(...shims.map(s=>(s.y_edge||0)*AMP), totalThick*0.3);
  const yRange = totalThick + maxDeflAmp * 1.5;
  const maxR = Math.max(...shims.map(s=>s.d/2)) * 1.06;

  const sx = r => pl.l + (r/maxR)*cW;
  const sy = z => pl.t + cH - (z/yRange)*cH;

  const palette = [
    '#e8453c','#ff6b35','#f0a030','#d4c840','#7dc83c',
    '#29c97a','#2ac8c0','#3b8eea','#7060e8','#c060d0',
    '#e060a0','#ff8060','#60d0a0','#60a8ff'
  ];

  let svg = '';

  // Linee guida verticali
  const rp=geom.rport, dp=geom.dport;
  const ri_cl = (shims[0]?.id_int||6)/2;
  [[ri_cl,'rgba(255,255,255,.15)','clamp'],
   [rp,   'rgba(59,142,234,.45)', 'r.port'],
   [rp+dp,'rgba(59,142,234,.22)', '+d.port']
  ].forEach(([r,c,lbl])=>{
    svg += `<line x1="${sx(r).toFixed(1)}" y1="${pl.t}" x2="${sx(r).toFixed(1)}" y2="${pl.t+cH}" stroke="${c}" stroke-width="1" stroke-dasharray="3,3"/>`;
    svg += `<text x="${sx(r).toFixed(1)}" y="${pl.t-6}" text-anchor="middle" fill="${c}" font-size="9" font-family="JetBrains Mono,monospace">${lbl}</text>`;
  });

  // Linea base (z=0)
  svg += `<line x1="${pl.l}" y1="${sy(0).toFixed(1)}" x2="${pl.l+cW}" y2="${sy(0).toFixed(1)}" stroke="rgba(255,255,255,.1)" stroke-width="1"/>`;

  // Disegna ogni lamella
  shimStack.forEach((s,idx)=>{
    const c = palette[idx % palette.length];
    const x1=sx(s.id_int/2||6), x2=sx(s.d/2);
    const yt=sy(s.z0+s.t), yb=sy(s.z0);
    const rh = Math.max(Math.abs(yb-yt), 2);

    // Corpo lamella (rettangolo con spessore reale)
    svg += `<rect x="${x1.toFixed(1)}" y="${yt.toFixed(1)}" width="${(x2-x1).toFixed(1)}" height="${rh.toFixed(1)}" fill="${c}" opacity="0.22" rx="0"/>`;
    // Bordo superiore
    svg += `<line x1="${x1.toFixed(1)}" y1="${yt.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${yt.toFixed(1)}" stroke="${c}" stroke-width="2" opacity="0.7"/>`;
    // Bordo inferiore
    svg += `<line x1="${x1.toFixed(1)}" y1="${yb.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${yb.toFixed(1)}" stroke="${c}" stroke-width="1" opacity="0.35"/>`;

    // Curva di flessione amplificata
    const prof = s.y_profile||[];
    if(prof.length>=2 && s.y_edge>0){
      const pts_d = prof.map(pt=>({
        x: sx(pt.r),
        y: sy(s.z0 + s.t + pt.y*AMP)  // flessione verso l'alto
      }));
      const path = pts_d.map((p,i)=>(i?'L':'M')+p.x.toFixed(1)+','+p.y.toFixed(1)).join('');
      svg += `<path d="${path}" fill="none" stroke="${c}" stroke-width="2.5" stroke-linecap="round" opacity="0.95"/>`;
      // Punto al bordo portuale
      const borderPt = pts_d[Math.round(pts_d.length*0.5)];
      if(borderPt) svg+=`<circle cx="${borderPt.x.toFixed(1)}" cy="${borderPt.y.toFixed(1)}" r="3" fill="${c}" opacity="0.9"/>`;
    }

    // Label ø se c'è spazio
    if(x2-x1>20){
      svg+=`<text x="${((x1+x2)/2).toFixed(1)}" y="${(yt-3).toFixed(1)}" text-anchor="middle" fill="${c}" font-size="9.5" font-family="JetBrains Mono,monospace" opacity="0.85">ø${s.d}×${s.t}</text>`;
    }
  });

  // Profili intermedi (forze 25%,50%,75%) — linee sottili trasparenti
  shimPts.slice(1,-1).forEach((prof,pi)=>{
    shimStack.forEach((s,idx)=>{
      const pd=prof.shims.find(x=>x.d===s.d);
      if(!pd||!pd.y_profile?.length||!pd.y_edge) return;
      const c=palette[idx%palette.length];
      const alpha=0.12+pi*0.08;
      const pts_i=pd.y_profile.map(pt=>({x:sx(pt.r),y:sy(s.z0+s.t+pt.y*AMP)}));
      const path=pts_i.map((p,i)=>(i?'L':'M')+p.x.toFixed(1)+','+p.y.toFixed(1)).join('');
      svg+=`<path d="${path}" fill="none" stroke="${c}" stroke-width="1" opacity="${alpha}"/>`;
    });
  });

  // Assi
  svg+=`<line x1="${pl.l}" y1="${pl.t+cH}" x2="${pl.l+cW}" y2="${pl.t+cH}" stroke="var(--line2)" stroke-width="1"/>`;
  svg+=`<line x1="${pl.l}" y1="${pl.t}" x2="${pl.l}" y2="${pl.t+cH}" stroke="var(--line2)" stroke-width="1"/>`;

  [0,maxR*0.25,maxR*0.5,maxR*0.75,maxR].forEach(r=>{
    svg+=`<text x="${sx(r).toFixed(1)}" y="${H-4}" text-anchor="middle" fill="var(--txt3)" font-size="10" font-family="JetBrains Mono,monospace">${r.toFixed(0)}</text>`;
  });
  [0,totalThick*0.5,totalThick].forEach(z=>{
    svg+=`<text x="${(pl.l-4).toFixed(1)}" y="${(sy(z)+4).toFixed(1)}" text-anchor="end" fill="var(--txt3)" font-size="10" font-family="JetBrains Mono,monospace">${z.toFixed(2)}</text>`;
  });

  svg+=`<text x="${(pl.l+cW/2).toFixed(1)}" y="${H}" text-anchor="middle" fill="var(--txt3)" font-size="10">Raggio [mm]</text>`;
  svg+=`<text x="10" y="${(pl.t+cH/2).toFixed(1)}" text-anchor="middle" fill="var(--txt3)" font-size="10" transform="rotate(-90,10,${(pl.t+cH/2).toFixed(1)})">Z [mm]</text>`;
  svg+=`<text x="${(pl.l+cW-2).toFixed(1)}" y="${pl.t+11}" text-anchor="end" fill="rgba(255,255,255,.25)" font-size="10">flex ×${AMP}</text>`;
  svg+=`<text x="${(pl.l+8).toFixed(1)}" y="${pl.t+11}" fill="${col}" font-size="11" font-weight="600">F≈${lastProfile?.force?.toFixed(0)||'—'} kgf</text>`;

  el.innerHTML=`<svg width="100%" height="${H}" viewBox="0 0 ${W} ${H}">${svg}</svg>`;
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

  const blPath=blPts?svgPath(blPts,sx,sy,'fc','var(--gold)',1.5,'8,4'):'';
  el.innerHTML=`<svg width="100%" height="${H}" viewBox="0 0 ${W} ${H}">
    ${g}${lx}${ly}
    ${svgPath(pts,sx,sy,'fw','rgba(92,104,128,.5)',1.5,'5,3')}
    ${svgPath(pts,sx,sy,'fcs','rgba(92,104,128,.7)',1.5,'3,4')}
    ${svgPath(pts,sx,sy,'fc',col,'',2.5)}
    ${blPath}
    <text x="${(W/2).toFixed(1)}" y="${H-1}" text-anchor="middle" fill="var(--txt3)" font-size="9">Velocità [m/s]</text>
    <text x="8" y="${(H/2).toFixed(1)}" text-anchor="middle" fill="var(--txt3)" font-size="9" transform="rotate(-90,8,${(H/2).toFixed(1)})">Forza [kgf]</text>
  </svg>`;
  // Aggiunge il marker come layer separato (aggiornato dallo slider senza ridisegno)
  _updateDampMarker(elId, pts, col);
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

// ─── Slider velocità — logaritmico 0.01→umax ───
// Il range va da 0→100, mappa su log(0.01)→log(umax)
function velSliderToU(val, umax){
  const pct = parseInt(val)/100;
  return 0.01 * Math.exp(pct * Math.log(umax/0.01));
}
function velUToSlider(U, umax){
  return Math.round(Math.log(U/0.01) / Math.log(umax/0.01) * 100);
}

function updateVelSlider(){
  const r = document.getElementById('vel-range'); if(!r) return;
  SIM.lastVelU = velSliderToU(r.value, SIM.umax||10);

  // Sincronizza tutti gli slider e i display
  ['','bvc','mvc','mvr','all'].forEach(s=>{
    const ri = document.getElementById('vel-range'+(s?'-'+s:''));
    const vi = document.getElementById('vel-val'+(s?'-'+s:''));
    if(ri && ri!==r) ri.value = r.value;
    if(vi) vi.textContent = SIM.lastVelU.toFixed(2);
  });

  // Aggiorna preset buttons attivi
  document.querySelectorAll('.vel-preset').forEach(btn=>{
    const v = parseFloat(btn.dataset.v);
    btn.classList.toggle('on', Math.abs(v - SIM.lastVelU) < v*0.15);
  });

  _refreshVelDisplay();
}

function setVelPreset(v){
  SIM.lastVelU = v;
  const sliderVal = velUToSlider(v, SIM.umax||10);
  ['','bvc','mvc','mvr','all'].forEach(s=>{
    const ri = document.getElementById('vel-range'+(s?'-'+s:''));
    const vi = document.getElementById('vel-val'+(s?'-'+s:''));
    if(ri) ri.value = sliderVal;
    if(vi) vi.textContent = v.toFixed(2);
  });
  document.querySelectorAll('.vel-preset').forEach(btn=>{
    btn.classList.toggle('on', Math.abs(parseFloat(btn.dataset.v)-v)<0.01);
  });
  _refreshVelDisplay();
}

function _refreshVelDisplay(){
  const tab = SIM.activeTab;
  if(tab==='compare'){ renderCompareCharts(); return; }

  if(tab==='all'){
    const {bvc,mvc,mvr}=SIM.results; if(!bvc||!mvc||!mvr) return;
    const pC=bvc.pts.map((p,i)=>({...p,
      fc:p.fc+(mvc.pts[i]?.fc||0), fw:p.fw+(mvc.pts[i]?.fw||0),
      fcs:p.fcs+(mvc.pts[i]?.fcs||0), C:(p.fc+(mvc.pts[i]?.fc||0))/p.U
    }));
    updateVelKPI('vel-kpi-all', pC);
    // Aggiorna solo il marker nei grafici all
    _updateDampMarker('chart-all', pC, 'var(--gold)');
    return;
  }

  const res=SIM.results[tab]; if(!res) return;
  const colMap={bvc:'var(--acc)',mvc:'var(--blue)',mvr:'var(--green)'};
  const col = colMap[tab];
  updateVelKPI(`vel-kpi-${tab}`, res.pts);
  // Aggiorna solo il marker senza ridisegnare
  _updateDampMarker(`chart-damp-${tab}`, res.pts, col);
}

// Aggiorna solo il gruppo marker nel grafico damping (evita ridisegno completo)
function _updateDampMarker(chartId, pts, col){
  const svg = document.querySelector(`#${chartId} svg`); if(!svg) return;
  // Rimuovi vecchio marker
  svg.querySelectorAll('.vel-marker').forEach(e=>e.remove());
  // Calcola nuovo
  const W=parseInt(svg.getAttribute('viewBox')?.split(' ')[2])||580;
  const H=parseInt(svg.getAttribute('viewBox')?.split(' ')[3])||220;
  const pl={t:12,r:16,b:30,l:52};
  const cW=W-pl.l-pl.r, cH=H-pl.t-pl.b;
  const maxU=Math.max(...pts.map(p=>p.U));
  const maxF=Math.max(...pts.map(p=>p.fcs))*1.08;
  const sx=u=>pl.l+(u/maxU)*cW;
  const sy=f=>pl.t+cH-(f/maxF)*cH;
  const U=SIM.lastVelU, fc=interpPts(pts,U,'fc');
  const mx=sx(U), my=sy(fc);
  // Crea nuovo gruppo marker
  const ns='http://www.w3.org/2000/svg';
  const g=document.createElementNS(ns,'g'); g.classList.add('vel-marker');
  const line=document.createElementNS(ns,'line');
  line.setAttribute('x1',mx); line.setAttribute('x2',mx);
  line.setAttribute('y1',pl.t); line.setAttribute('y2',pl.t+cH);
  line.setAttribute('stroke','var(--gold)'); line.setAttribute('stroke-width','1');
  line.setAttribute('opacity','.5'); line.setAttribute('stroke-dasharray','3,3');
  const circ=document.createElementNS(ns,'circle');
  circ.setAttribute('cx',mx); circ.setAttribute('cy',my);
  circ.setAttribute('r','5'); circ.setAttribute('fill','var(--gold)');
  const txt=document.createElementNS(ns,'text');
  txt.setAttribute('x',mx+8); txt.setAttribute('y',my-5);
  txt.setAttribute('fill','var(--gold)'); txt.setAttribute('font-size','11');
  txt.setAttribute('font-family','JetBrains Mono,monospace');
  txt.textContent=`${fc.toFixed(0)} kgf`;
  g.append(line,circ,txt); svg.appendChild(g);
}

// ─── KPI al cursore con U corrente ───
function updateVelKPI(elId, pts){
  const el=document.getElementById(elId); if(!el) return;
  const U=SIM.lastVelU;
  const fc=interpPts(pts,U,'fc'), fw=interpPts(pts,U,'fw'), fcs=interpPts(pts,U,'fcs');
  const C=interpPts(pts,U,'C'), Yp=interpPts(pts,U,'Yport'), Ac=interpPts(pts,U,'Aclk');
  el.innerHTML=`
    <div class="kpi-card" style="grid-column:span 2">
      <div class="kpi-lbl">Velocità cursore</div>
      <div class="kpi-val" style="color:var(--gold);font-size:18px">${U.toFixed(3)} <span style="font-size:11px;color:var(--txt3)">m/s</span></div>
    </div>
    ${[
      {l:'F setting',v:fc.toFixed(1),u:'kgf',c:'var(--acc)'},
      {l:'F wide open',v:fw.toFixed(1),u:'kgf',c:'var(--txt2)'},
      {l:'F chiuso',v:fcs.toFixed(1),u:'kgf',c:'rgba(92,104,128,.7)'},
      {l:'Coeff. C',v:C.toFixed(1),u:'kgf·s/m',c:'var(--gold)'},
      {l:'Y.port',v:Yp.toFixed(3),u:'mm',c:'var(--blue)'},
      {l:'A.clk',v:Ac.toFixed(2),u:'mm²',c:'var(--green)'},
    ].map(x=>`<div class="kpi-card">
      <div class="kpi-lbl">${x.l}</div>
      <div class="kpi-val" style="color:${x.c};font-size:15px">${x.v} <span style="font-size:10px;color:var(--txt3)">${x.u}</span></div>
    </div>`).join('')}`;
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

// ════════════════════════════════════════════════════════════════
// CONFRONTO TARATURE
// ════════════════════════════════════════════════════════════════

// Apre il tab confronto e carica le tarature del mezzo corrente
function renderCompareTab(){
  const el = document.getElementById('vp-compare');
  if(!el) return;

  // Raccoglie tarature: interventi con tuning del mezzo corrente
  const mezId = CTX?.mezId;
  let lavori = [];
  if(mezId && typeof DB !== 'undefined'){
    lavori = (DB.interventi||[]).filter(i=>
      i.mezzoId===mezId &&
      (i.tipi||[]).some(t=>t==='tun_forc'||t==='tun_mono') &&
      (i.tf_mvr||i.tm_mvr)
    ).sort((a,b)=>(b.data||'').localeCompare(a.data||''));
  }

  // Taratura corrente dal sim
  const curr = {
    id:'__current__',
    data:'Attuale',
    label:'Setup attuale',
    pts_mvr: SIM.results.mvr?.pts||null,
    pts_mvc: SIM.results.mvc?.pts||null,
    pts_bvc: SIM.results.bvc?.pts||null,
    col:'var(--gold)',
    selected:true,
  };

  // Converte intervento in set di curve
  const lavToEntry = (lav, idx)=>{
    const cols=['var(--acc)','var(--blue)','var(--green)','var(--purple)','var(--acc2)','#40c8c8','#c8a040'];
    return {
      id: lav.id,
      data: lav.data||'—',
      label: lav.data + (lav.tf_lsc!==undefined?` (LSC:${lav.tf_lsc} LSR:${lav.tf_lsr})`:''),
      lav,
      col: cols[idx % cols.length],
      selected: idx < 3,  // seleziona le ultime 3 di default
    };
  };

  const entries = [curr, ...lavori.slice(0,8).map(lavToEntry)];
  window._compareEntries = entries;

  el.innerHTML = `
    <div class="rbody">
      <div style="padding:14px 18px;border-bottom:1px solid var(--line);display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:9px">
        <div>
          <div style="font-family:var(--fn);font-size:20px;letter-spacing:2px;color:var(--gold)">★ CONFRONTO TARATURE</div>
          <div style="font-size:12px;color:var(--txt3);margin-top:3px">
            ${mezId?(DB.mezzi.find(m=>m.id===mezId)||({})).marca+' '+(DB.mezzi.find(m=>m.id===mezId)||{}).modello||'Nessun mezzo selezionato':'Apri dal mezzo per vedere lo storico'}
          </div>
        </div>
        <div style="font-size:12px;color:var(--txt3)">Seleziona le tarature da confrontare</div>
      </div>

      <!-- Lista tarature selezionabili -->
      <div style="padding:14px 18px;border-bottom:1px solid var(--line)">
        <div id="compare-list" style="display:flex;flex-wrap:wrap;gap:8px">
          ${entries.map((e,i)=>`
            <button class="compare-entry${e.selected?' sel':''}" data-idx="${i}"
              style="border-color:${e.col};${e.selected?`background:rgba(from ${e.col} r g b / 0.08);color:${e.col}`:''}"
              onclick="toggleCompareEntry(${i})">
              <span style="display:block;font-size:11px;opacity:.7;margin-bottom:2px">${e.data}</span>
              <span style="font-weight:600;font-size:13px">${i===0?'Setup attuale':'T-'+i}</span>
              ${e.lav?.tf_lsc!==undefined?`<span style="display:block;font-size:10px;margin-top:2px;opacity:.6">LSC:${e.lav.tf_lsc} LSR:${e.lav.tf_lsr}</span>`:''}
            </button>`).join('')}
        </div>
      </div>

      <!-- Grafici sovrapposti -->
      <div style="padding:14px 18px">
        <div style="font-size:11px;letter-spacing:1.5px;text-transform:uppercase;color:var(--txt3);margin-bottom:10px;font-weight:600">MVr — Rimbalzo</div>
        <div id="cmp-chart-mvr" style="background:var(--bg3);border:1px solid var(--line2);border-radius:6px;margin-bottom:14px">
          <div class="chart-empty" style="height:220px">Calcola prima il simulatore</div></div>

        <div style="font-size:11px;letter-spacing:1.5px;text-transform:uppercase;color:var(--txt3);margin-bottom:10px;font-weight:600">MVc — Compressione pistone</div>
        <div id="cmp-chart-mvc" style="background:var(--bg3);border:1px solid var(--line2);border-radius:6px;margin-bottom:14px">
          <div class="chart-empty" style="height:220px"></div></div>

        <div style="font-size:11px;letter-spacing:1.5px;text-transform:uppercase;color:var(--txt3);margin-bottom:10px;font-weight:600">BVc — Compressione base</div>
        <div id="cmp-chart-bvc" style="background:var(--bg3);border:1px solid var(--line2);border-radius:6px;margin-bottom:14px">
          <div class="chart-empty" style="height:220px"></div></div>

        <!-- Legenda -->
        <div id="cmp-legend" style="display:flex;flex-wrap:wrap;gap:10px;margin-top:8px"></div>
      </div>
    </div>`;

  renderCompareCharts();
}

function toggleCompareEntry(idx){
  if(!window._compareEntries) return;
  const e = window._compareEntries[idx];
  if(!e) return;
  // Setup attuale sempre visibile
  if(idx===0){ e.selected=true; return; }
  e.selected = !e.selected;
  const btn = document.querySelector(`.compare-entry[data-idx="${idx}"]`);
  if(btn){
    btn.classList.toggle('sel', e.selected);
    if(e.selected){
      btn.style.borderColor = e.col;
      btn.style.background = `rgba(255,255,255,0.05)`;
      btn.style.color = e.col;
    } else {
      btn.style.borderColor='';
      btn.style.background='';
      btn.style.color='';
    }
  }
  renderCompareCharts();
}

function renderCompareCharts(){
  const entries = (window._compareEntries||[]).filter(e=>e.selected);
  if(!entries.length) return;

  // Per ogni valvola
  ['mvr','mvc','bvc'].forEach(valve=>{
    const el = document.getElementById(`cmp-chart-${valve}`); if(!el) return;

    // Raccoglie curve: setup attuale da SIM.results, storico da intervento
    const curves = entries.map(e=>{
      let pts = null;
      if(e.id==='__current__'){
        pts = SIM.results[valve]?.pts||null;
      } else if(e.lav){
        // Ricostruisce la curva dall'intervento salvato usando lo stesso calcCurve
        pts = reconstructCurveFromLav(e.lav, valve);
      }
      return {pts, col:e.col, label:e.label, id:e.id};
    }).filter(c=>c.pts?.length);

    if(!curves.length){
      el.innerHTML='<div class="chart-empty" style="height:220px">Nessun dato</div>';
      return;
    }

    drawCompareChart(el, curves, valve);
  });

  // Legenda
  const leg = document.getElementById('cmp-legend');
  if(leg) leg.innerHTML = entries.map(e=>`
    <div style="display:flex;align-items:center;gap:6px;font-size:12px">
      <div style="width:22px;height:3px;background:${e.col};border-radius:2px;flex-shrink:0"></div>
      <span style="color:${e.col}">${e.label}</span>
    </div>`).join('');
}

function reconstructCurveFromLav(lav, valve){
  // Tenta di ricostruire la curva dalle informazioni salvate nell'intervento
  // Usa geometria e shim salvati
  const parseStack=(str)=>{
    if(!str) return DEF_SHIMS();
    return str.split(',').map(s=>{
      const sl=s.trim().split('/'), p=parseShim(sl[0]);
      return p?{raw:sl[0],d:p.d,t:parseFloat(sl[1])||.1,n:p.n,id_int:6}:null;
    }).filter(Boolean);
  };
  const shimMap={
    mvr: parseStack(lav.tf_mvr||lav.tm_mvr),
    mvc: parseStack(lav.tf_mvc||lav.tm_mvc),
    bvc: parseStack(lav.tf_bvc||lav.tm_bvc),
  };
  const shims = getShimsCalc(shimMap[valve]||[]);
  if(!shims.length) return null;

  // Usa geometria corrente (è la stessa fisica) con registri dall'intervento
  const regsLav = {
    lsc_n:  lav.tf_lsc??lav.tm_lsc??SIM.regs.lsc_n,
    lsc_max:SIM.regs.lsc_max,
    hsc_pre:lav.tf_hsc??0,
    hsc_k:  SIM.regs.hsc_k,
    hsc_d:  0,
    lsr_n:  lav.tf_lsr??lav.tm_lsr??SIM.regs.lsr_n,
    lsr_max:SIM.regs.lsr_max,
    mvc_n:  lav.mvc_clk??SIM.regs.mvc_n,
    mvc_max:SIM.regs.mvc_max,
    hsr_n:0, hsr_max:10,
  };
  try{
    const valveKey = valve==='mvr'?'MVr':valve==='mvc'?'MVc':'BVc';
    const res = calcCurve(valveKey, SIM.geom[valve], shims, regsLav, SIM.oil, SIM.umax, 30);
    return res.pts;
  }catch(e){ return null; }
}

function drawCompareChart(el, curves, valve){
  const W = Math.max(el.clientWidth||0, el.parentElement?.clientWidth||0)||600;
  const H = 220;
  const pl={t:12,r:16,b:30,l:52};
  const cW=W-pl.l-pl.r, cH=H-pl.t-pl.b;

  const allPts = curves.flatMap(c=>c.pts);
  const maxU = Math.max(...allPts.map(p=>p.U));
  const maxF = Math.max(...allPts.map(p=>p.fcs))*1.08;
  const sx=u=>pl.l+(u/maxU)*cW;
  const sy=f=>pl.t+cH-(f/maxF)*cH;

  let svg='';
  // Griglia
  for(let i=0;i<=4;i++){
    const fv=maxF/4*i, y=sy(fv);
    svg+=`<line x1="${pl.l}" x2="${pl.l+cW}" y1="${y.toFixed(1)}" y2="${y.toFixed(1)}" stroke="var(--line)" stroke-width="1"/>`;
    svg+=`<text x="${(pl.l-4).toFixed(1)}" y="${(y+4).toFixed(1)}" text-anchor="end" fill="var(--txt3)" font-size="10" font-family="JetBrains Mono,monospace">${Math.round(fv)}</text>`;
  }
  for(let u=0;u<=maxU;u+=Math.ceil(maxU/5)){
    svg+=`<text x="${sx(u).toFixed(1)}" y="${H-4}" text-anchor="middle" fill="var(--txt3)" font-size="10" font-family="JetBrains Mono,monospace">${u.toFixed(0)}</text>`;
  }

  // Curve — setup attuale più spesso
  curves.forEach((c,ci)=>{
    const isCurr = c.id==='__current__';
    const sw = isCurr ? 2.5 : 1.5;
    const dash = isCurr ? '' : (ci%2===0?'':'6,3');
    const d = c.pts.map((p,i)=>(i?'L':'M')+sx(p.U).toFixed(1)+','+sy(p.fc).toFixed(1)).join('');
    svg+=`<path d="${d}" fill="none" stroke="${c.col}" stroke-width="${sw}" stroke-linecap="round" ${dash?`stroke-dasharray="${dash}"`:''}/>`;

    // Marker velocità corrente
    const U=SIM.lastVelU, fc=interpPts(c.pts,U,'fc');
    svg+=`<circle cx="${sx(U).toFixed(1)}" cy="${sy(fc).toFixed(1)}" r="${isCurr?5:3.5}" fill="${c.col}" opacity="${isCurr?1:.7}"/>`;
    if(isCurr){
      svg+=`<line x1="${sx(U).toFixed(1)}" y1="${pl.t}" x2="${sx(U).toFixed(1)}" y2="${pl.t+cH}" stroke="var(--gold)" stroke-width="1" opacity=".4" stroke-dasharray="3,3"/>`;
    }
  });

  svg+=`<text x="${(pl.l+cW/2).toFixed(1)}" y="${H-1}" text-anchor="middle" fill="var(--txt3)" font-size="10">Velocità [m/s]</text>`;
  svg+=`<text x="8" y="${(pl.t+cH/2).toFixed(1)}" text-anchor="middle" fill="var(--txt3)" font-size="10" transform="rotate(-90,8,${(pl.t+cH/2).toFixed(1)})">Forza [kgf]</text>`;

  el.innerHTML=`<svg width="100%" height="${H}" viewBox="0 0 ${W} ${H}">${svg}</svg>`;
}
