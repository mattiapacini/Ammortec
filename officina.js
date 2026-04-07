'use strict';
// ══════════════════════════════════════════════════════
// OFFICINA.JS — Clienti, Mezzi, Interventi
// ══════════════════════════════════════════════════════

const TIPI_LAV = [
  {id:'rev_forc', icon:'🔧', nome:'Revisione Forcella', desc:'Tenute, olio, stelo, boccole',       col:'var(--blue)',   cls:'sel-bl'},
  {id:'rev_mono', icon:'🔧', nome:'Revisione Mono',     desc:'Tenute, valvola, azoto',             col:'var(--blue)',   cls:'sel-bl'},
  {id:'tun_forc', icon:'⌬',  nome:'Tuning Forcella',   desc:'Shim stack, registri, olio',         col:'var(--acc)',    cls:'sel'},
  {id:'tun_mono', icon:'⌬',  nome:'Tuning Mono',       desc:'Stack BVc/MVc/MVr, registri',        col:'var(--acc)',    cls:'sel'},
  {id:'cambio_olio',icon:'🛢',nome:'Cambio Olio',       desc:'Sostituzione fluido',                col:'var(--green)',  cls:'sel-gr'},
  {id:'tenute',   icon:'○',  nome:'Sostituzione Tenute',desc:'Tenute, parapolvere, O-ring',        col:'var(--gold)',   cls:'sel-gold'},
  {id:'molla',    icon:'〰', nome:'Sostituzione Molla', desc:'Molla, precarico, spaziatori',       col:'var(--gold)',   cls:'sel-gold'},
  {id:'sag',      icon:'📐', nome:'Taratura SAG',       desc:'SAG statico/dinamico, assetto base', col:'var(--green)',  cls:'sel-gr'},
];

let wzState = {};

// ════════════════════════════════════════════════════
// DASHBOARD
// ════════════════════════════════════════════════════
function renderDashboard(){
  const today = new Date().toISOString().slice(0,10);
  const mese  = DB.interventi.filter(i=>i.data?.startsWith(new Date().toISOString().slice(0,7))).length;
  const inLav = DB.interventi.filter(i=>i.stato==='aperto').length;

  // Alert magazzino
  const alerts = [];
  DB.magazzino.filter(m=>m.qty<=0).forEach(m=>alerts.push({t:'err',msg:`${m.nome} — ESAURITO`}));
  DB.magazzino.filter(m=>m.qty>0&&m.qty<=m.min).forEach(m=>alerts.push({t:'warn',msg:`${m.nome} — bassa scorta (${m.qty})`}));

  g('dash-stats').innerHTML = [
    {v:mese,       l:'Interventi questo mese', c:'var(--acc)'},
    {v:inLav,      l:'In lavorazione',          c:inLav>0?'var(--gold)':'var(--green)', sub:inLav>0?'aperti':'tutto fermo'},
    {v:alerts.length,l:'Alert magazzino',       c:alerts.length>0?'var(--gold)':'var(--green)', sub:alerts.length>0?'da controllare':'OK'},
    {v:DB.clienti.length,l:'Clienti totali',   c:'var(--blue)', sub:DB.mezzi.length+' mezzi'},
  ].map(s=>`<div class="stat-card">
    <div class="stat-val" style="color:${s.c}">${s.v}</div>
    <div class="stat-lbl">${s.l}</div>
    ${s.sub?`<div class="stat-sub">${s.sub}</div>`:''}
  </div>`).join('');

  const recent = [...DB.interventi].reverse().slice(0,10);
  g('dash-recent').innerHTML = recent.length
    ? recent.map(i=>intCardHTML(i)).join('')
    : `<div style="color:var(--txt3);padding:24px 0;text-align:center;">Nessun lavoro ancora.
       <button class="btn btn-pr btn-sm" onclick="nuovoLavoro()" style="margin-left:8px">＋ Inizia</button></div>`;

  g('dash-alerts').innerHTML = alerts.length
    ? alerts.slice(0,6).map(a=>`<div class="alert alert-${a.t==='err'?'err':'warn'}"><span>${a.t==='err'?'✕':'⚠'}</span><span>${a.msg}</span></div>`).join('')
    : `<div class="alert alert-ok"><span>✓</span><span>Magazzino nella norma.</span></div>`;

  const upcoming = (DB.appuntamenti||[]).filter(a=>a.data>=today).sort((a,b)=>a.data.localeCompare(b.data)).slice(0,5);
  g('dash-appt').innerHTML = upcoming.length
    ? upcoming.map(a=>{
        const cli=DB.clienti.find(c=>c.id===a.clienteId);
        return `<div class="card" style="margin-bottom:8px;display:flex;align-items:center;gap:11px;">
          <div style="background:rgba(59,142,234,.1);border-radius:6px;padding:8px 11px;text-align:center;min-width:52px;flex-shrink:0">
            <div style="font-family:var(--fm);font-size:15px;color:var(--blue);font-weight:600">${a.data.slice(8)}</div>
            <div style="font-size:10px;color:var(--txt3)">${a.data.slice(5,7)}/${a.data.slice(2,4)}</div>
          </div>
          <div style="flex:1">
            <div style="font-weight:600;font-size:13px">${cli?cli.nome+' '+cli.cognome:'—'}</div>
            <div style="font-size:11px;color:var(--txt2);margin-top:2px">${a.ora||''} ${a.desc||''}</div>
          </div>
          <button class="btn btn-sc btn-sm" onclick="delAppt('${a.id}')">✕</button>
        </div>`;
      }).join('')
    : `<div style="color:var(--txt3);font-size:12px;padding:8px 0">Nessun appuntamento.</div>`;
}

// ════════════════════════════════════════════════════
// CLIENTI
// ════════════════════════════════════════════════════
function renderClienti(q){
  q=(q||'').toLowerCase();
  const list=DB.clienti.filter(c=>[c.nome,c.cognome,c.tel,c.email].join(' ').toLowerCase().includes(q));
  g('list-clienti').innerHTML=list.length
    ? list.map(c=>{
        const mezzi=DB.mezzi.filter(m=>m.clienteId===c.id);
        const ni=DB.interventi.filter(i=>i.clienteId===c.id).length;
        return `<div class="cli-card">
          <div class="cli-card-hd" onclick="toggleCliCard('${c.id}')">
            <div class="cli-avatar">${(c.nome[0]||'?').toUpperCase()}</div>
            <div style="flex:1">
              <div class="cli-nome">${c.nome} ${c.cognome}</div>
              <div class="cli-sub">${c.tel||''}${c.email?' · '+c.email:''} · ${mezzi.length} mezzo/i · ${ni} interv.</div>
            </div>
            <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">
              <button class="btn btn-pr btn-sm" onclick="event.stopPropagation();nuovoLavoroCliente('${c.id}')">＋ Lavoro</button>
              <button class="btn btn-sc btn-sm" onclick="event.stopPropagation();openModalMezzo('${c.id}')">＋ Mezzo</button>
              <button class="btn btn-sc btn-sm" onclick="event.stopPropagation();openModalCliente('${c.id}')">✎</button>
              <button class="btn btn-sc btn-sm" onclick="event.stopPropagation();delCliente('${c.id}')">✕</button>
            </div>
          </div>
          <div class="cli-card-body" id="cli-body-${c.id}">
            ${mezzi.length
              ? mezzi.map(m=>{
                  const ic={enduro:'🏍',mx:'🏍',strada:'🏍',mtb:'🚵',altro:'🔧'}[m.tipo]||'🏍';
                  const mni=DB.interventi.filter(i=>i.mezzoId===m.id).length;
                  return `<div class="mezzo-item">
                    <div style="font-size:20px;flex-shrink:0">${ic}</div>
                    <div class="mezzo-info" style="flex:1;cursor:pointer" onclick="nuovoLavoroMezzo('${c.id}','${m.id}')">
                      <div class="mezzo-nome">${m.marca} ${m.modello} ${m.anno||''}</div>
                      <div class="mezzo-sub">${m.targa||''}${m.targa&&mni?' · ':''} ${mni} interv.</div>
                    </div>
                    <div style="display:flex;gap:5px">
                      <button class="btn btn-bl btn-sm" onclick="apriSimPerMezzo('${c.id}','${m.id}')">⌬ Sim</button>
                      <button class="btn btn-sc btn-sm" onclick="openModalMezzo('${c.id}','${m.id}')">✎</button>
                      <button class="btn btn-sc btn-sm" onclick="delMezzo('${m.id}')">✕</button>
                    </div>
                  </div>`;
                }).join('')
              : `<div style="color:var(--txt3);font-size:12px;padding:6px 0 4px">Nessun mezzo — <button class="btn btn-sc btn-sm" onclick="openModalMezzo('${c.id}')">＋ Aggiungi</button></div>`
            }
            ${c.note?`<div style="font-size:12px;color:var(--txt2);margin-top:6px;padding:8px 11px;background:var(--bg3);border-radius:5px">${c.note}</div>`:''}
          </div>
        </div>`;
      }).join('')
    : `<div style="text-align:center;padding:40px;color:var(--txt3)">Nessun cliente.<br>
       <button class="btn btn-pr" style="margin-top:13px" onclick="openModalCliente()">＋ Primo cliente</button></div>`;
}
function toggleCliCard(id){ const el=g('cli-body-'+id); if(el)el.classList.toggle('open'); }

