'use strict';
// ══════════════════════════════════════════════════════
// MAGAZZINO.JS — Spazio unico filtrabile
// Categorie: lamella, olio, tenuta, oring, parapolvere, molla, altro
// ══════════════════════════════════════════════════════

const MAG_CATS = [
  { id:'all',         label:'Tutti',       icon:'📦', col:'var(--txt2)' },
  { id:'lamella',     label:'Lamelle',     icon:'⬡',  col:'var(--blue)' },
  { id:'olio',        label:'Oli',         icon:'🛢',  col:'var(--gold)' },
  { id:'tenuta',      label:'Tenute',      icon:'○',  col:'var(--green)' },
  { id:'parapolvere', label:'Parapolvere', icon:'◎',  col:'var(--green)' },
  { id:'oring',       label:'O-Ring',      icon:'◯',  col:'var(--txt2)' },
  { id:'molla',       label:'Molle',       icon:'〰', col:'var(--acc2)' },
  { id:'altro',       label:'Altro',       icon:'🔩', col:'var(--txt2)' },
];

let _magFilter = 'all';
let _magSearch = '';

function renderMagazzino(){
  renderMagFilters();
  renderMagItems();
}

function renderMagFilters(){
  const wrap = g('mag-cat-filters');
  if(!wrap) return;
  wrap.innerHTML = MAG_CATS.map(c=>`
    <button class="mag-cat${_magFilter===c.id?' on':''}" onclick="setMagCat('${c.id}')">
      ${c.icon} ${c.label}
      <span style="background:var(--bg3);border-radius:10px;font-size:10px;font-family:var(--fm);padding:1px 6px;margin-left:4px;color:var(--txt3)">
        ${c.id==='all'?DB.magazzino.length:DB.magazzino.filter(m=>m.cat===c.id).length}
      </span>
    </button>`).join('');
}

function setMagCat(cat){ _magFilter=cat; renderMagItems(); }

function renderMagItems(){
  const wrap = g('mag-list');
  if(!wrap) return;
  const q = _magSearch.toLowerCase();
  const items = DB.magazzino.filter(m=>{
    const matchCat = _magFilter==='all' || m.cat===_magFilter;
    const matchQ   = !q || [m.nome,m.cat,m.desc||'',m.marca||'',m.compat||''].join(' ').toLowerCase().includes(q);
    return matchCat && matchQ;
  });

  // Alert in cima
  const alerts = DB.magazzino.filter(m=>m.qty<=m.min);
  const alertHtml = alerts.length
    ? `<div class="alert alert-${alerts.some(m=>m.qty<=0)?'err':'warn'}" style="margin-bottom:13px">
        <span>${alerts.some(m=>m.qty<=0)?'✕':'⚠'}</span>
        <span>${alerts.filter(m=>m.qty<=0).length} articoli esauriti, ${alerts.filter(m=>m.qty>0).length} con scorta bassa</span>
       </div>` : '';

  if(!items.length){
    wrap.innerHTML = alertHtml + `<div style="text-align:center;padding:40px;color:var(--txt3)">
      Nessun articolo${_magFilter!=='all'?' in questa categoria':''}.
      <br><button class="btn btn-pr" style="margin-top:13px" onclick="openModalMagItem()">＋ Aggiungi</button></div>`;
    return;
  }

  wrap.innerHTML = alertHtml + items.map(m=>{
    const catInfo = MAG_CATS.find(c=>c.id===m.cat)||MAG_CATS[MAG_CATS.length-1];
    const stato   = m.qty<=0?'err':m.qty<=m.min?'warn':'ok';
    const statoTxt= m.qty<=0?'ESAURITO':m.qty<=m.min?'BASSA':'OK';
    const bgIcon  = `background:rgba(${stato==='ok'?'41,201,122':stato==='warn'?'240,160,48':'232,69,60'},.1)`;
    return `<div class="mag-item">
      <div class="mag-item-icon" style="${bgIcon}">${catInfo.icon}</div>
      <div class="mag-item-info">
        <div class="mag-item-name">${m.nome}
          <span class="badge badge-${stato}" style="margin-left:7px;font-size:10px">${statoTxt}</span>
        </div>
        <div class="mag-item-sub">${[m.desc,m.marca,m.compat].filter(Boolean).join(' · ')||catInfo.label}</div>
        ${m.cat==='lamella'?`<div style="font-size:10px;color:var(--txt3);font-family:var(--fm);margin-top:2px">ø${m.diam||'?'} · int ø${m.id_int||'?'} · ${m.thick||'?'}mm · ${m.mat||'acciaio'}</div>`:''}
        ${m.cat==='olio'?`<div style="font-size:10px;color:var(--txt3);font-family:var(--fm);margin-top:2px">cSt@40=${m.cst40||'?'} · cSt@100=${m.cst100||'?'} · SG=${m.sg||'?'}</div>`:''}
      </div>
      <div class="mag-qty-ctrl">
        <div style="text-align:center;margin-right:6px">
          <div style="font-size:10px;color:var(--txt3);text-transform:uppercase;letter-spacing:1px">Qtà${m.cat==='olio'?' (ml)':''}</div>
          <div class="qty-val" style="color:${stato==='err'?'var(--acc)':stato==='warn'?'var(--gold)':'var(--txt)'}">${m.qty}</div>
          <div style="font-size:10px;color:var(--txt3)">min ${m.min}</div>
        </div>
        <div style="display:flex;flex-direction:column;gap:3px">
          <div class="qty-btn" onclick="adjMag('${m.id}',${m.cat==='olio'?100:1})">＋</div>
          <div class="qty-btn" onclick="adjMag('${m.id}',${m.cat==='olio'?-100:-1})">−</div>
        </div>
        <div style="display:flex;flex-direction:column;gap:3px;margin-left:4px">
          <div class="qty-btn" onclick="openModalMagItem('${m.id}')" title="Modifica">✎</div>
          <div class="qty-btn" onclick="delMagItem('${m.id}')" title="Elimina">✕</div>
        </div>
      </div>
    </div>`;
  }).join('');
}

