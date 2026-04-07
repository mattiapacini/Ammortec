'use strict';
// ════════════════════════════════════════════════════════════════
// SIM_V8.JS — Simulatore Ammortec v8
// Struttura: Compressione | Ritorno | Riepilogo
// Fisica: BVc (porte+stack+LSC+HSC) | MVc (porte+stack+ago) | MVr (porte+stack+LSR+HSR)
// Tema: bianco, help inline, frecce stack
// ════════════════════════════════════════════════════════════════

// ── Dati REF: KTM 450 EXC-F MVr, 10 click, 50°C, 14cSt ──
// [U_rod m/s, Fshaft kgf, A_clk mm²]
const REF_PTS = [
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
const REF_GEOM = {
  drod:12, dvalve:34, rport:6, dport:7, wport:6.5, nport:3,
  dbleed:4.5, max_clks:20, n_clk:10,
  cst40:14, cst100:5.6, sg:0.85, toil:50,
  Ap: Math.PI/4*((34e-3)**2-(12e-3)**2)
};

const OIL_PRESETS = {
  m5:   {cst40:14,  cst100:5.6,  sg:.850, nome:'Motul 5W'},
  m25:  {cst40:9,   cst100:3.5,  sg:.840, nome:'Motul 2.5W'},
  wp5:  {cst40:15,  cst100:5.8,  sg:.852, nome:'WP 5W'},
  br5:  {cst40:18,  cst100:6.0,  sg:.860, nome:'Bel-Ray 5W'},
  sl25: {cst40:8.5, cst100:3.2,  sg:.843, nome:'Silkolene 2.5W'},
};

// ── Stato simulatore ──
const SIM8 = {
  vehType: 'moto',   // moto | mtb
  activeTab: 'comp', // comp | ret | summary

  // Geometria comune (D.rod, D.valve uguali per tutte le valvole dello stesso ammortizzatore)
  drod:   12,  // mm — diametro stelo
  dvalve: 34,  // mm — diametro interno corpo

  // Olio e pressurizzazione (globali)
  oil: {cst40:14, cst100:5.6, sg:.85, toil:50},
  press: {
    type: 'bladder',       // bladder | ics | fork_air
    bladder_psi: 180,
    bladder_len: 100,
    ics_k: 2.25, ics_p0: 0,
    fork_air_psi: 0,
  },

  // BVc — Base Valve Compression
  bvc: {
    rport:6, dport:2.5, wport:8.5, nport:6, hdeck:2, dleak:0, dthrt:2, nthrt:6,
    dbleed:4.5, max_clks:20, n_clk:10,
    hsc_pre:2.25, hsc_d:10, hsc_k:0,
    shims: [],
    id_int: 6, float: 0,
  },

  // MVc — Mid Valve Compression
  mvc: {
    rport:10.5, dport:11.2, wport:17.5, nport:4, hdeck:3, dleak:0, dthrt:7.9, nthrt:4,
    dbleed:4.5, max_clks:20, n_clk:10,
    hsc_pre:0, hsc_d:0, hsc_k:0,
    shims: [],
    id_int: 12, float: 0,
  },

  // MVr — Mid Valve Rebound
  mvr: {
    rport:6.5, dport:4, wport:5.5, nport:4, hdeck:3.7, dleak:0, dthrt:0, nthrt:0,
    dbleed:4.5, max_clks:20, n_clk:10,
    hsr_n:0, hsr_max:10,
    shims: [],
    id_int: 8, float: 0,
  },

  umax: 3,
  quality: 'std',
  results: {bvc:null, mvc:null, mvr:null},
  baselines: [],   // array di {label, bvc, mvc, mvr, col}
  lastU: 1.0,
  calcTimer: null,
};

// Default shim stacks dai dati Excel midvalve
const DEF_SHIMS = {
  bvc: () => [
    {raw:'3x18',d:18,t:.30,n:3,id_int:6},{raw:'16',d:16,t:.20,n:1,id_int:6},
    {raw:'14',d:14,t:.20,n:1,id_int:6},{raw:'12',d:12,t:.20,n:1,id_int:6},
    {raw:'10',d:10,t:.20,n:1,id_int:6},{raw:'2x8',d:8,t:.20,n:2,id_int:6},
    {raw:'8',d:8,t:3.0,n:1,id_int:6},
  ],
  mvc: () => [
    {raw:'8x44',d:44,t:.25,n:8,id_int:12},{raw:'2x44',d:44,t:.20,n:2,id_int:12},
    {raw:'37',d:37,t:.15,n:1,id_int:12},{raw:'30',d:30,t:.15,n:1,id_int:12},
    {raw:'2x44',d:44,t:.25,n:2,id_int:12},{raw:'40',d:40,t:.25,n:1,id_int:12},
    {raw:'38',d:38,t:.25,n:1,id_int:12},{raw:'36',d:36,t:.25,n:1,id_int:12},
    {raw:'34',d:34,t:.25,n:1,id_int:12},{raw:'32',d:32,t:.25,n:1,id_int:12},
    {raw:'30',d:30,t:.25,n:1,id_int:12},{raw:'26',d:26,t:3.0,n:1,id_int:12},
    {raw:'44.5',d:44.5,t:5.0,n:1,id_int:12},{raw:'44',d:44,t:.30,n:1,id_int:12},
    {raw:'20',d:20,t:3.0,n:1,id_int:12},
  ],
  mvr: () => [
    {raw:'3x23',d:23,t:.11,n:3,id_int:8},{raw:'14',d:14,t:.11,n:1,id_int:8},
    {raw:'20',d:20,t:.11,n:1,id_int:8},{raw:'18',d:18,t:.11,n:1,id_int:8},
    {raw:'16',d:16,t:.11,n:1,id_int:8},{raw:'15',d:15,t:.11,n:1,id_int:8},
    {raw:'15',d:15,t:.11,n:1,id_int:8},{raw:'15',d:15,t:.10,n:1,id_int:8},
    {raw:'11',d:11,t:.25,n:1,id_int:8},{raw:'20',d:20,t:1.6,n:1,id_int:8},
    {raw:'12',d:12,t:4.6,n:1,id_int:8},
  ],
};

// ════════════════════════════════════════════════════════════════
// FISICA
// ════════════════════════════════════════════════════════════════

function oilMu(cst40, cst100, sg, T){
  const T1=313.15, T2=373.15, TK=T+273.15;
  const B=Math.log(cst40/cst100)/(1/T1-1/T2);
  const A=Math.log(cst40)-B/T1;
  const nu=Math.exp(A+B/TK)*1e-6;
  return {mu:nu*sg*1000, rho:sg*1000};
}

// Area needle: ago conico, punta=dbleed/2, apertura lineare con click
function needleArea(n, max_clks, dbleed){
  if(!dbleed||!max_clks) return 0;
  const ds=dbleed*1e-3, dt=ds/2;
  const dn=ds-(ds-dt)*Math.min(1,n/max_clks);
  return Math.max(0, Math.PI/4*(ds*ds-dn*dn));
}

// Rigidità stack: rapporto EI rispetto al REF
function shimStiffness(shims_calc, rport){
  const E=206e9, nu=.3;
  if(!shims_calc||!shims_calc.length) return 1.0;
  const active=shims_calc.filter(s=>s.d/2>rport*0.85&&s.t<0.4);
  if(!active.length) return 1.0;
  const calcEI=arr=>arr.reduce((s,x)=>{
    const ro=x.d/2*1e-3, ri=(x.id_int||6)/2*1e-3;
    const I=Math.PI*(ro**4-ri**4)/4;
    return s+x.n*E*(x.t*1e-3)**3*I/(12*(1-nu**2)*ro**4);
  },0);
  const EI_new=calcEI(active);
  const REF_S=[{d:28,t:.1,n:2,id_int:6},{d:26,t:.1,n:3,id_int:6},
               {d:24,t:.1,n:1,id_int:6},{d:22,t:.1,n:1,id_int:6},
               {d:20,t:.1,n:1,id_int:6},{d:18,t:.1,n:1,id_int:6}];
  const EI_ref=calcEI(REF_S);
  return Math.sqrt(EI_ref/Math.max(EI_new,1e-30))*(rport/REF_GEOM.rport)**2;
}

function interpRef(U){
  const last=REF_PTS[REF_PTS.length-1];
  if(U<=REF_PTS[0][0]) return {F:REF_PTS[0][1]*(U/REF_PTS[0][0]),Ack:REF_PTS[0][2]};
  if(U>=last[0]){
    const i=REF_PTS.length-2, t=(U-REF_PTS[i][0])/(last[0]-REF_PTS[i][0]);
    return {F:REF_PTS[i][1]+t*(last[1]-REF_PTS[i][1]),Ack:REF_PTS[i][2]+t*(last[2]-REF_PTS[i][2])};
  }
  for(let i=0;i<REF_PTS.length-1;i++){
    if(U>=REF_PTS[i][0]&&U<REF_PTS[i+1][0]){
      const t=(U-REF_PTS[i][0])/(REF_PTS[i+1][0]-REF_PTS[i][0]);
      return {F:REF_PTS[i][1]+t*(REF_PTS[i+1][1]-REF_PTS[i][1]),
              Ack:REF_PTS[i][2]+t*(REF_PTS[i+1][2]-REF_PTS[i][2])};
    }
  }
  return {F:0,Ack:6.958};
}

// Calcolo curva smorzamento per una valvola
// valve: 'BVc'|'MVc'|'MVr'
// geom: {drod,dvalve,rport,dport,wport,nport,dbleed,max_clks,n_clk,hsc_pre,hsc_k,hsr_n,hsr_max}
// shims_calc: array {d,t,n,id_int}
function calcValveCurve(valve, geom, shims_calc, oil, umax, npts){
  const PI=Math.PI;
  const drod=SIM8.drod, dvalve=SIM8.dvalve;
  const Av=PI/4*(dvalve*.001)**2;
  const Ar=PI/4*(drod*.001)**2;
  const Aa=Av-Ar;

  // Area pistone pressurizzata per tipo
  let Ap, Ap_ref;
  if(valve==='MVr'){Ap=Aa; Ap_ref=REF_GEOM.Ap;}
  else if(valve==='MVc'){Ap=Av; Ap_ref=PI/4*(REF_GEOM.dvalve*.001)**2;}
  else {Ap=Ar; Ap_ref=PI/4*(REF_GEOM.drod*.001)**2;}

  const {mu,rho}=oilMu(oil.cst40,oil.cst100,oil.sg,oil.toil);
  const {mu:mu_ref,rho:rho_ref}=oilMu(REF_GEOM.cst40,REF_GEOM.cst100,REF_GEOM.sg,REF_GEOM.toil);

  // Click e needle
  const n_clk=geom.n_clk||0, max_clks=geom.max_clks||20, dbleed=geom.dbleed||0;
  const A_ndl_clk=needleArea(n_clk, max_clks, dbleed);
  const A_ndl_wo =needleArea(max_clks, max_clks, dbleed);
  const A_ndl_cls=0;
  const A_ndl_ref=needleArea(REF_GEOM.n_clk, REF_GEOM.max_clks, REF_GEOM.dbleed);

  // Rigidità shim
  const ks=shimStiffness(shims_calc, geom.rport||REF_GEOM.rport);

  // HSC/HSR
  const hsc_force=(valve==='BVc')?Math.max(0,(geom.hsc_pre||0)*(geom.hsc_k||0)):0;
  const hsr_force=(valve==='MVr'&&SIM8.vehType==='mtb')?
    Math.max(0,(geom.hsr_n||0)*(geom.dbleed||0)*0.01):0;

  const pts=[];
  for(let i=0;i<npts;i++){
    const t=i/(npts-1);
    const U=0.01*Math.exp(t*Math.log(umax/0.01));
    const ref=interpRef(U);
    const F_ref=ref.F;
    const A_ref_clk=ref.Ack*1e-6;

    // Area portuale separata dall'ago
    const A_stack_ref=Math.max(0, A_ref_clk-A_ndl_ref);
    // Scaling area portuale per geometria e rigidità shim
    const A_stack_new=A_stack_ref*(1/ks)*(REF_GEOM.rport/Math.max(geom.rport||6,0.1))**2;

    const Ae_clk=Math.max(1e-9, A_stack_new+A_ndl_clk);
    const Ae_wo =Math.max(1e-9, A_stack_new+A_ndl_wo);
    const Ae_cls=Math.max(1e-9, A_stack_new+A_ndl_cls);

    // Reynolds e blend viscoso/turbolento
    const d_eff=Math.sqrt(4*Ae_clk/Math.PI);
    const Re=rho*(Ap*U/Ae_clk)*d_eff/Math.max(mu,1e-10);
    const blend=Math.min(1,Re/300);

    const scaleF=(Ae,Ae_r)=>{
      const sr=rho/rho_ref, sAp=(Ap/Ap_ref), sA=Ae_r/Ae;
      const turb=sr*sAp**1.5*sA**2;
      const visc=(mu/mu_ref)*sAp*sA;
      return visc*(1-blend)+turb*blend;
    };

    let fc =F_ref*scaleF(Ae_clk,A_ref_clk);
    let fw =F_ref*scaleF(Ae_wo, A_ref_clk);
    let fcs=F_ref*scaleF(Ae_cls,A_ref_clk);

    // HSC: aumento forza ad alta velocità
    if(hsc_force>0){
      const sig=x=>1/(1+Math.exp(-5*(x-hsc_force)/Math.max(hsc_force,.1)));
      fc*=(0.3+0.7*sig(fc)); fw*=(0.3+0.7*sig(fw)); fcs*=(0.3+0.7*sig(fcs));
    }
    // HSR: aumento forza ritorno ad alta velocità (MTB)
    if(hsr_force>0){
      const sig=x=>1/(1+Math.exp(-5*(x-hsr_force)/Math.max(hsr_force,.1)));
      fc*=(0.3+0.7*sig(fc));
    }

    fc=Math.max(fc,.01); fw=Math.max(fw,.01); fcs=Math.max(fcs,fc*1.01);

    // Yport: apertura bordo portuale (mm)
    const Yport=(A_stack_new*1e6)/Math.max((geom.nport||3)*(2*(geom.dport||7)+2*(geom.wport||6.5)),1);

    // Pressione drop attraverso la valvola
    const P_drop=fc*9.81/Ap/1000;  // kPa

    pts.push({U, fc, fw, fcs,
      Yport:Math.max(0,Yport),
      Aclk:Ae_clk*1e6, Awo:Ae_wo*1e6, Acls:Ae_cls*1e6,
      Gv:Ap*U*60000,
      P:P_drop,
      C:fc/U,
    });
  }

  // Profilo flessione lamelle
  const shimPts=calcShimDeflection(shims_calc, geom, pts);

  return {pts, ks, valve, shimPts};
}

// ── Flessione lamelle (profilo laterale amplificato) ──
function calcShimDeflection(shims_calc, geom, pts){
  const E=206e9, nu=.3;
  const rp_mm=geom.rport||6;
  const F_disp=pts.length?pts[Math.floor(pts.length*0.65)].fc:50;
  const F_steps=[0,.25,.5,.75,1.0].map(f=>f*F_disp);

  const sorted=[...shims_calc].filter(s=>s.d>0&&s.t>0).sort((a,b)=>b.d-a.d);

  return F_steps.map(F_kgf=>{
    const F_N=F_kgf*9.80665;
    const active=sorted.filter(s=>s.d/2>rp_mm*0.85);
    const n_act=active.length||1;
    let cumY=0;
    const shdata=sorted.map(s=>{
      const ro=s.d/2, ri=(s.id_int||6)/2, t=s.t;
      if(ro<=0||t<=0) return {d:s.d,t,n:s.n,id_int:s.id_int||6,y_edge:0,y_profile:[]};
      const isActive=ro>rp_mm*0.85;
      if(!isActive) return {d:s.d,t,n:s.n,id_int:s.id_int||6,y_edge:cumY,y_profile:[]};
      const D=E*(t*1e-3)**3/(12*(1-nu**2));
      const F_shim=F_N/n_act*s.n;
      const a=rp_mm*1e-3, b=ri*1e-3, r0=ro*1e-3;
      const y_m=Math.abs(F_shim*a**2/(4*Math.PI*D)*(
        Math.log(a/Math.max(b,a*0.1))+
        (a**2-r0**2)/(2*a**2)*(1-2*Math.log(a/Math.max(r0,a*0.01)))
      ))*1000;
      const y_mm=Math.min(y_m*1000, ro*0.08); // cap ragionevole
      const npts_r=14;
      const y_profile=[];
      for(let k=0;k<=npts_r;k++){
        const r=ri+(ro-ri)*k/npts_r;
        const r_m=r*1e-3;
        const y_r=y_mm*Math.max(0,(r_m-b))/Math.max(a-b,1e-6);
        y_profile.push({r,y:Math.min(y_r,y_mm*1.5)});
      }
      cumY+=y_mm;
      return {d:s.d,t,n:s.n,id_int:s.id_int||6,y_edge:cumY,y_profile};
    });
    return {force:F_kgf,shims:shdata};
  });
}

// Pressione gas serbatoio
function getPgas(){
  const p=SIM8.press;
  if(p.type==='bladder') return p.bladder_psi*6.895;
  if(p.type==='ics') return p.ics_p0*6.895;
  return p.fork_air_psi*6.895;
}

// Pressioni camere da risultati calcolati
function calcChamberPressures(){
  const {bvc,mvc,mvr}=SIM8.results;
  if(!bvc||!mvc||!mvr) return null;
  const pGas=getPgas();
  return mvr.pts.map((p,i)=>{
    const Pc=pGas+(bvc.pts[i]?.P||0);
    const Pr=Pc-(mvc.pts[i]?.P||0);
    return {U:p.U, Pc, Pr, Pgas:pGas, cav:Pr<pGas};
  });
}

// Interpolazione su array pts
function at(pts,U,key){
  if(!pts?.length) return 0;
  if(U<=pts[0].U) return pts[0][key]||0;
  if(U>=pts[pts.length-1].U) return pts[pts.length-1][key]||0;
  for(let i=0;i<pts.length-1;i++){
    if(U>=pts[i].U&&U<pts[i+1].U){
      const t=(U-pts[i].U)/(pts[i+1].U-pts[i].U);
      return (pts[i][key]||0)+t*((pts[i+1][key]||0)-(pts[i][key]||0));
    }
  }
  return 0;
}

// ── Shim parsing ──
function parseShimStr(s){
  s=String(s).trim().replace('*','x');
  let m=s.match(/^(\d+)[x](\d+(?:\.\d+)?)$/i); if(m)return{n:+m[1],d:+m[2]};
  m=s.match(/^(\d+(?:\.\d+)?)$/); if(m)return{n:1,d:+m[1]};
  return null;
}
function getShimsCalc(arr){
  return (arr||[]).flatMap(s=>{
    const p=parseShimStr(s.raw||String(s.d));
    return p?[{d:p.d,t:s.t||.1,n:p.n,id_int:s.id_int||6}]:[];
  }).filter(s=>s.d>0&&s.t>0);
}

// ════════════════════════════════════════════════════════════════
// CALCOLO
// ════════════════════════════════════════════════════════════════
function schedCalc(){
  clearTimeout(SIM8.calcTimer);
  setCalcStatus('⏳');
  SIM8.calcTimer=setTimeout(runCalc, 400);
}

function runCalc(){
  setCalcStatus('Calcolo…');
  const btn=document.getElementById('s8-run-btn');
  if(btn){btn.disabled=true; btn.textContent='⏳ Calcolo…';}

  setTimeout(()=>{
    try{
      const qmap={fast:20,std:40,fine:80};
      const npts=qmap[SIM8.quality]||40;
      const oil=SIM8.oil, umax=SIM8.umax;

      SIM8.results.bvc=calcValveCurve('BVc',SIM8.bvc,getShimsCalc(SIM8.bvc.shims),oil,umax,npts);
      SIM8.results.mvc=calcValveCurve('MVc',SIM8.mvc,getShimsCalc(SIM8.mvc.shims),oil,umax,npts);
      SIM8.results.mvr=calcValveCurve('MVr',SIM8.mvr,getShimsCalc(SIM8.mvr.shims),oil,umax,npts);

      renderActiveTab();
      setCalcStatus('✓ Calcolato');
    }catch(e){
      console.error(e);
      setCalcStatus('⚠ Errore: '+e.message);
    }
    if(btn){btn.disabled=false; btn.textContent='▶ Calcola';}
  },50);
}

function setCalcStatus(msg){
  const el=document.getElementById('s8-calc-status');
  if(el)el.textContent=msg;
}

function renderActiveTab(){
  const t=SIM8.activeTab;
  if(t==='comp') renderCompTab();
  else if(t==='ret') renderRetTab();
  else renderSummaryTab();
}

// ════════════════════════════════════════════════════════════════
// RENDER — TAB COMPRESSIONE
// ════════════════════════════════════════════════════════════════
function renderCompTab(){
  const bvc=SIM8.results.bvc, mvc=SIM8.results.mvc;
  if(!bvc||!mvc) return;

  // Flessione BVc
  drawDeflection('s8-defl-bvc', bvc.shimPts, SIM8.bvc, '#185FA5');
  // Flessione MVc
  drawDeflection('s8-defl-mvc', mvc.shimPts, SIM8.mvc, '#0F6E56');

  // Curva forza comp totale (BVc + MVc)
  const ptsComp=bvc.pts.map((p,i)=>({
    ...p,
    fc:  p.fc +(mvc.pts[i]?.fc ||0),
    fw:  p.fw +(mvc.pts[i]?.fw ||0),
    fcs: p.fcs+(mvc.pts[i]?.fcs||0),
    P:   p.P  +(mvc.pts[i]?.P  ||0),
  }));
  drawDampingCurve('s8-curve-comp', ptsComp, '#185FA5', 'Compressione totale (BVc + MVc)');

  // Pressioni e cavitazione
  const mvr=SIM8.results.mvr;
  if(mvr) drawPressureChart('s8-press-comp', calcChamberPressures());

  // KPI
  updateKPI('s8-kpi-comp', ptsComp);
  updateCavAlert('s8-cav-comp', calcChamberPressures());
}

// ════════════════════════════════════════════════════════════════
// RENDER — TAB RITORNO
// ════════════════════════════════════════════════════════════════
function renderRetTab(){
  const mvr=SIM8.results.mvr;
  if(!mvr) return;

  drawDeflection('s8-defl-mvr', mvr.shimPts, SIM8.mvr, '#993C1D');
  drawDampingCurve('s8-curve-ret', mvr.pts, '#993C1D', 'Ritorno (MVr)');

  const ps=calcChamberPressures();
  if(ps) drawPressureChart('s8-press-ret', ps);

  updateKPI('s8-kpi-ret', mvr.pts);
  updateCavAlert('s8-cav-ret', ps);
}

// ════════════════════════════════════════════════════════════════
// RENDER — TAB RIEPILOGO
// ════════════════════════════════════════════════════════════════
function renderSummaryTab(){
  const {bvc,mvc,mvr}=SIM8.results;
  if(!bvc||!mvc||!mvr) return;

  const ptsComp=bvc.pts.map((p,i)=>({...p,
    fc:p.fc+(mvc.pts[i]?.fc||0), fw:p.fw+(mvc.pts[i]?.fw||0),
    fcs:p.fcs+(mvc.pts[i]?.fcs||0),
  }));

  // Grafico biassiale: comp positivo, ritorno negativo
  drawBiaxialChart('s8-biaxial', ptsComp, mvr.pts);

  // Tabella valori a velocità chiave
  renderKeyTable('s8-key-table', ptsComp, mvr.pts);
}

// ════════════════════════════════════════════════════════════════
// GRAFICI SVG
// ════════════════════════════════════════════════════════════════

function svgW(el){ return Math.max(el.clientWidth||0,el.parentElement?.clientWidth||0)||580; }

// ── Flessione lamelle amplificata 20x ──
function drawDeflection(elId, shimPts, geom, accentCol){
  const el=document.getElementById(elId); if(!el) return;
  const lastP=shimPts?.[shimPts.length-1];
  const shims=(lastP?.shims||[]).filter(s=>s.d>0&&s.t>0);
  if(!shims.length){
    el.innerHTML='<p style="color:#888;font-size:12px;padding:8px">Nessuna lamella</p>';
    return;
  }

  const AMP=20;
  const W=svgW(el), H=240;
  const pl={t:24,r:16,b:32,l:46};
  const cW=W-pl.l-pl.r, cH=H-pl.t-pl.b;

  // Costruisce stack dal basso
  const sorted=[...shims].sort((a,b)=>b.d-a.d);
  let z=0;
  const stack=sorted.map(s=>{const z0=z; z+=s.t; return {...s,z0};});
  const totalT=z;

  const maxDeflAmp=Math.max(...shims.map(s=>(s.y_edge||0)*AMP),totalT*0.25,0.1);
  const yRange=totalT+maxDeflAmp*1.4;
  const maxR=Math.max(...shims.map(s=>s.d/2))*1.06;

  const sx=r=>pl.l+(r/maxR)*cW;
  const sy=z=>pl.t+cH-(z/yRange)*cH;

  const palette=['#E24B4A','#D85A30','#BA7517','#639922','#1D9E75',
                 '#378ADD','#7F77DD','#D4537E','#E24B4A','#D85A30'];

  let svg='';

  // Guide verticali
  const rp=geom.rport||6, dp=geom.dport||4;
  const ri_cl=(shims[0]?.id_int||6)/2;
  svg+=`<line x1="${sx(ri_cl).toFixed(1)}" y1="${pl.t}" x2="${sx(ri_cl).toFixed(1)}" y2="${pl.t+cH}" stroke="#ccc" stroke-width="0.5" stroke-dasharray="3,3"/>`;
  svg+=`<text x="${sx(ri_cl).toFixed(1)}" y="${pl.t-6}" text-anchor="middle" font-size="9" fill="#aaa">clamp</text>`;
  svg+=`<line x1="${sx(rp).toFixed(1)}" y1="${pl.t}" x2="${sx(rp).toFixed(1)}" y2="${pl.t+cH}" stroke="#378ADD" stroke-width="0.5" stroke-dasharray="3,3" opacity=".6"/>`;
  svg+=`<text x="${sx(rp).toFixed(1)}" y="${pl.t-6}" text-anchor="middle" font-size="9" fill="#378ADD">r.port</text>`;
  if(rp+dp<maxR){
    svg+=`<line x1="${sx(rp+dp).toFixed(1)}" y1="${pl.t}" x2="${sx(rp+dp).toFixed(1)}" y2="${pl.t+cH}" stroke="#85B7EB" stroke-width="0.5" stroke-dasharray="2,4" opacity=".5"/>`;
  }

  // Lamelle
  stack.forEach((s,idx)=>{
    const c=palette[idx%palette.length];
    const x1=sx(s.id_int/2||6), x2=sx(s.d/2);
    const yt=sy(s.z0+s.t), yb=sy(s.z0);
    const rh=Math.max(Math.abs(yb-yt),2);
    svg+=`<rect x="${x1.toFixed(1)}" y="${yt.toFixed(1)}" width="${(x2-x1).toFixed(1)}" height="${rh.toFixed(1)}" fill="${c}" opacity=".18"/>`;
    svg+=`<line x1="${x1.toFixed(1)}" y1="${yt.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${yt.toFixed(1)}" stroke="${c}" stroke-width="2" opacity=".7"/>`;
    // Curva flessione
    const prof=s.y_profile||[];
    if(prof.length>=2&&s.y_edge>0){
      const pd=prof.map(pt=>({x:sx(pt.r),y:sy(s.z0+s.t+pt.y*AMP)}));
      const path=pd.map((p,i)=>(i?'L':'M')+p.x.toFixed(1)+','+p.y.toFixed(1)).join('');
      svg+=`<path d="${path}" fill="none" stroke="${c}" stroke-width="2.5" stroke-linecap="round" opacity=".95"/>`;
      const mid=pd[Math.round(pd.length*0.55)];
      if(mid) svg+=`<circle cx="${mid.x.toFixed(1)}" cy="${mid.y.toFixed(1)}" r="3" fill="${c}"/>`;
    }
    // Label
    if(x2-x1>22) svg+=`<text x="${((x1+x2)/2).toFixed(1)}" y="${(yt-3).toFixed(1)}" text-anchor="middle" font-size="9" fill="${c}" opacity=".85">ø${s.d}×${s.t}</text>`;
  });

  // Profili intermedi
  shimPts.slice(1,-1).forEach((prof,pi)=>{
    stack.forEach((s,idx)=>{
      const pd_s=prof.shims.find(x=>x.d===s.d);
      if(!pd_s?.y_profile?.length||!pd_s.y_edge) return;
      const c=palette[idx%palette.length];
      const pd=pd_s.y_profile.map(pt=>({x:sx(pt.r),y:sy(s.z0+s.t+pt.y*AMP)}));
      const path=pd.map((p,i)=>(i?'L':'M')+p.x.toFixed(1)+','+p.y.toFixed(1)).join('');
      svg+=`<path d="${path}" fill="none" stroke="${c}" stroke-width="1" opacity="${0.1+pi*0.08}"/>`;
    });
  });

  // Assi
  svg+=`<line x1="${pl.l}" y1="${pl.t+cH}" x2="${pl.l+cW}" y2="${pl.t+cH}" stroke="#ddd" stroke-width="0.5"/>`;
  svg+=`<line x1="${pl.l}" y1="${pl.t}" x2="${pl.l}" y2="${pl.t+cH}" stroke="#ddd" stroke-width="0.5"/>`;
  [0,maxR*.5,maxR].forEach(r=>{
    svg+=`<text x="${sx(r).toFixed(1)}" y="${H-4}" text-anchor="middle" font-size="9" fill="#999">${r.toFixed(0)}</text>`;
  });
  [0,totalT*.5,totalT].forEach(z=>{
    svg+=`<text x="${(pl.l-4).toFixed(1)}" y="${(sy(z)+3).toFixed(1)}" text-anchor="end" font-size="9" fill="#999">${z.toFixed(2)}</text>`;
  });
  svg+=`<text x="${(pl.l+cW/2).toFixed(1)}" y="${H}" text-anchor="middle" font-size="10" fill="#aaa">Raggio [mm]</text>`;
  svg+=`<text x="10" y="${(pl.t+cH/2).toFixed(1)}" text-anchor="middle" font-size="10" fill="#aaa" transform="rotate(-90,10,${(pl.t+cH/2).toFixed(1)})">Z [mm]</text>`;
  svg+=`<text x="${(pl.l+cW-2).toFixed(1)}" y="${pl.t+11}" text-anchor="end" font-size="9" fill="#bbb">flex ×${AMP}</text>`;
  svg+=`<text x="${(pl.l+8).toFixed(1)}" y="${pl.t+11}" font-size="10" fill="${accentCol}" font-weight="500">F≈${lastP?.force?.toFixed(0)||'—'} kgf</text>`;

  el.innerHTML=`<svg width="100%" height="${H}" viewBox="0 0 ${W} ${H}">${svg}</svg>`;
}

// ── Curva smorzamento ──
function drawDampingCurve(elId, pts, col, label){
  const el=document.getElementById(elId); if(!el||!pts?.length) return;
  const W=svgW(el), H=200;
  const pl={t:12,r:80,b:30,l:48};
  const cW=W-pl.l-pl.r, cH=H-pl.t-pl.b;
  const maxU=Math.max(...pts.map(p=>p.U));
  const maxF=Math.max(...pts.map(p=>p.fcs))*1.08;
  const sx=u=>pl.l+(u/maxU)*cW;
  const sy=f=>pl.t+cH-(f/maxF)*cH;

  let svg='';
  // Griglia
  for(let i=0;i<=4;i++){
    const fv=maxF/4*i, y=sy(fv);
    svg+=`<line x1="${pl.l}" x2="${pl.l+cW}" y1="${y.toFixed(1)}" y2="${y.toFixed(1)}" stroke="#f0f0f0" stroke-width="1"/>`;
    svg+=`<text x="${(pl.l-4).toFixed(1)}" y="${(y+4).toFixed(1)}" text-anchor="end" font-size="10" fill="#aaa">${Math.round(fv)}</text>`;
  }
  for(let i=0;i<=5;i++){
    const uv=maxU/5*i, x=sx(uv);
    svg+=`<text x="${x.toFixed(1)}" y="${H-4}" text-anchor="middle" font-size="10" fill="#aaa">${uv.toFixed(1)}</text>`;
  }

  // Curve
  const pathF=(key,stroke,sw,dash='')=>{
    const d=pts.map((p,i)=>(i?'L':'M')+sx(p.U).toFixed(1)+','+sy(p[key]).toFixed(1)).join('');
    return `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" ${dash?`stroke-dasharray="${dash}"`:''}/>`;
  };
  svg+=pathF('fw','#ccc',1.5,'5,3');
  svg+=pathF('fcs','#ddd',1.5,'3,4');
  svg+=pathF('fc',col,2.5);

  // Baseline se presenti
  SIM8.baselines.forEach(bl=>{
    const bPts=bl[Object.keys(bl).find(k=>k!=='label'&&k!=='col')];
    if(bPts?.pts){
      const bPath=bPts.pts.map((p,i)=>(i?'L':'M')+sx(p.U).toFixed(1)+','+sy(p.fc).toFixed(1)).join('');
      svg+=`<path d="${bPath}" fill="none" stroke="${bl.col}" stroke-width="1.5" stroke-dasharray="8,4" opacity=".6"/>`;
    }
  });

  // Marker cursore
  const U=SIM8.lastU, fc=at(pts,U,'fc');
  const mx=sx(U), my=sy(fc);
  svg+=`<line x1="${mx.toFixed(1)}" y1="${pl.t}" x2="${mx.toFixed(1)}" y2="${pl.t+cH}" stroke="#F0A030" stroke-width="1" stroke-dasharray="3,3" opacity=".7"/>`;
  svg+=`<circle cx="${mx.toFixed(1)}" cy="${my.toFixed(1)}" r="5" fill="#F0A030"/>`;
  svg+=`<text x="${(mx+8).toFixed(1)}" y="${(my-4).toFixed(1)}" font-size="11" fill="#854F0B" font-weight="500">${fc.toFixed(0)} kgf</text>`;

  // Legenda
  svg+=`<text x="${(pl.l+cW+4).toFixed(1)}" y="${pl.t+14}" font-size="10" fill="${col}">Setting</text>`;
  svg+=`<text x="${(pl.l+cW+4).toFixed(1)}" y="${pl.t+27}" font-size="10" fill="#bbb">Aperto</text>`;
  svg+=`<text x="${(pl.l+cW+4).toFixed(1)}" y="${pl.t+40}" font-size="10" fill="#ccc">Chiuso</text>`;
  svg+=`<text x="${(pl.l+cW/2).toFixed(1)}" y="${H-1}" text-anchor="middle" font-size="10" fill="#aaa">Velocità [m/s]</text>`;
  svg+=`<text x="8" y="${(pl.t+cH/2).toFixed(1)}" text-anchor="middle" font-size="10" fill="#aaa" transform="rotate(-90,8,${(pl.t+cH/2).toFixed(1)})">Forza [kgf]</text>`;

  el.innerHTML=`<svg width="100%" height="${H}" viewBox="0 0 ${W} ${H}">${svg}</svg>`;
}

// ── Pressioni e cavitazione ──
function drawPressureChart(elId, ps){
  const el=document.getElementById(elId); if(!el||!ps) return;
  const W=svgW(el), H=160;
  const pl={t:10,r:16,b:28,l:55};
  const cW=W-pl.l-pl.r, cH=H-pl.t-pl.b;
  const maxU=Math.max(...ps.map(p=>p.U));
  const maxP=Math.max(...ps.map(p=>p.Pc))*1.1;
  const sx=u=>pl.l+(u/maxU)*cW;
  const sy=p=>pl.t+cH-(p/maxP)*cH;
  let svg='';
  for(let i=0;i<=3;i++){
    const pv=maxP/3*i, y=sy(pv);
    svg+=`<line x1="${pl.l}" x2="${pl.l+cW}" y1="${y.toFixed(1)}" y2="${y.toFixed(1)}" stroke="#f0f0f0" stroke-width="1"/>`;
    svg+=`<text x="${(pl.l-4).toFixed(1)}" y="${(y+4).toFixed(1)}" text-anchor="end" font-size="9" fill="#aaa">${Math.round(pv)}</text>`;
  }
  const pGas=getPgas();
  const yg=sy(pGas);
  svg+=`<line x1="${pl.l}" x2="${pl.l+cW}" y1="${yg.toFixed(1)}" y2="${yg.toFixed(1)}" stroke="#F0A030" stroke-width="1" stroke-dasharray="5,3" opacity=".7"/>`;
  svg+=`<text x="${(pl.l+cW-2).toFixed(1)}" y="${(yg-3).toFixed(1)}" text-anchor="end" font-size="9" fill="#854F0B">P.gas</text>`;
  const dPc=ps.map((p,i)=>(i?'L':'M')+sx(p.U).toFixed(1)+','+sy(p.Pc).toFixed(1)).join('');
  const dPr=ps.map((p,i)=>(i?'L':'M')+sx(p.U).toFixed(1)+','+sy(Math.max(p.Pr,0)).toFixed(1)).join('');
  svg+=`<path d="${dPc}" fill="none" stroke="#185FA5" stroke-width="2"/>`;
  svg+=`<path d="${dPr}" fill="none" stroke="#993C1D" stroke-width="2" stroke-dasharray="5,3"/>`;
  svg+=`<text x="${(pl.l+8).toFixed(1)}" y="${pl.t+12}" font-size="10" fill="#185FA5">Pc</text>`;
  svg+=`<text x="${(pl.l+8).toFixed(1)}" y="${pl.t+24}" font-size="10" fill="#993C1D">Pr</text>`;
  svg+=`<text x="${(pl.l+cW/2).toFixed(1)}" y="${H-1}" text-anchor="middle" font-size="10" fill="#aaa">Velocità [m/s]</text>`;
  el.innerHTML=`<svg width="100%" height="${H}" viewBox="0 0 ${W} ${H}">${svg}</svg>`;
}

// ── Grafico biassiale riepilogo ──
function drawBiaxialChart(elId, ptsComp, ptsRet){
  const el=document.getElementById(elId); if(!el) return;
  const W=svgW(el), H=280;
  const pl={t:16,r:80,b:16,l:55};
  const cW=W-pl.l-pl.r, cH=H-pl.t-pl.b;
  const cx=pl.t+cH/2; // asse zero al centro
  const maxU=Math.max(...ptsComp.map(p=>p.U),...ptsRet.map(p=>p.U));
  const maxF=Math.max(...ptsComp.map(p=>p.fc),...ptsRet.map(p=>p.fc))*1.08;
  const sx=u=>pl.l+(u/maxU)*cW;
  const sy_c=f=>cx-(f/maxF)*(cH/2); // comp: sopra zero
  const sy_r=f=>cx+(f/maxF)*(cH/2); // ret: sotto zero

  let svg='';
  // Griglia
  for(let i=0;i<=3;i++){
    const fv=maxF/3*i;
    const yc=sy_c(fv), yr=sy_r(fv);
    svg+=`<line x1="${pl.l}" x2="${pl.l+cW}" y1="${yc.toFixed(1)}" y2="${yc.toFixed(1)}" stroke="#f0f0f0" stroke-width="1"/>`;
    svg+=`<line x1="${pl.l}" x2="${pl.l+cW}" y1="${yr.toFixed(1)}" y2="${yr.toFixed(1)}" stroke="#f0f0f0" stroke-width="1"/>`;
    if(i>0){
      svg+=`<text x="${(pl.l-4).toFixed(1)}" y="${(yc+4).toFixed(1)}" text-anchor="end" font-size="9" fill="#aaa">+${Math.round(fv)}</text>`;
      svg+=`<text x="${(pl.l-4).toFixed(1)}" y="${(yr+4).toFixed(1)}" text-anchor="end" font-size="9" fill="#aaa">-${Math.round(fv)}</text>`;
    }
  }
  // Asse zero
  svg+=`<line x1="${pl.l}" x2="${pl.l+cW}" y1="${cx.toFixed(1)}" y2="${cx.toFixed(1)}" stroke="#ccc" stroke-width="1.5"/>`;
  svg+=`<text x="${(pl.l-4).toFixed(1)}" y="${(cx+4).toFixed(1)}" text-anchor="end" font-size="9" fill="#aaa">0</text>`;

  // Curve
  const dcmp=ptsComp.map((p,i)=>(i?'L':'M')+sx(p.U).toFixed(1)+','+sy_c(p.fc).toFixed(1)).join('');
  const dret=ptsRet.map((p,i)=>(i?'L':'M')+sx(p.U).toFixed(1)+','+sy_r(p.fc).toFixed(1)).join('');
  svg+=`<path d="${dcmp}" fill="none" stroke="#185FA5" stroke-width="2.5" stroke-linecap="round"/>`;
  svg+=`<path d="${dret}" fill="none" stroke="#993C1D" stroke-width="2.5" stroke-linecap="round"/>`;

  // Label lati
  svg+=`<text x="${(pl.l+cW+4).toFixed(1)}" y="${(cx-cH/4).toFixed(1)}" font-size="11" fill="#185FA5" font-weight="500">Comp.</text>`;
  svg+=`<text x="${(pl.l+cW+4).toFixed(1)}" y="${(cx+cH/4+5).toFixed(1)}" font-size="11" fill="#993C1D" font-weight="500">Ritorno</text>`;

  // Marker cursore
  const U=SIM8.lastU;
  const fc_c=at(ptsComp,U,'fc'), fc_r=at(ptsRet,U,'fc');
  const mx=sx(U);
  svg+=`<line x1="${mx.toFixed(1)}" y1="${pl.t}" x2="${mx.toFixed(1)}" y2="${pl.t+cH}" stroke="#F0A030" stroke-width="1" stroke-dasharray="3,3" opacity=".5"/>`;
  svg+=`<circle cx="${mx.toFixed(1)}" cy="${sy_c(fc_c).toFixed(1)}" r="5" fill="#185FA5"/>`;
  svg+=`<circle cx="${mx.toFixed(1)}" cy="${sy_r(fc_r).toFixed(1)}" r="5" fill="#993C1D"/>`;
  svg+=`<text x="${(mx+6).toFixed(1)}" y="${(sy_c(fc_c)-4).toFixed(1)}" font-size="10" fill="#0C447C">+${fc_c.toFixed(0)}</text>`;
  svg+=`<text x="${(mx+6).toFixed(1)}" y="${(sy_r(fc_r)+12).toFixed(1)}" font-size="10" fill="#712B13">-${fc_r.toFixed(0)}</text>`;

  // Asse X
  for(let i=0;i<=5;i++){
    const uv=maxU/5*i;
    svg+=`<text x="${sx(uv).toFixed(1)}" y="${(cx+8).toFixed(1)}" text-anchor="middle" font-size="9" fill="#ccc">${uv.toFixed(1)}</text>`;
  }
  svg+=`<text x="8" y="${(pl.t+cH/2).toFixed(1)}" text-anchor="middle" font-size="10" fill="#aaa" transform="rotate(-90,8,${(pl.t+cH/2).toFixed(1)})">Forza [kgf]</text>`;
  svg+=`<text x="${(pl.l+cW/2).toFixed(1)}" y="${H-2}" text-anchor="middle" font-size="10" fill="#aaa">Velocità [m/s]</text>`;

  el.innerHTML=`<svg width="100%" height="${H}" viewBox="0 0 ${W} ${H}">${svg}</svg>`;
}

// ── KPI a velocità corrente ──
function updateKPI(elId, pts){
  const el=document.getElementById(elId); if(!el||!pts?.length) return;
  const U=SIM8.lastU;
  const fc=at(pts,U,'fc'), fw=at(pts,U,'fw'), C=at(pts,U,'C');
  const Yp=at(pts,U,'Yport'), Ac=at(pts,U,'Aclk');
  el.innerHTML=`
    <div class="s8-kpi-grid">
      <div class="s8-kpi"><div class="s8-kv" style="color:#185FA5">${fc.toFixed(1)}</div><div class="s8-kl">F setting [kgf]</div></div>
      <div class="s8-kpi"><div class="s8-kv" style="color:#888">${fw.toFixed(1)}</div><div class="s8-kl">F aperto [kgf]</div></div>
      <div class="s8-kpi"><div class="s8-kv" style="color:#854F0B">${C.toFixed(1)}</div><div class="s8-kl">C [kgf·s/m]</div></div>
      <div class="s8-kpi"><div class="s8-kv" style="color:#0F6E56">${Yp.toFixed(3)}</div><div class="s8-kl">Yport [mm]</div></div>
      <div class="s8-kpi"><div class="s8-kv" style="color:#534AB7">${Ac.toFixed(2)}</div><div class="s8-kl">A.clk [mm²]</div></div>
      <div class="s8-kpi"><div class="s8-kv" style="color:#854F0B">${U.toFixed(2)}</div><div class="s8-kl">U cursore [m/s]</div></div>
    </div>`;
}

function updateCavAlert(elId, ps){
  const el=document.getElementById(elId); if(!el||!ps) return;
  const hasCav=ps.some(p=>p.cav);
  const minM=Math.min(...ps.map(p=>p.Pr-p.Pgas));
  if(hasCav){
    const cavU=ps.find(p=>p.cav)?.U;
    el.innerHTML=`<div class="s8-alert s8-alert-err">⚠ Cavitazione a ${cavU?.toFixed(2)} m/s — Pr scende sotto P.gas. Aumenta BVc o pressione serbatoio.</div>`;
  } else {
    el.innerHTML=`<div class="s8-alert s8-alert-ok">✓ No cavitazione — margine ${minM.toFixed(0)} kPa</div>`;
  }
}

// ── Tabella velocità chiave ──
function renderKeyTable(elId, ptsComp, ptsRet){
  const el=document.getElementById(elId); if(!el) return;
  const speeds=[0.1,0.3,0.5,1.0,2.0,3.0,5.0].filter(u=>u<=SIM8.umax);
  el.innerHTML=`
    <table class="s8-table">
      <thead>
        <tr>
          <th>Velocità [m/s]</th>
          <th style="color:#185FA5">F.comp [kgf]</th>
          <th style="color:#185FA5">C.comp</th>
          <th style="color:#993C1D">F.ritorno [kgf]</th>
          <th style="color:#993C1D">C.ritorno</th>
          <th>Ratio C/R</th>
        </tr>
      </thead>
      <tbody>
        ${speeds.map(u=>{
          const fc=at(ptsComp,u,'fc'), fr=at(ptsRet,u,'fc');
          const cc=fc/u, cr=fr/u;
          const ratio=(fc>0&&fr>0)?(fc/fr).toFixed(2):'—';
          const ratioColor=parseFloat(ratio)>3?'#993C1D':parseFloat(ratio)<1.5?'#185FA5':'#639922';
          return `<tr>
            <td style="font-weight:500">${u.toFixed(1)}</td>
            <td style="color:#185FA5">${fc.toFixed(1)}</td>
            <td style="color:#185FA5">${cc.toFixed(1)}</td>
            <td style="color:#993C1D">${fr.toFixed(1)}</td>
            <td style="color:#993C1D">${cr.toFixed(1)}</td>
            <td style="color:${ratioColor};font-weight:500">${ratio}</td>
          </tr>`;
        }).join('')}
      </tbody>
    </table>`;
}

// ════════════════════════════════════════════════════════════════
// SHIM STACK UI
// ════════════════════════════════════════════════════════════════
function renderShimStack(valve){
  const arr=SIM8[valve].shims;
  const el=document.getElementById(`s8-stack-${valve}`); if(!el) return;
  if(!arr.length){
    el.innerHTML=`<div style="color:#aaa;font-size:12px;padding:8px 0">Stack vuoto — aggiungi lamelle</div>`;
    return;
  }
  el.innerHTML=arr.map((s,i)=>`
    <div class="s8-shim-row">
      <span class="s8-shim-num">${i+1}</span>
      <input class="s8-shim-inp" value="${s.raw||s.d}" placeholder="2x28"
        onchange="updShim8('${valve}',${i},'raw',this.value)">
      <input class="s8-shim-inp s8-shim-id" type="number" step="0.5" min="3" value="${s.id_int||6}" title="Ø interno [mm]"
        onchange="updShim8('${valve}',${i},'id_int',+this.value)">
      <input class="s8-shim-inp s8-shim-t" type="number" step="0.05" min="0.05" value="${s.t}" title="Spessore [mm]"
        onchange="updShim8('${valve}',${i},'t',parseFloat(this.value)||.1)">
      <button class="s8-arr-btn" onclick="moveShim8('${valve}',${i},-1)" title="Sposta su" ${i===0?'disabled':''}>↑</button>
      <button class="s8-arr-btn" onclick="moveShim8('${valve}',${i},+1)" title="Sposta giù" ${i===arr.length-1?'disabled':''}>↓</button>
      <button class="s8-del-btn" onclick="delShim8('${valve}',${i})">✕</button>
    </div>`).join('');
}

function updShim8(valve,i,key,val){
  const arr=SIM8[valve].shims;
  if(key==='raw'){
    const p=parseShimStr(val);
    if(p){arr[i]={...arr[i],d:p.d,n:p.n,raw:val};}
    else arr[i].raw=val;
  } else {
    arr[i][key]=val;
  }
  schedCalc();
}
function moveShim8(valve,i,dir){
  const arr=SIM8[valve].shims;
  const j=i+dir;
  if(j<0||j>=arr.length) return;
  [arr[i],arr[j]]=[arr[j],arr[i]];
  renderShimStack(valve);
  schedCalc();
}
function delShim8(valve,i){
  SIM8[valve].shims.splice(i,1);
  renderShimStack(valve);
  schedCalc();
}
function addShim8(valve){
  SIM8[valve].shims.push({raw:'',d:0,t:.10,n:1,id_int:SIM8[valve].id_int||6});
  renderShimStack(valve);
  const rows=document.getElementById(`s8-stack-${valve}`)?.querySelectorAll('.s8-shim-row');
  if(rows?.length)rows[rows.length-1].querySelector('input')?.focus();
}
function resetShims8(valve){
  SIM8[valve].shims=DEF_SHIMS[valve]?DEF_SHIMS[valve]():[];
  renderShimStack(valve);
  schedCalc();
}

// ════════════════════════════════════════════════════════════════
// TAB SWITCH
// ════════════════════════════════════════════════════════════════
function s8SetTab(tab){
  SIM8.activeTab=tab;
  document.querySelectorAll('.s8-tab').forEach(b=>{
    b.classList.toggle('s8-tab-on', b.dataset.tab===tab);
  });
  document.querySelectorAll('.s8-panel').forEach(p=>{
    p.style.display=p.dataset.panel===tab?'block':'none';
  });
  renderActiveTab();
}

// ── Velocità cursore ──
function s8SetU(U){
  SIM8.lastU=U;
  // Aggiorna display
  const disp=document.getElementById('s8-u-display');
  if(disp)disp.textContent=U.toFixed(2)+' m/s';
  // Aggiorna preset attivi
  document.querySelectorAll('.s8-u-preset').forEach(b=>{
    b.classList.toggle('s8-u-active', Math.abs(parseFloat(b.dataset.u)-U)<0.01);
  });
  // Aggiorna slider
  const sl=document.getElementById('s8-u-slider');
  if(sl){
    const pct=Math.log(U/0.01)/Math.log((SIM8.umax||3)/0.01);
    sl.value=Math.round(pct*100);
  }
  renderActiveTab();
}
function s8SliderMove(){
  const sl=document.getElementById('s8-u-slider'); if(!sl)return;
  const pct=parseInt(sl.value)/100;
  const U=0.01*Math.exp(pct*Math.log(SIM8.umax/0.01));
  s8SetU(parseFloat(U.toFixed(3)));
}

// ── Olio preset ──
function s8ApplyOilPreset(key){
  const p=OIL_PRESETS[key]; if(!p)return;
  Object.assign(SIM8.oil,{cst40:p.cst40,cst100:p.cst100,sg:p.sg});
  ['cst40','cst100','sg'].forEach(k=>{
    const el=document.getElementById('s8-oil-'+k);
    if(el)el.value=SIM8.oil[k];
  });
  schedCalc();
}

// ── Init ──
function initSim8(){
  SIM8.bvc.shims=DEF_SHIMS.bvc();
  SIM8.mvc.shims=DEF_SHIMS.mvc();
  SIM8.mvr.shims=DEF_SHIMS.mvr();
  ['bvc','mvc','mvr'].forEach(v=>renderShimStack(v));
  schedCalc();
}