function openModalCliente(id){
  g('cli-id').value=id||'';
  g('cli-modal-title').textContent=id?'MODIFICA CLIENTE':'NUOVO CLIENTE';
  if(id){const c=DB.clienti.find(x=>x.id===id);if(c)['nome','cognome','tel','email','note'].forEach(k=>{const el=g('cli-'+k);if(el)el.value=c[k]||''})}
  else ['nome','cognome','tel','email','note'].forEach(k=>{const el=g('cli-'+k);if(el)el.value=''});
  g('modal-cliente').classList.add('on');
}
function saveCliente(){
  const id=g('cli-id').value||uid();
  const c={id,nome:g('cli-nome').value.trim(),cognome:g('cli-cognome').value.trim(),tel:g('cli-tel').value.trim(),email:g('cli-email').value.trim(),note:g('cli-note').value.trim()};
  if(!c.nome){alert('Inserisci il nome.');return}
  const idx=DB.clienti.findIndex(x=>x.id===id);
  if(idx>=0)DB.clienti[idx]=c; else DB.clienti.push(c);
  saveDB('clienti');updateCounts();g('modal-cliente').classList.remove('on');renderClienti();
}
function delCliente(id){
  if(!confirm('Eliminare cliente e tutti i suoi dati?'))return;
  DB.clienti=DB.clienti.filter(c=>c.id!==id);
  DB.mezzi=DB.mezzi.filter(m=>m.clienteId!==id);
  DB.interventi=DB.interventi.filter(i=>i.clienteId!==id);
  saveDB('clienti');saveDB('mezzi');saveDB('interventi');updateCounts();renderClienti();
}

// ════════════════════════════════════════════════════
// MEZZI
// ════════════════════════════════════════════════════
function openModalMezzo(cliId, mezId){
  g('mez-id').value=mezId||''; g('mez-cli-id').value=cliId;
  const cli=DB.clienti.find(c=>c.id===cliId);
  g('mez-cli-nome').textContent=cli?cli.nome+' '+cli.cognome:'—';
  g('mez-modal-title').textContent=mezId?'MODIFICA MEZZO':'NUOVO MEZZO';
  if(mezId){const m=DB.mezzi.find(x=>x.id===mezId);if(m)['marca','modello','anno','tipo','targa','note'].forEach(k=>{const el=g('mez-'+k);if(el)el.value=m[k]||''})}
  else{['marca','modello','targa','note'].forEach(k=>{const el=g('mez-'+k);if(el)el.value=''});g('mez-anno').value=new Date().getFullYear();}
  g('modal-mezzo').classList.add('on');
}
function saveMezzo(){
  const id=g('mez-id').value||uid(), cliId=g('mez-cli-id').value;
  const m={id,clienteId:cliId,marca:g('mez-marca').value.trim(),modello:g('mez-modello').value.trim(),anno:parseInt(g('mez-anno').value)||0,tipo:g('mez-tipo').value,targa:g('mez-targa').value.trim(),note:g('mez-note').value.trim()};
  if(!m.marca||!m.clienteId){alert('Inserisci marca e seleziona cliente.');return}
  const idx=DB.mezzi.findIndex(x=>x.id===id);
  if(idx>=0)DB.mezzi[idx]=m; else DB.mezzi.push(m);
  saveDB('mezzi');g('modal-mezzo').classList.remove('on');renderClienti();
}
function delMezzo(id){
  if(!confirm('Eliminare questo mezzo?'))return;
  DB.mezzi=DB.mezzi.filter(m=>m.id!==id);
  saveDB('mezzi');renderClienti();
}
function apriSimPerMezzo(cliId, mezId){
  const mez=DB.mezzi.find(m=>m.id===mezId); if(!mez)return;
  CTX={cliId,mezId,nome:DB.clienti.find(c=>c.id===cliId)?.nome+' — '+mez.marca+' '+mez.modello};
  g('ctx-nome').textContent=CTX.nome; g('ctx-banner').classList.add('on');
  nav('sim',document.querySelectorAll('.t-nav-btn')[1]);
  // Sincronizza tipo veicolo nel frame SIM8
  if(typeof syncSimFrame==='function') setTimeout(syncSimFrame, 300);
}

// ════════════════════════════════════════════════════
// APPUNTAMENTI
// ════════════════════════════════════════════════════
function openModalAppt(){
  const sel=g('appt-cliente');
  if(sel) sel.innerHTML='<option value="">— Seleziona —</option>'+DB.clienti.map(c=>`<option value="${c.id}">${c.nome} ${c.cognome}</option>`).join('');
  g('appt-id').value=''; g('appt-data').value=new Date().toISOString().slice(0,10); g('appt-desc').value='';
  const el=g('modal-appt'); if(el)el.classList.add('on');
}
function saveAppt(){
  const id=g('appt-id').value||uid();
  const a={id,clienteId:g('appt-cliente').value,data:g('appt-data').value,ora:g('appt-ora').value,desc:g('appt-desc').value.trim()};
  if(!a.clienteId||!a.data){alert('Seleziona cliente e data.');return}
  DB.appuntamenti=DB.appuntamenti||[];
  const idx=DB.appuntamenti.findIndex(x=>x.id===id);
  if(idx>=0)DB.appuntamenti[idx]=a; else DB.appuntamenti.push(a);
  saveDB('appuntamenti');g('modal-appt').classList.remove('on');renderDashboard();
}
function delAppt(id){
  DB.appuntamenti=(DB.appuntamenti||[]).filter(a=>a.id!==id);
  saveDB('appuntamenti');renderDashboard();
}

// ════════════════════════════════════════════════════
// INTERVENTI — lista
// ════════════════════════════════════════════════════
function intCardHTML(i){
  const cli=DB.clienti.find(c=>c.id===i.clienteId), mez=DB.mezzi.find(m=>m.id===i.mezzoId);
  const tags=(i.tipi||[]).map(t=>TIPI_LAV.find(x=>x.id===t)?.icon||'').join(' ');
  const sc={aperto:'var(--gold)',chiuso:'var(--green)',sospeso:'var(--txt2)'}[i.stato||'chiuso'];
  return `<div class="int-card" onclick="openLavoro('${i.id}','view')">
    <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:10px">
      <div style="flex:1">
        <div style="font-weight:600;font-size:14px">${cli?cli.nome+' '+cli.cognome:'—'}</div>
        <div style="font-size:12px;color:var(--txt2);margin-top:2px">${mez?mez.marca+' '+mez.modello+' '+(mez.anno||''):'—'}</div>
        <div style="margin-top:7px;font-size:14px">${tags}</div>
      </div>
      <div style="text-align:right;flex-shrink:0">
        <div style="font-size:11px;color:var(--txt3);font-family:var(--fm)">${i.data||''}</div>
        <div style="margin-top:4px"><span class="badge" style="background:none;border:1px solid ${sc};color:${sc}">${(i.stato||'chiuso').toUpperCase()}</span></div>
      </div>
    </div>
  </div>`;
}
function renderInterventi(q){
  q=(q||'').toLowerCase();
  const list=[...DB.interventi].reverse().filter(i=>{
    const cli=DB.clienti.find(c=>c.id===i.clienteId), mez=DB.mezzi.find(m=>m.id===i.mezzoId);
    return [cli?cli.nome+' '+cli.cognome:'',mez?mez.marca+' '+mez.modello:'',i.data||''].join(' ').toLowerCase().includes(q);
  });
  g('list-interventi').innerHTML=list.length
    ? list.map(i=>intCardHTML(i)).join('')
    : `<div style="text-align:center;padding:40px;color:var(--txt3)">Nessun lavoro.<br>
       <button class="btn btn-pr" style="margin-top:13px" onclick="nuovoLavoro()">＋ Nuovo</button></div>`;
}