function adjMag(id, delta){
  const m=DB.magazzino.find(x=>x.id===id); if(!m)return;
  m.qty=Math.max(0, m.qty+delta);
  saveDB('magazzino'); renderMagItems(); renderMagFilters(); updateCounts();
}
function delMagItem(id){
  if(!confirm('Eliminare questo articolo?'))return;
  DB.magazzino=DB.magazzino.filter(x=>x.id!==id);
  saveDB('magazzino'); renderMagazzino(); updateCounts();
}

// ── Modal aggiungi/modifica ──
function openModalMagItem(id){
  const m = id ? DB.magazzino.find(x=>x.id===id) : null;
  const modal = g('modal-mag');
  if(!modal) return;

  const catOpts = MAG_CATS.filter(c=>c.id!=='all').map(c=>
    `<option value="${c.id}"${m?.cat===c.id?' selected':''}>${c.icon} ${c.label}</option>`).join('');

  modal.querySelector('.mbody').innerHTML = `
    <input type="hidden" id="mag-id" value="${m?.id||''}">
    <div class="fl"><label>Categoria</label>
      <select id="mag-cat" onchange="renderMagFormExtra()">
        <option value="">— Seleziona —</option>${catOpts}</select></div>
    <div class="fl"><label>Nome articolo</label>
      <input type="text" id="mag-nome" value="${m?.nome||''}" placeholder="Es: Motul 5W, Lamella ø28, Tenuta WP 48…"></div>
    <div class="g2"><div class="fl"><label>Marca</label>
      <input type="text" id="mag-marca" value="${m?.marca||''}" placeholder="WP, SKF, Motul…"></div>
      <div class="fl"><label>Compatibile con</label>
        <input type="text" id="mag-compat" value="${m?.compat||''}" placeholder="WP XPLOR 48…"></div></div>
    <div class="fl"><label>Descrizione / Note</label>
      <input type="text" id="mag-desc" value="${m?.desc||''}" placeholder="Dettagli aggiuntivi…"></div>
    <div id="mag-extra"></div>
    <div class="g3"><div class="fl"><label>Quantità</label>
        <input type="number" id="mag-qty" value="${m?.qty||0}" step="1" min="0"></div>
      <div class="fl"><label>Scorta minima</label>
        <input type="number" id="mag-min" value="${m?.min||1}" step="1" min="0"></div>
      <div class="fl"><label>Prezzo (€)</label>
        <input type="number" id="mag-prezzo" value="${m?.prezzo||0}" step="0.01"></div></div>`;

  if(m?.cat) setTimeout(()=>renderMagFormExtra(m), 0);
  modal.classList.add('on');
}