// ════════════════════════════════════════════════════
// WIZARD LAVORO
// ════════════════════════════════════════════════════
function nuovoLavoro(){ wzState={}; renderWiz(0); g('modal-lavoro').classList.add('on'); }
function nuovoLavoroCliente(cliId){ wzState={clienteId:cliId}; renderWiz(0); g('modal-lavoro').classList.add('on'); }
function nuovoLavoroMezzo(cliId,mezId){ wzState={clienteId:cliId,mezzoId:mezId}; renderWiz(0); g('modal-lavoro').classList.add('on'); }

function renderWiz(step){
  wzState.step=step;
  g('lav-modal-title').textContent = wzState.id ? 'MODIFICA LAVORO' : 'NUOVO LAVORO';
  g('lav-pdf-btn').style.display='none';
  const steps=['Cliente & Mezzo','Tipo lavoro','Esecuzione','Riepilogo'];
  let html=`<div class="wiz-steps">${steps.map((s,i)=>`<div class="wstep ${i<step?'done':i===step?'on':''}">
    <span class="wn">${i<step?'✓':(i+1)}</span>${s}</div>`).join('')}</div>`;

  if(step===0){
    const cliOpts=DB.clienti.map(c=>`<option value="${c.id}"${wzState.clienteId===c.id?' selected':''}>${c.nome} ${c.cognome}</option>`).join('');
    const mezziC=wzState.clienteId?DB.mezzi.filter(m=>m.clienteId===wzState.clienteId):[];
    html+=`<div style="display:flex;gap:8px;align-items:end;margin-bottom:10px">
      <div class="fl" style="flex:1;margin:0"><label>Cliente</label>
        <select id="wz-cli" onchange="wzState.clienteId=this.value;wzState.mezzoId='';renderWiz(0)">
          <option value="">— Seleziona —</option>${cliOpts}</select></div>
      <button class="btn btn-sc btn-sm" onclick="openModalCliente()">＋</button></div>`;
    if(wzState.clienteId){
      const mezOpts=mezziC.map(m=>`<option value="${m.id}"${wzState.mezzoId===m.id?' selected':''}>${m.marca} ${m.modello} ${m.anno||''}</option>`).join('');
      html+=`<div style="display:flex;gap:8px;align-items:end;margin-bottom:10px">
        <div class="fl" style="flex:1;margin:0"><label>Mezzo</label>
          <select id="wz-mez"><option value="">— Seleziona —</option>${mezOpts}</select></div>
        <button class="btn btn-sc btn-sm" onclick="openModalMezzo('${wzState.clienteId}')">＋</button></div>`;
    }
    html+=`<div class="g2"><div class="fl"><label>Data</label>
      <input type="date" id="wz-data" value="${wzState.data||new Date().toISOString().slice(0,10)}"></div>
      <div class="fl"><label>Stato</label><select id="wz-stato">
        <option value="aperto"${wzState.stato==='aperto'?' selected':''}>🔧 Aperto</option>
        <option value="chiuso"${!wzState.stato||wzState.stato==='chiuso'?' selected':''}>✓ Chiuso</option>
        <option value="sospeso"${wzState.stato==='sospeso'?' selected':''}>⏸ Sospeso</option>
      </select></div></div>
    <div class="fl"><label>Problema riportato</label>
      <textarea id="wz-prob" rows="3" placeholder="Descrizione del problema...">${wzState.prob||''}</textarea></div>`;

  } else if(step===1){
    html+=`<div style="font-size:12px;color:var(--txt2);margin-bottom:14px">Seleziona tutto ciò che verrà eseguito:</div>
    <div class="tipo-grid">${TIPI_LAV.map(t=>{
      const sel=(wzState.tipi||[]).includes(t.id);
      return `<div class="tipo-btn${sel?' '+t.cls:''}" onclick="wzToggleTipo('${t.id}')">
        <div class="tipo-icon">${t.icon}</div>
        <div class="tipo-name" style="color:${sel?t.col:'var(--txt)'}">${t.nome}</div>
        <div class="tipo-desc">${t.desc}</div></div>`;
    }).join('')}</div>
    <div class="fl"><label>Note generali</label>
      <textarea id="wz-note" rows="2">${wzState.note||''}</textarea></div>`;

  } else if(step===2){
    const tipi=wzState.tipi||[];
    if(!tipi.length){html+=`<div class="alert alert-warn"><span>⚠</span><span>Torna indietro e seleziona almeno un tipo di lavoro.</span></div>`}
    const oliOpts=`<option value="">—</option>${DB.magazzino.filter(m=>m.cat==='olio').map(o=>`<option value="${o.id}">${o.nome} (${o.qty}ml)</option>`).join('')}`;
    const tenOpts=`<option value="">—</option>${DB.magazzino.filter(m=>m.cat==='tenuta'||m.cat==='oring'||m.cat==='parapolvere').map(t=>`<option value="${t.id}">${t.nome} — qtà: ${t.qty}</option>`).join('')}`;

    if(tipi.includes('rev_forc')){
      html+=`<div class="recap-block"><div class="recap-title" style="color:var(--blue)">🔧 Revisione Forcella</div>
        <div class="g2" style="margin-bottom:9px"><div class="fl"><label>Olio usato</label><select id="rf-oli">${oliOpts}</select></div>
        <div class="fl"><label>Quantità (ml)</label><input type="number" id="rf-ml" value="${wzState.rf_ml||0}" step="10"></div></div>
        ${['Tenute SX','Tenute DX','Parapolvere SX','Parapolvere DX','Stelo SX','Stelo DX','Boccola SX','Boccola DX','Spider','Vite fondo canna'].map((item,i)=>
          `<div class="chk-item${(wzState.rf_chk||{})[i]?' checked done':''}" onclick="wzChk('rf_chk',${i},this)">
            <input type="checkbox"${(wzState.rf_chk||{})[i]?' checked':''}><span class="chk-lbl">${item}</span></div>`).join('')}
        <div class="fl" style="margin-top:9px"><label>Note</label><textarea id="rf-note" rows="2">${wzState.rf_note||''}</textarea></div></div>`;
    }
    if(tipi.includes('rev_mono')){
      html+=`<div class="recap-block"><div class="recap-title" style="color:var(--blue)">🔧 Revisione Mono</div>
        <div class="g2" style="margin-bottom:9px"><div class="fl"><label>Olio usato</label><select id="rm-oli">${oliOpts}</select></div>
        <div class="fl"><label>Quantità (ml)</label><input type="number" id="rm-ml" value="${wzState.rm_ml||0}" step="10"></div></div>
        ${['Tenuta stelo','Parapolvere','O-ring valvola','O-ring piggyback','Shaft seal','Guida stelo','Valvola completa'].map((item,i)=>
          `<div class="chk-item${(wzState.rm_chk||{})[i]?' checked done':''}" onclick="wzChk('rm_chk',${i},this)">
            <input type="checkbox"${(wzState.rm_chk||{})[i]?' checked':''}><span class="chk-lbl">${item}</span></div>`).join('')}
        <div class="g2" style="margin-top:9px">
          <div class="fl"><label>Azoto (bar)</label><input type="number" id="rm-az" value="${wzState.rm_az||0}" step="0.5"></div>
          <div class="fl"><label>Livello olio (mm)</label><input type="number" id="rm-liv" value="${wzState.rm_liv||0}" step="1"></div></div>
        <div class="fl"><label>Note</label><textarea id="rm-note" rows="2">${wzState.rm_note||''}</textarea></div></div>`;
    }
    if(tipi.includes('tun_forc')){
      // Legge stack corrente dal SIM8 iframe se disponibile
      const sim8 = g('sim-frame')?.contentWindow?.SIM8;
      const getStack = v => sim8?.[v]?.shims?.filter(s=>s.d>0)
        .map(s=>(s.n>1?s.n+'x':'')+s.d+'/'+s.t).join(', ')||'';
      const stSx = getStack('mvr');
      const lscDef = sim8?.bvc?.n_clk??10, lsrDef = sim8?.mvr?.n_clk??10;
      html+=`<div class="recap-block"><div class="recap-title" style="color:var(--acc)">⌬ Tuning Forcella</div>
        <div class="disc disc-info" style="margin-bottom:10px"><span>ℹ</span><span>Valori pre-compilati dal simulatore. Modifica se necessario.</span></div>
        <div class="fl"><label>Stack MVr (rimbalzo)</label><textarea id="tf-mvr" rows="2" style="font-family:var(--fm);font-size:12px">${wzState.tf_mvr!==undefined?wzState.tf_mvr:stSx}</textarea></div>
        <div class="fl"><label>Stack MVc (compressione)</label><textarea id="tf-mvc" rows="2" style="font-family:var(--fm);font-size:12px">${wzState.tf_mvc||getStack('mvc')}</textarea></div>
        <div class="g4 fg">
          <div class="f"><label>LSC</label><input type="number" id="tf-lsc" value="${wzState.tf_lsc!==undefined?wzState.tf_lsc:lscDef}"></div>
          <div class="f"><label>HSC</label><input type="number" id="tf-hsc" value="${wzState.tf_hsc||0}"></div>
          <div class="f"><label>LSR</label><input type="number" id="tf-lsr" value="${wzState.tf_lsr!==undefined?wzState.tf_lsr:lsrDef}"></div>
          <div class="f"><label>HSR</label><input type="number" id="tf-hsr" value="${wzState.tf_hsr||0}"></div></div>
        <div class="g2"><div class="fl"><label>Olio</label><select id="tf-oli">${oliOpts}</select></div>
          <div class="fl"><label>Quantità (ml)</label><input type="number" id="tf-ml" value="${wzState.tf_ml||0}" step="10"></div></div>
        <div class="fl"><label>Note tuning</label><textarea id="tf-note" rows="2">${wzState.tf_note||''}</textarea></div>
        <button class="btn btn-bl btn-sm" style="margin-top:6px" onclick="apriSimDaWiz('forc')">⌬ Apri nel Simulatore</button></div>`;
    }
    if(tipi.includes('tun_mono')){
      const sim8 = g('sim-frame')?.contentWindow?.SIM8;
      const getStack = v => sim8?.[v]?.shims?.filter(s=>s.d>0)
        .map(s=>(s.n>1?s.n+'x':'')+s.d+'/'+s.t).join(', ')||'';
      const lscDef = sim8?.bvc?.n_clk??10, lsrDef = sim8?.mvr?.n_clk??10;
      html+=`<div class="recap-block"><div class="recap-title" style="color:var(--acc)">⌬ Tuning Mono</div>
        <div class="fl"><label>Stack MVr</label><textarea id="tm-mvr" rows="2" style="font-family:var(--fm);font-size:12px">${wzState.tm_mvr!==undefined?wzState.tm_mvr:getStack('mvr')}</textarea></div>
        <div class="fl"><label>Stack MVc</label><textarea id="tm-mvc" rows="2" style="font-family:var(--fm);font-size:12px">${wzState.tm_mvc!==undefined?wzState.tm_mvc:getStack('mvc')}</textarea></div>
        <div class="fl"><label>Stack BVc</label><textarea id="tm-bvc" rows="2" style="font-family:var(--fm);font-size:12px">${wzState.tm_bvc!==undefined?wzState.tm_bvc:getStack('bvc')}</textarea></div>
        <div class="g4 fg">
          <div class="f"><label>LSC</label><input type="number" id="tm-lsc" value="${wzState.tm_lsc!==undefined?wzState.tm_lsc:lscDef}"></div>
          <div class="f"><label>HSC</label><input type="number" id="tm-hsc" value="${wzState.tm_hsc||0}"></div>
          <div class="f"><label>LSR</label><input type="number" id="tm-lsr" value="${wzState.tm_lsr!==undefined?wzState.tm_lsr:lsrDef}"></div>
          <div class="f"><label>HSR</label><input type="number" id="tm-hsr" value="${wzState.tm_hsr||0}"></div></div>
        <div class="g2"><div class="fl"><label>Olio</label><select id="tm-oli">${oliOpts}</select></div>
          <div class="fl"><label>Quantità (ml)</label><input type="number" id="tm-ml" value="${wzState.tm_ml||0}" step="10"></div></div>
        <div class="fl"><label>Note tuning</label><textarea id="tm-note" rows="2">${wzState.tm_note||''}</textarea></div>
        <button class="btn btn-bl btn-sm" style="margin-top:6px" onclick="apriSimDaWiz('mono')">⌬ Apri nel Simulatore</button></div>`;
    }
    if(tipi.includes('cambio_olio')&&!tipi.includes('tun_forc')&&!tipi.includes('tun_mono')){
      html+=`<div class="recap-block"><div class="recap-title" style="color:var(--green)">🛢 Cambio Olio</div>
        <div class="g2"><div class="fl"><label>Olio</label><select id="co-oli">${oliOpts}</select></div>
        <div class="fl"><label>Quantità (ml)</label><input type="number" id="co-ml" value="${wzState.co_ml||0}" step="10"></div></div></div>`;
    }
    if(tipi.includes('tenute')){
      html+=`<div class="recap-block"><div class="recap-title" style="color:var(--gold)">○ Sostituzione Tenute</div>
        <div class="fl"><label>Tenuta dal magazzino</label><select id="ten-sel">${tenOpts}</select></div>
        <div class="fl"><label>Note</label><input type="text" id="ten-note" value="${wzState.ten_note||''}" placeholder="48mm WP SKF…"></div></div>`;
    }
    if(tipi.includes('molla')){
      html+=`<div class="recap-block"><div class="recap-title" style="color:var(--gold)">〰 Sostituzione Molla</div>
        <div class="g2"><div class="fl"><label>Molla (N/mm)</label><input type="number" id="mol-k" value="${wzState.mol_k||0}" step="0.5"></div>
        <div class="fl"><label>Precarico (mm)</label><input type="number" id="mol-pre" value="${wzState.mol_pre||0}" step="1"></div></div>
        <div class="fl"><label>Note</label><textarea id="mol-note" rows="2">${wzState.mol_note||''}</textarea></div></div>`;
    }
    if(tipi.includes('sag')){
      html+=`<div class="recap-block"><div class="recap-title" style="color:var(--green)">📐 SAG / Assetto</div>
        <div class="g3"><div class="fl"><label>SAG statico (mm)</label><input type="number" id="sag-s" value="${wzState.sag_s||0}" step="1"></div>
        <div class="fl"><label>SAG dinamico (mm)</label><input type="number" id="sag-d" value="${wzState.sag_d||0}" step="1"></div>
        <div class="fl"><label>Peso pilota (kg)</label><input type="number" id="sag-p" value="${wzState.sag_p||0}" step="1"></div></div>
        <div class="fl"><label>Note assetto</label><textarea id="sag-note" rows="2">${wzState.sag_note||''}</textarea></div></div>`;
    }

  } else if(step===3){
    const cli=DB.clienti.find(c=>c.id===wzState.clienteId), mez=DB.mezzi.find(m=>m.id===wzState.mezzoId);
    html+=`<div class="recap-block"><div class="recap-title">RIEPILOGO INTERVENTO</div>
      <div class="recap-row"><span class="recap-key">Cliente</span><span class="recap-val">${cli?cli.nome+' '+cli.cognome:'—'}</span></div>
      <div class="recap-row"><span class="recap-key">Mezzo</span><span class="recap-val">${mez?mez.marca+' '+mez.modello+' '+(mez.anno||''):'—'}</span></div>
      <div class="recap-row"><span class="recap-key">Data</span><span class="recap-val">${wzState.data||'—'}</span></div>
      <div class="recap-row"><span class="recap-key">Stato</span><span class="recap-val">${wzState.stato||'chiuso'}</span></div>
      <div class="recap-row"><span class="recap-key">Lavori</span><span class="recap-val">${(wzState.tipi||[]).map(t=>TIPI_LAV.find(x=>x.id===t)?.icon+' '+TIPI_LAV.find(x=>x.id===t)?.nome).join(', ')}</span></div>
      ${wzState.prob?`<div class="recap-row"><span class="recap-key">Problema</span><span class="recap-val" style="max-width:300px">${wzState.prob}</span></div>`:''}
    </div>`;
    if((wzState.tipi||[]).includes('tun_forc')&&wzState.tf_mvr){
      html+=`<div class="recap-block"><div class="recap-title" style="color:var(--acc)">⌬ Setup Forcella</div>
        <div class="recap-row"><span class="recap-key">Stack MVr</span><span class="recap-val" style="font-size:11px;max-width:320px">${wzState.tf_mvr}</span></div>
        ${wzState.tf_mvc?`<div class="recap-row"><span class="recap-key">Stack MVc</span><span class="recap-val" style="font-size:11px">${wzState.tf_mvc}</span></div>`:''}
        <div class="recap-row"><span class="recap-key">LSC/HSC/LSR/HSR</span><span class="recap-val">${wzState.tf_lsc||0}/${wzState.tf_hsc||0}/${wzState.tf_lsr||0}/${wzState.tf_hsr||0}</span></div>
      </div>`;
    }
    if((wzState.tipi||[]).includes('tun_mono')&&wzState.tm_mvr){
      html+=`<div class="recap-block"><div class="recap-title" style="color:var(--acc)">⌬ Setup Mono</div>
        <div class="recap-row"><span class="recap-key">Stack MVr</span><span class="recap-val" style="font-size:11px">${wzState.tm_mvr}</span></div>
        ${wzState.tm_mvc?`<div class="recap-row"><span class="recap-key">Stack MVc</span><span class="recap-val" style="font-size:11px">${wzState.tm_mvc}</span></div>`:''}
        ${wzState.tm_bvc?`<div class="recap-row"><span class="recap-key">Stack BVc</span><span class="recap-val" style="font-size:11px">${wzState.tm_bvc}</span></div>`:''}
        <div class="recap-row"><span class="recap-key">LSC/HSC/LSR/HSR</span><span class="recap-val">${wzState.tm_lsc||0}/${wzState.tm_hsc||0}/${wzState.tm_lsr||0}/${wzState.tm_hsr||0}</span></div>
      </div>`;
    }
    if((wzState.tipi||[]).includes('sag')&&wzState.sag_d){
      html+=`<div class="kpi-grid c3" style="margin-bottom:13px">${[['SAG statico',wzState.sag_s,'mm'],['SAG dinamico',wzState.sag_d,'mm'],['Peso pilota',wzState.sag_p,'kg']].map(([l,v,u])=>`<div class="kpi-card"><div class="kpi-lbl">${l}</div><div class="kpi-val" style="color:var(--green)">${v||0} <span style="font-size:10px;color:var(--txt3)">${u}</span></div></div>`).join('')}</div>`;
    }
    html+=`<div class="disc disc-ok"><span>✓</span><span>Premi <strong>Salva</strong> per archiviare.</span></div>`;
  }

  html+=`<div class="wiz-foot">
    ${step>0?`<button class="btn btn-sc" onclick="renderWiz(${step-1})">← Indietro</button>`:'<div></div>'}
    <div style="display:flex;gap:8px">
      ${step<3
        ? `<button class="btn btn-pr btn-lg" onclick="wzNext()">Avanti →</button>`
        : `<button class="btn btn-gold" onclick="wzSaveNew()">＋ Altro lavoro</button>
           <button class="btn btn-gr btn-lg" onclick="wzSave()">✓ Salva e chiudi</button>`}
    </div></div>`;
  g('lav-modal-body').innerHTML=html;
}

function wzToggleTipo(id){
  wzState.tipi=wzState.tipi||[];
  const idx=wzState.tipi.indexOf(id);
  if(idx>=0)wzState.tipi.splice(idx,1); else wzState.tipi.push(id);
  renderWiz(1);
}
function wzChk(key,i,el){
  wzState[key]=wzState[key]||{};
  wzState[key][i]=!wzState[key][i];
  el.classList.toggle('checked',wzState[key][i]);
  el.classList.toggle('done',wzState[key][i]);
}
function apriSimDaWiz(tipo){
  if(!wzState.clienteId||!wzState.mezzoId){alert('Seleziona prima cliente e mezzo.');return}
  // Salva prima il lavoro in bozza per avere un ID
  if(!wzState.id) wzState.id = uid();
  wzState.stato = wzState.stato||'aperto';
  doSaveLav();

  const mez=DB.mezzi.find(m=>m.id===wzState.mezzoId);

  // Imposta il contesto con il lavId
  CTX = { cliId:wzState.clienteId, mezId:wzState.mezzoId, lavId:wzState.id };

  g('modal-lavoro').classList.remove('on');
  nav('sim', document.querySelectorAll('.t-nav-btn')[1]);

  // Imposta tipo veicolo nel SIM8 (frame potrebbe non essere pronto)
  const setVehInFrame = ()=>{
    const fr = g('sim-frame');
    const sim8 = fr?.contentWindow?.SIM8;
    if(!sim8){ setTimeout(setVehInFrame, 300); return; }
    sim8.vehType = mez?.tipo==='mtb'?'mtb':'moto';
    const doc = fr.contentWindow.document;
    doc.querySelectorAll('#s8-veh-seg .s8-seg-btn').forEach(b=>{
      b.classList.toggle('on',
        (b.textContent.includes('MTB')&&sim8.vehType==='mtb')||
        (b.textContent.includes('Moto')&&sim8.vehType==='moto'));
    });
    const hsr=doc.getElementById('s8-hsr-section');
    if(hsr) hsr.style.display=sim8.vehType==='mtb'?'block':'none';
  };
  setTimeout(setVehInFrame, 200);

  if(typeof updateSimSaveBar==='function') updateSimSaveBar();
}