function renderMagFormExtra(prefill){
  const cat = g('mag-cat')?.value;
  const ex  = g('mag-extra'); if(!ex)return;
  if(cat==='lamella'){
    ex.innerHTML=`<div class="g4"><div class="fl"><label>Ø est (mm)</label>
      <input type="number" id="mag-diam" value="${prefill?.diam||''}" step="1" placeholder="28"></div>
      <div class="fl"><label>Ø int (mm)</label>
        <input type="number" id="mag-id-int" value="${prefill?.id_int||6}" step="0.5"></div>
      <div class="fl"><label>Spessore (mm)</label>
        <input type="number" id="mag-thick" value="${prefill?.thick||''}" step="0.05" placeholder="0.10"></div>
      <div class="fl"><label>Materiale</label>
        <select id="mag-mat"><option value="acciaio"${prefill?.mat==='acciaio'?' selected':''}>Acciaio</option>
          <option value="inox"${prefill?.mat==='inox'?' selected':''}>Inox</option>
          <option value="alluminio"${prefill?.mat==='alluminio'?' selected':''}>Alluminio</option></select></div></div>`;
  } else if(cat==='olio'){
    ex.innerHTML=`<div class="g4"><div class="fl"><label>cSt@40</label>
      <input type="number" id="mag-cst40" value="${prefill?.cst40||14}" step="0.5"></div>
      <div class="fl"><label>cSt@100</label>
        <input type="number" id="mag-cst100" value="${prefill?.cst100||5.6}" step="0.1"></div>
      <div class="fl"><label>SG</label>
        <input type="number" id="mag-sg" value="${prefill?.sg||0.85}" step="0.01"></div>
      <div class="fl"><label>SAE</label>
        <input type="text" id="mag-sae" value="${prefill?.sae||''}" placeholder="5W"></div></div>
      <div class="fl"><label>Uso</label><select id="mag-uso">
        <option value="forcella"${prefill?.uso==='forcella'?' selected':''}>Forcella</option>
        <option value="ammo"${prefill?.uso==='ammo'?' selected':''}>Ammortizzatore</option>
        <option value="entrambi"${!prefill?.uso||prefill?.uso==='entrambi'?' selected':''}>Entrambi</option></select></div>
      <div style="font-size:11px;color:var(--txt3);margin-top:3px">La quantità è in ml (1 litro = 1000)</div>`;
  } else {
    ex.innerHTML='';
  }
}

function saveMagItem(){
  const id  = g('mag-id')?.value||uid();
  const cat = g('mag-cat')?.value;
  if(!cat||cat==='all'){alert('Seleziona una categoria.');return}
  const nome = g('mag-nome')?.value?.trim();
  if(!nome){alert('Inserisci un nome.');return}

  const m = {
    id, cat, nome,
    marca:   g('mag-marca')?.value?.trim()||'',
    compat:  g('mag-compat')?.value?.trim()||'',
    desc:    g('mag-desc')?.value?.trim()||'',
    qty:     parseInt(g('mag-qty')?.value)||0,
    min:     parseInt(g('mag-min')?.value)||1,
    prezzo:  parseFloat(g('mag-prezzo')?.value)||0,
  };

  if(cat==='lamella'){
    m.diam   = parseFloat(g('mag-diam')?.value)||0;
    m.id_int = parseFloat(g('mag-id-int')?.value)||6;
    m.thick  = parseFloat(g('mag-thick')?.value)||0;
    m.mat    = g('mag-mat')?.value||'acciaio';
    if(!m.nome.includes('ø')&&m.diam) m.nome = `Lamella ø${m.diam}×${m.thick}mm`;
  }
  if(cat==='olio'){
    m.cst40  = parseFloat(g('mag-cst40')?.value)||14;
    m.cst100 = parseFloat(g('mag-cst100')?.value)||5.6;
    m.sg     = parseFloat(g('mag-sg')?.value)||0.85;
    m.sae    = g('mag-sae')?.value?.trim()||'';
    m.uso    = g('mag-uso')?.value||'entrambi';
  }

  const idx=DB.magazzino.findIndex(x=>x.id===id);
  if(idx>=0)DB.magazzino[idx]=m; else DB.magazzino.push(m);
  saveDB('magazzino'); updateCounts();
  g('modal-mag').classList.remove('on');
  renderMagazzino();
}