function wzCollect(){
  const step=wzState.step;
  if(step===0){
    const cliId=g('wz-cli')?.value||wzState.clienteId, mezId=g('wz-mez')?.value||wzState.mezzoId;
    if(!cliId){alert('Seleziona un cliente.');return false}
    if(!mezId){alert('Seleziona un mezzo.');return false}
    wzState.clienteId=cliId; wzState.mezzoId=mezId;
    wzState.data=g('wz-data')?.value; wzState.stato=g('wz-stato')?.value||'chiuso'; wzState.prob=g('wz-prob')?.value;
  } else if(step===1){
    wzState.note=g('wz-note')?.value;
    if(!wzState.tipi?.length){alert('Seleziona almeno un tipo di lavoro.');return false}
  } else if(step===2){
    const t=wzState.tipi||[];
    const gv=id=>{const el=g(id);return el?el.value:''};
    const gn=id=>{const el=g(id);return el?parseFloat(el.value)||0:0};
    const gi=id=>{const el=g(id);return el?parseInt(el.value)||0:0};
    if(t.includes('rev_forc')){wzState.rf_oliId=gv('rf-oli');wzState.rf_ml=gn('rf-ml');wzState.rf_note=gv('rf-note')}
    if(t.includes('rev_mono')){wzState.rm_oliId=gv('rm-oli');wzState.rm_ml=gn('rm-ml');wzState.rm_az=gn('rm-az');wzState.rm_liv=gn('rm-liv');wzState.rm_note=gv('rm-note')}
    if(t.includes('tun_forc')){wzState.tf_mvr=gv('tf-mvr');wzState.tf_mvc=gv('tf-mvc');wzState.tf_lsc=gi('tf-lsc');wzState.tf_hsc=gi('tf-hsc');wzState.tf_lsr=gi('tf-lsr');wzState.tf_hsr=gi('tf-hsr');wzState.tf_oliId=gv('tf-oli');wzState.tf_ml=gn('tf-ml');wzState.tf_note=gv('tf-note')}
    if(t.includes('tun_mono')){wzState.tm_mvr=gv('tm-mvr');wzState.tm_mvc=gv('tm-mvc');wzState.tm_bvc=gv('tm-bvc');wzState.tm_lsc=gi('tm-lsc');wzState.tm_hsc=gi('tm-hsc');wzState.tm_lsr=gi('tm-lsr');wzState.tm_hsr=gi('tm-hsr');wzState.tm_oliId=gv('tm-oli');wzState.tm_ml=gn('tm-ml');wzState.tm_note=gv('tm-note')}
    if(t.includes('cambio_olio')){wzState.co_oliId=gv('co-oli');wzState.co_ml=gn('co-ml')}
    if(t.includes('tenute')){wzState.ten_id=gv('ten-sel');wzState.ten_note=gv('ten-note')}
    if(t.includes('molla')){wzState.mol_k=gn('mol-k');wzState.mol_pre=gn('mol-pre');wzState.mol_note=gv('mol-note')}
    if(t.includes('sag')){wzState.sag_s=gn('sag-s');wzState.sag_d=gn('sag-d');wzState.sag_p=gn('sag-p');wzState.sag_note=gv('sag-note')}
  }
  return true;
}
function wzNext(){ if(wzCollect())renderWiz(wzState.step+1); }
function wzSave(){ if(!wzCollect())return; doSaveLav(); g('modal-lavoro').classList.remove('on'); renderInterventi(); renderDashboard(); }
function wzSaveNew(){ if(!wzCollect())return; doSaveLav(); wzState={clienteId:wzState.clienteId,mezzoId:wzState.mezzoId}; renderWiz(0); }