// ── seed demo ──
function seedMagazzino(){
  if(DB.magazzino.length) return;
  DB.magazzino = [
    // Oli
    {id:uid(),cat:'olio',nome:'Motul Fork Oil 5W',marca:'Motul',desc:'',compat:'Universale',cst40:14,cst100:5.6,sg:.85,sae:'5W',uso:'forcella',qty:2000,min:500,prezzo:18},
    {id:uid(),cat:'olio',nome:'Motul Fork Oil 2.5W',marca:'Motul',desc:'',compat:'Universale',cst40:9,cst100:3.5,sg:.84,sae:'2.5W',uso:'forcella',qty:1000,min:500,prezzo:18},
    {id:uid(),cat:'olio',nome:'WP Suspension Fluid 5W',marca:'WP',desc:'',compat:'WP',cst40:15,cst100:5.8,sg:.852,sae:'5W',uso:'entrambi',qty:1500,min:300,prezzo:22},
    {id:uid(),cat:'olio',nome:'Bel-Ray HVI 7.5W',marca:'Bel-Ray',desc:'',compat:'Universale',cst40:21,cst100:7,sg:.86,sae:'7.5W',uso:'forcella',qty:0,min:500,prezzo:16},
    // Lamelle
    {id:uid(),cat:'lamella',nome:'Lamella ø28×0.10mm',marca:'Tun',diam:28,id_int:6,thick:.10,mat:'acciaio',qty:20,min:5,desc:'',compat:'',prezzo:.8},
    {id:uid(),cat:'lamella',nome:'Lamella ø26×0.10mm',marca:'Tun',diam:26,id_int:6,thick:.10,mat:'acciaio',qty:20,min:5,desc:'',compat:'',prezzo:.8},
    {id:uid(),cat:'lamella',nome:'Lamella ø24×0.10mm',marca:'Tun',diam:24,id_int:6,thick:.10,mat:'acciaio',qty:15,min:5,desc:'',compat:'',prezzo:.8},
    {id:uid(),cat:'lamella',nome:'Lamella ø22×0.10mm',marca:'Tun',diam:22,id_int:6,thick:.10,mat:'acciaio',qty:15,min:5,desc:'',compat:'',prezzo:.8},
    {id:uid(),cat:'lamella',nome:'Lamella ø20×0.10mm',marca:'Tun',diam:20,id_int:6,thick:.10,mat:'acciaio',qty:10,min:5,desc:'',compat:'',prezzo:.8},
    {id:uid(),cat:'lamella',nome:'Lamella ø18×0.10mm',marca:'Tun',diam:18,id_int:6,thick:.10,mat:'acciaio',qty:10,min:5,desc:'',compat:'',prezzo:.8},
    {id:uid(),cat:'lamella',nome:'Lamella ø16×0.10mm',marca:'Tun',diam:16,id_int:6,thick:.10,mat:'acciaio',qty:2,min:5,desc:'',compat:'',prezzo:.8},
    // Tenute
    {id:uid(),cat:'tenuta',nome:'Tenuta forcella 48mm SKF',marca:'SKF',desc:'48×57.9×9.5',compat:'WP XPLOR 48',qty:4,min:2,prezzo:28.5},
    {id:uid(),cat:'tenuta',nome:'Tenuta forcella 46mm SKF',marca:'SKF',desc:'46×55×9',compat:'Fox 36',qty:2,min:2,prezzo:26},
    {id:uid(),cat:'parapolvere',nome:'Parapolvere 48mm WP',marca:'WP',desc:'',compat:'WP XPLOR 48',qty:3,min:2,prezzo:12},
    {id:uid(),cat:'oring',nome:'Kit O-Ring ammo',marca:'Athena',desc:'Universale',compat:'',qty:2,min:1,prezzo:15},
  ];
  saveDB('magazzino');
}