function doSaveLav(){
  const id=wzState.id||uid();
  const lav={...wzState,id,createdAt:wzState.createdAt||new Date().toISOString()};
  // Scala magazzino oli
  [[lav.tf_oliId,lav.tf_ml],[lav.tm_oliId,lav.tm_ml],[lav.co_oliId,lav.co_ml],[lav.rf_oliId,lav.rf_ml],[lav.rm_oliId,lav.rm_ml]]
    .forEach(([oid,ml])=>{ if(oid&&ml>0){const o=DB.magazzino.find(x=>x.id===oid);if(o)o.qty=Math.max(0,o.qty-ml)} });
  saveDB('magazzino');
  const idx=DB.interventi.findIndex(x=>x.id===id);
  if(idx>=0)DB.interventi[idx]=lav; else DB.interventi.push(lav);
  saveDB('interventi');updateCounts();
}

// ── vista dettaglio intervento ──
function openLavoro(id,mode){
  if(mode==='view'&&id){
    const lav=DB.interventi.find(x=>x.id===id); if(!lav)return;
    g('lav-modal-title').textContent='LAVORO — '+(lav.data||'');
    g('lav-pdf-btn').style.display='block';
    renderLavDetail(lav);
    g('modal-lavoro').classList.add('on');
  }
}
function renderLavDetail(lav){
  const cli=DB.clienti.find(c=>c.id===lav.clienteId), mez=DB.mezzi.find(m=>m.id===lav.mezzoId);
  const tags=(lav.tipi||[]).map(t=>{const tl=TIPI_LAV.find(x=>x.id===t);return tl?`<span class="badge badge-gy">${tl.icon} ${tl.nome}</span>`:''}).join(' ');
  const sc={aperto:'var(--gold)',chiuso:'var(--green)',sospeso:'var(--txt2)'}[lav.stato||'chiuso'];
  const storico=DB.interventi.filter(x=>x.mezzoId===lav.mezzoId&&x.id!==lav.id).sort((a,b)=>(b.data||'').localeCompare(a.data||'')).slice(0,3);

  let html=`<div class="g2" style="gap:13px;margin-bottom:15px">
    <div class="card"><div style="font-size:10px;color:var(--txt3);margin-bottom:5px;text-transform:uppercase;letter-spacing:1px">Cliente</div>
      <div style="font-weight:600;font-size:14px">${cli?cli.nome+' '+cli.cognome:'—'}</div>
      ${cli?.tel?`<div style="font-size:12px;color:var(--txt2);margin-top:3px">📞 ${cli.tel}</div>`:''}</div>
    <div class="card"><div style="font-size:10px;color:var(--txt3);margin-bottom:5px;text-transform:uppercase;letter-spacing:1px">Mezzo</div>
      <div style="font-weight:600;font-size:14px">${mez?mez.marca+' '+mez.modello:'—'}</div>
      <div style="font-size:12px;color:var(--txt2);margin-top:3px">${mez?((mez.anno||'')+' '+(mez.targa?'· '+mez.targa:'')):'—'}</div></div>
  </div>
  <div style="display:flex;gap:9px;align-items:center;margin-bottom:13px;flex-wrap:wrap">
    <div>${tags}</div>
    <span class="badge" style="margin-left:auto;background:none;border:1px solid ${sc};color:${sc}">${(lav.stato||'chiuso').toUpperCase()}</span>
    <button class="btn btn-sc btn-sm" onclick="editLavoro('${lav.id}')">✎ Modifica</button>
    <button class="btn btn-sm" style="background:rgba(232,69,60,.1);border:1px solid rgba(232,69,60,.2);color:var(--acc)"
      onclick="if(confirm('Eliminare?')){DB.interventi=DB.interventi.filter(x=>x.id!=='${lav.id}');saveDB('interventi');updateCounts();renderInterventi();g('modal-lavoro').classList.remove('on')}">✕</button>
  </div>`;

  if(lav.prob) html+=`<div class="alert alert-info" style="margin-bottom:13px"><span>📋</span><span>${lav.prob}</span></div>`;

  if((lav.tipi||[]).includes('tun_forc')){
    html+=`<div class="recap-block"><div class="recap-title" style="color:var(--acc)">⌬ Tuning Forcella</div>
      ${lav.tf_mvr?`<div class="recap-row"><span class="recap-key">Stack MVr</span><span class="recap-val" style="font-size:11px;max-width:320px">${lav.tf_mvr}</span></div>`:''}
      ${lav.tf_mvc?`<div class="recap-row"><span class="recap-key">Stack MVc</span><span class="recap-val" style="font-size:11px">${lav.tf_mvc}</span></div>`:''}
      <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:10px 0">
        ${[['LSC',lav.tf_lsc,'var(--blue)'],['HSC',lav.tf_hsc||0,'var(--acc2)'],['LSR',lav.tf_lsr,'var(--green)'],['HSR',lav.tf_hsr||0,'var(--purple)']].map(([l,v,c])=>`<div class="kpi-card"><div class="kpi-lbl">${l}</div><div class="kpi-val" style="color:${c};font-size:20px">${v||0}</div></div>`).join('')}</div>
      ${lav.tf_note?`<div style="font-size:12px;color:var(--txt2);background:var(--bg2);border-radius:5px;padding:8px 10px">${lav.tf_note}</div>`:''}
      <button class="btn btn-bl btn-sm" style="margin-top:9px" onclick="caricaSimDaLav('${lav.id}','forc')">⌬ Riapri nel Simulatore</button></div>`;
  }
  if((lav.tipi||[]).includes('tun_mono')){
    html+=`<div class="recap-block"><div class="recap-title" style="color:var(--acc)">⌬ Tuning Mono</div>
      ${lav.tm_mvr?`<div class="recap-row"><span class="recap-key">Stack MVr</span><span class="recap-val" style="font-size:11px">${lav.tm_mvr}</span></div>`:''}
      ${lav.tm_mvc?`<div class="recap-row"><span class="recap-key">Stack MVc</span><span class="recap-val" style="font-size:11px">${lav.tm_mvc}</span></div>`:''}
      ${lav.tm_bvc?`<div class="recap-row"><span class="recap-key">Stack BVc</span><span class="recap-val" style="font-size:11px">${lav.tm_bvc}</span></div>`:''}
      <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:10px 0">
        ${[['LSC',lav.tm_lsc,'var(--blue)'],['HSC',lav.tm_hsc||0,'var(--acc2)'],['LSR',lav.tm_lsr,'var(--green)'],['HSR',lav.tm_hsr||0,'var(--purple)']].map(([l,v,c])=>`<div class="kpi-card"><div class="kpi-lbl">${l}</div><div class="kpi-val" style="color:${c};font-size:20px">${v||0}</div></div>`).join('')}</div>
      <button class="btn btn-bl btn-sm" style="margin-top:9px" onclick="caricaSimDaLav('${lav.id}','mono')">⌬ Riapri nel Simulatore</button></div>`;
  }
  if((lav.tipi||[]).includes('rev_forc')){
    const items=['Tenute SX','Tenute DX','Parapolvere SX','Parapolvere DX','Stelo SX','Stelo DX','Boccola SX','Boccola DX','Spider','Vite fondo'];
    const sost=items.filter((_,i)=>(lav.rf_chk||{})[i]);
    html+=`<div class="recap-block"><div class="recap-title" style="color:var(--blue)">🔧 Revisione Forcella</div>
      ${sost.length?`<div class="recap-row"><span class="recap-key">Sostituiti</span><span class="recap-val" style="max-width:300px;font-size:12px">${sost.join(', ')}</span></div>`:''}
      ${lav.rf_note?`<div class="recap-row"><span class="recap-key">Note</span><span class="recap-val">${lav.rf_note}</span></div>`:''}</div>`;
  }
  if((lav.tipi||[]).includes('rev_mono')){
    html+=`<div class="recap-block"><div class="recap-title" style="color:var(--blue)">🔧 Revisione Mono</div>
      ${lav.rm_az?`<div class="recap-row"><span class="recap-key">Azoto</span><span class="recap-val">${lav.rm_az} bar</span></div>`:''}
      ${lav.rm_liv?`<div class="recap-row"><span class="recap-key">Livello olio</span><span class="recap-val">${lav.rm_liv} mm</span></div>`:''}
      ${lav.rm_note?`<div class="recap-row"><span class="recap-key">Note</span><span class="recap-val">${lav.rm_note}</span></div>`:''}</div>`;
  }
  if((lav.tipi||[]).includes('sag')&&lav.sag_d){
    html+=`<div class="kpi-grid c3" style="margin-bottom:13px">${[['SAG statico',lav.sag_s,'mm'],['SAG dinamico',lav.sag_d,'mm'],['Peso pilota',lav.sag_p,'kg']].map(([l,v,u])=>`<div class="kpi-card"><div class="kpi-lbl">${l}</div><div class="kpi-val" style="color:var(--green)">${v||0} <span style="font-size:10px;color:var(--txt3)">${u}</span></div></div>`).join('')}</div>`;
  }
  if(storico.length){
    html+=`<div style="margin-top:4px"><div style="font-size:10px;letter-spacing:1.5px;text-transform:uppercase;color:var(--txt3);margin-bottom:9px;font-weight:600">STORICO MEZZO</div>
      ${storico.map(s=>{const tgs=(s.tipi||[]).map(t=>TIPI_LAV.find(x=>x.id===t)?.nome||'').join(', ');return`<div class="int-card" onclick="openLavoro('${s.id}','view')"><div style="font-weight:600;font-size:13px">${s.data||'—'}</div><div style="font-size:11px;color:var(--txt2);margin-top:3px">${tgs}</div></div>`}).join('')}</div>`;
  }
  // AI
  html+=`<div class="ai-panel"><div class="ai-hdr"><span>🤖</span><span class="ai-hdr-title">AI Diagnosi & Tuning</span></div>
    <div class="ai-msgs" id="ai-msgs"><div style="color:var(--txt3);font-size:12px">Posso aiutarti con diagnosi e suggerimenti di setup basati su questo intervento e lo storico del mezzo.</div></div>
    <div class="ai-input"><input type="text" id="ai-inp" placeholder="Es: rimbalzo lento dopo i salti…" onkeydown="if(event.key==='Enter')aiChat('${lav.id}')">
    <button class="btn btn-sc btn-sm" onclick="aiChat('${lav.id}')">→</button></div></div>`;

  g('lav-modal-body').innerHTML=html;
}

function editLavoro(id){
  const lav=DB.interventi.find(x=>x.id===id); if(!lav)return;
  Object.assign(wzState,lav); renderWiz(0);
}

function caricaSimDaLav(lavId, tipo){
  const lav=DB.interventi.find(x=>x.id===lavId); if(!lav)return;

  // Imposta CTX con lavId
  CTX = { cliId:lav.clienteId, mezId:lav.mezzoId, lavId:lavId };

  // Naviga al simulatore
  g('modal-lavoro').classList.remove('on');
  nav('sim', document.querySelectorAll('.t-nav-btn')[1]);
  updateSimSaveBar();

  // Carica i dati nel SIM8 dell'iframe — aspetta che sia pronto
  const loadIntoSim8 = ()=>{
    const fr = g('sim-frame');
    const sim8 = fr?.contentWindow?.SIM8;
    const parseShimStr = fr?.contentWindow?.parseShimStr;
    if(!sim8||!fr.contentWindow.renderShimStack){
      // Iframe non ancora pronto, riprova
      setTimeout(loadIntoSim8, 300);
      return;
    }
    const parseStack=(str, valve)=>{
      if(!str) return;
      const parts=str.split(',').map(s=>s.trim()).filter(Boolean);
      sim8[valve].shims=parts.map(s=>{
        const sl=s.split('/');
        const p=fr.contentWindow.parseShimStr(sl[0]);
        return p?{raw:sl[0],d:p.d,t:parseFloat(sl[1])||.1,n:p.n,id_int:sim8[valve].id_int||6}:null;
      }).filter(Boolean);
    };

    parseStack(lav.tf_bvc||lav.tm_bvc,'bvc');
    parseStack(lav.tf_mvc||lav.tm_mvc,'mvc');
    parseStack(lav.tf_mvr||lav.tm_mvr,'mvr');

    // Registri
    const lsc=lav.tf_lsc??lav.tm_lsc;
    const lsr=lav.tf_lsr??lav.tm_lsr;
    if(lsc!=null){ sim8.bvc.n_clk=lsc; }
    if(lsr!=null){ sim8.mvr.n_clk=lsr; }
    if(lav.tf_hsc!=null){ sim8.bvc.hsc_pre=lav.tf_hsc; }
    if(lav.mvc_clk!=null){ sim8.mvc.n_clk=lav.mvc_clk; }
    if(lav.tf_hsr!=null){ sim8.mvr.hsr_n=lav.tf_hsr; }

    // Tipo veicolo
    const mez=DB.mezzi.find(m=>m.id===lav.mezzoId);
    sim8.vehType=mez?.tipo==='mtb'?'mtb':'moto';

    // Render stack e ricalcola
    ['bvc','mvc','mvr'].forEach(v=>fr.contentWindow.renderShimStack(v));
    fr.contentWindow.schedCalc();
  };
  setTimeout(loadIntoSim8, 200);
}

async function aiChat(lavId){
  const inp=g('ai-inp'), q=inp.value.trim(); if(!q)return;
  const msgs=g('ai-msgs');
  msgs.innerHTML+=`<div class="ai-msg u">${q}</div>`;
  inp.value='';
  msgs.innerHTML+=`<div class="ai-msg a" id="ai-ld">⏳ Analisi…</div>`;
  const lav=DB.interventi.find(x=>x.id===lavId)||{};
  const cli=DB.clienti.find(c=>c.id===lav.clienteId), mez=DB.mezzi.find(m=>m.id===lav.mezzoId);
  const stor=DB.interventi.filter(x=>x.mezzoId===lav.mezzoId).slice(-3);
  const sys=`Sei esperto di sospensioni moto/MTB per officina. Contesto:\nCliente: ${cli?cli.nome+' '+cli.cognome:'—'}\nMezzo: ${mez?mez.marca+' '+mez.modello+' '+(mez.anno||''):'—'}\nSetup MVr: ${lav.tf_mvr||lav.tm_mvr||'n/d'} · Setup MVc: ${lav.tf_mvc||lav.tm_mvc||'n/d'}\nLSC=${lav.tf_lsc||lav.tm_lsc||0} LSR=${lav.tf_lsr||lav.tm_lsr||0}\nStorico: ${stor.length} interventi precedenti\nRispondi in italiano, conciso, con valori numerici dove possibile.`;
  try{
    const resp=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({model:'claude-sonnet-4-20250514',max_tokens:900,system:sys,messages:[{role:'user',content:q}]})});
    const data=await resp.json(); const txt=data.content?.[0]?.text||'Errore.';
    g('ai-ld').outerHTML=`<div class="ai-msg a">${txt.replace(/\n/g,'<br>')}</div>`;
  }catch(e){g('ai-ld').outerHTML=`<div class="ai-msg a" style="color:var(--acc)">Errore API.</div>`;}
  msgs.scrollTop=msgs.scrollHeight;
}

// ── PDF ──
function exportPDF(){
  const lavId = document.getElementById('lav-modal-body')?.innerHTML?.match(/caricaSimDaLav\('([^']+)'/)?.[1] || DB.interventi[DB.interventi.length-1]?.id;
  const lav=DB.interventi.find(x=>x.id===lavId); if(!lav){alert('Nessun lavoro attivo.');return}
  const cli=DB.clienti.find(c=>c.id===lav.clienteId), mez=DB.mezzi.find(m=>m.id===lav.mezzoId);
  const {jsPDF}=window.jspdf; const doc=new jsPDF({unit:'mm',format:'a4'});
  const W=210,M=18,lh=7; let y=M;
  doc.setFillColor(8,10,15); doc.rect(0,0,W,38,'F');
  doc.setTextColor(232,69,60); doc.setFontSize(28); doc.setFont('helvetica','bold'); doc.text('AMMORTEC',M,18);
  doc.setTextColor(220,226,239); doc.setFontSize(10); doc.setFont('helvetica','normal'); doc.text('Officina Sospensioni',M,26);
  doc.setTextColor(92,104,128); doc.text('Data: '+lav.data+' · '+(lav.stato||'chiuso').toUpperCase(),W-M,26,{align:'right'});
  y=50;
  const row=(k,v)=>{ doc.setTextColor(92,104,128); doc.setFont('helvetica','normal'); doc.setFontSize(9); doc.text(k,M,y); doc.setTextColor(220,226,239); doc.setFont('helvetica','bold'); doc.text(String(v||'—'),M+55,y); y+=lh; };
  row('CLIENTE:',cli?cli.nome+' '+cli.cognome:'—'); row('TELEFONO:',cli?.tel||'—'); row('MEZZO:',mez?mez.marca+' '+mez.modello+' '+(mez.anno||''):'—'); row('TARGA:',mez?.targa||'—'); y+=4;
  doc.setDrawColor(26,32,48); doc.line(M,y,W-M,y); y+=8;
  doc.setTextColor(92,104,128); doc.setFont('helvetica','bold'); doc.setFontSize(9); doc.text('LAVORI ESEGUITI',M,y); y+=6;
  (lav.tipi||[]).forEach(t=>{const tl=TIPI_LAV.find(x=>x.id===t);if(tl){doc.setTextColor(220,226,239);doc.setFont('helvetica','normal');doc.text('• '+tl.nome,M+3,y);y+=lh}});
  if(lav.prob){y+=3; doc.setTextColor(92,104,128); doc.setFont('helvetica','bold'); doc.text('PROBLEMA:',M,y); y+=5; doc.setFont('helvetica','normal'); doc.setTextColor(220,226,239); doc.splitTextToSize(lav.prob,W-M*2).forEach(l=>{doc.text(l,M+3,y);y+=lh})}
  y+=5; doc.setDrawColor(26,32,48); doc.line(M,y,W-M,y); y+=8;
  if((lav.tipi||[]).includes('tun_forc')&&lav.tf_mvr){
    doc.setTextColor(232,69,60); doc.setFont('helvetica','bold'); doc.text('SETUP FORCELLA',M,y); y+=6;
    doc.setTextColor(220,226,239); doc.setFont('helvetica','normal');
    doc.text('Stack MVr: '+lav.tf_mvr,M+3,y); y+=lh;
    if(lav.tf_mvc){doc.text('Stack MVc: '+lav.tf_mvc,M+3,y);y+=lh}
    doc.text(`LSC ${lav.tf_lsc||0}   HSC ${lav.tf_hsc||0}   LSR ${lav.tf_lsr||0}   HSR ${lav.tf_hsr||0}`,M+3,y); y+=lh;
    if(lav.tf_note){doc.setTextColor(92,104,128);doc.text('Note: '+lav.tf_note,M+3,y);y+=lh} y+=4;
  }
  if((lav.tipi||[]).includes('tun_mono')&&lav.tm_mvr){
    doc.setTextColor(232,69,60); doc.setFont('helvetica','bold'); doc.text('SETUP MONO',M,y); y+=6;
    doc.setTextColor(220,226,239); doc.setFont('helvetica','normal');
    doc.text('Stack MVr: '+lav.tm_mvr,M+3,y); y+=lh;
    if(lav.tm_mvc){doc.text('Stack MVc: '+lav.tm_mvc,M+3,y);y+=lh}
    if(lav.tm_bvc){doc.text('Stack BVc: '+lav.tm_bvc,M+3,y);y+=lh}
    doc.text(`LSC ${lav.tm_lsc||0}   HSC ${lav.tm_hsc||0}   LSR ${lav.tm_lsr||0}   HSR ${lav.tm_hsr||0}`,M+3,y); y+=lh; y+=4;
  }
  if((lav.tipi||[]).includes('sag')&&lav.sag_d){
    doc.setTextColor(41,201,122); doc.setFont('helvetica','bold'); doc.text('SAG / ASSETTO',M,y); y+=6;
    doc.setTextColor(220,226,239); doc.setFont('helvetica','normal');
    doc.text(`SAG statico: ${lav.sag_s||0}mm   SAG dinamico: ${lav.sag_d||0}mm   Peso pilota: ${lav.sag_p||0}kg`,M+3,y); y+=lh; y+=4;
  }
  y=Math.max(y,262); doc.setFillColor(8,10,15); doc.rect(0,y,W,297-y,'F');
  doc.setFontSize(8); doc.setTextColor(46,53,72); doc.setFont('helvetica','normal');
  doc.text('Ammortec v7 · '+new Date().toLocaleDateString('it-IT'),M,y+10);
  doc.text('Firma cliente: _______________________',W-M,y+10,{align:'right'});
  doc.save('ammortec_'+lav.data+'_'+(cli?cli.cognome:'lav')+'.pdf');
}

// Alias PDF con ID esplicito (chiamato dal modal riepilogo setup simulatore)
function exportPDF_fromLav(lavId){
  const lav = DB.interventi.find(x=>x.id===lavId);
  if(!lav){ alert('Intervento non trovato.'); return; }
  // Riusa exportPDF impostando il lav corrente nel modal
  // Per semplicità, reimplementa la chiamata con l'id corretto
  const {jsPDF}=window.jspdf; const doc=new jsPDF({unit:'mm',format:'a4'});
  const W=210,M=18,lh=7; let y=M;
  const cli=DB.clienti.find(c=>c.id===lav.clienteId);
  const mez=DB.mezzi.find(m=>m.id===lav.mezzoId);

  doc.setFillColor(8,10,15); doc.rect(0,0,W,38,'F');
  doc.setTextColor(232,69,60); doc.setFontSize(28); doc.setFont('helvetica','bold');
  doc.text('AMMORTEC',M,18);
  doc.setTextColor(220,226,239); doc.setFontSize(10); doc.setFont('helvetica','normal');
  doc.text('Officina Sospensioni — Setup Tuning',M,26);
  doc.setTextColor(92,104,128);
  doc.text('Data: '+lav.data+' · '+(lav.stato||'').toUpperCase(),W-M,26,{align:'right'});
  y=50;
  const row=(k,v)=>{doc.setTextColor(92,104,128);doc.setFont('helvetica','normal');doc.setFontSize(9);doc.text(k,M,y);doc.setTextColor(220,226,239);doc.setFont('helvetica','bold');doc.text(String(v||'—'),M+55,y);y+=lh};
  row('CLIENTE:',cli?cli.nome+' '+cli.cognome:'—'); row('MEZZO:',mez?mez.marca+' '+mez.modello+' '+(mez.anno||''):'—'); y+=4;
  doc.setDrawColor(26,32,48); doc.line(M,y,W-M,y); y+=8;

  // Stack
  const stacks = [
    ['Stack MVr', lav.tf_mvr||lav.tm_mvr],
    ['Stack MVc', lav.tf_mvc||lav.tm_mvc],
    ['Stack BVc', lav.tf_bvc||lav.tm_bvc],
  ].filter(([,v])=>v);
  if(stacks.length){
    doc.setTextColor(232,69,60); doc.setFont('helvetica','bold'); doc.text('SHIM STACKS',M,y); y+=6;
    stacks.forEach(([k,v])=>{
      doc.setTextColor(92,104,128); doc.setFont('helvetica','normal'); doc.text(k+':',M+3,y);
      doc.setTextColor(220,226,239);
      doc.splitTextToSize(v,W-M*2-20).forEach(l=>{doc.text(l,M+28,y);y+=lh});
    });
    y+=3;
  }

  // Registri
  doc.setTextColor(41,201,122); doc.setFont('helvetica','bold'); doc.text('REGISTRI',M,y); y+=6;
  doc.setTextColor(220,226,239); doc.setFont('helvetica','normal');
  doc.text(`LSC: ${lav.tf_lsc??lav.tm_lsc??0}   HSC: ${lav.tf_hsc??0}   LSR: ${lav.tf_lsr??lav.tm_lsr??0}   MVC clk: ${lav.mvc_clk??0}`,M+3,y); y+=lh+3;

  // Olio e pressurizzazione
  if(lav.sim_oil){
    doc.setTextColor(59,142,234); doc.setFont('helvetica','bold'); doc.text('OLIO',M,y); y+=6;
    doc.setTextColor(220,226,239); doc.setFont('helvetica','normal'); doc.text(lav.sim_oil,M+3,y); y+=lh;
  }
  if(lav.sim_press){
    doc.setTextColor(59,142,234); doc.setFont('helvetica','bold'); doc.text('PRESSURIZZAZIONE',M,y); y+=6;
    doc.setTextColor(220,226,239); doc.setFont('helvetica','normal'); doc.text(lav.sim_press,M+3,y); y+=lh;
  }

  y=Math.max(y+10,262);
  doc.setFillColor(8,10,15); doc.rect(0,y,W,297-y,'F');
  doc.setFontSize(8); doc.setTextColor(46,53,72); doc.setFont('helvetica','normal');
  doc.text('Ammortec v7 · '+new Date().toLocaleDateString('it-IT'),M,y+10);
  doc.text('Firma cliente: _______________________',W-M,y+10,{align:'right'});
  doc.save('setup_'+lav.data+'_'+(cli?cli.cognome:'lav')+'.pdf');
}
