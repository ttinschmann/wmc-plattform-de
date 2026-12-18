/* Ambulant-Kompass: Ablauf, Treppenlogik, Abschluss, Bericht, Senden. Inhalte und Einstellungen kommen aus assets/daten. */
(function(){

const DAT=window.KOMPASS_INHALTE, E=window.KOMPASS_EINSTELLUNGEN||{};
const BS=DAT.BS, ROLLEN=DAT.ROLLEN, SU=DAT.SO_UNT;
const ST=DAT.STUFEN||['Anfang','Ansätze','etabliert','gesteuert','Idealzustand'];
const KN=DAT.KN||['Strategisches Ziel','Markt','Leistungsportfolio','Kooperation','Patientensteuerung','Prozesse','Personaleinsatz','Abrechnung','Controlling','Sachkosten','Digitalisierung','Räume','Regulatorik'];
const EC={Strategie:'#3C261D',Betriebsorganisation:'#998579',Rechtsrahmen:'#4E5766'};
const WEGE=DAT.WEGE||{a:{t:'MVZ',s:'Sie führen ein oder mehrere MVZ.'},b:{t:'Krankenhaus mit Klinikambulanzen',s:'Ihr Krankenhaus erbringt ambulante Leistungen, zum Beispiel Kliniksprechstunden, Ermächtigungen oder ASV, und hat kein eigenes MVZ.'},c:{t:'Krankenhaus mit Klinikambulanzen und MVZ',s:'Ihr Krankenhaus erbringt ambulante Leistungen und betreibt eigene MVZ.'}};
const COLS=['#3C261D','#998579','#4E5766'];
const $=id=>document.getElementById(id);
let weg=null,rolle=null,D,ans,notes,idx,zus=null,kurzModus=false;
$('tiles').innerHTML=Object.entries(WEGE).map(([k,v])=>`<button type="button" class="tile" data-w="${k}"><b>${v.t}</b><span>${v.s}</span><span class="go">Auswählen</span></button>`).join('');
$('tiles').addEventListener('click',e=>{const t=e.target.closest('.tile');if(!t)return;weg=t.dataset.w;rolle=null;
  document.querySelectorAll('.tile').forEach(x=>x.classList.toggle('sel',x===t));
  $('roles').innerHTML=ROLLEN[weg].map(r=>`<button type="button" class="kchip" aria-pressed="false">${r}</button>`).join('');
  $('hinw').hidden=weg!=='c';$('hinw').textContent=DAT.HINW;$('rolebox').hidden=false;$('go').disabled=$('goK').disabled=true;
  $('rolebox').scrollIntoView({behavior:'smooth',block:'center'});});
$('roles').addEventListener('click',e=>{const b=e.target.closest('.kchip');if(!b)return;rolle=b.textContent;document.querySelectorAll('#roles .kchip').forEach(x=>x.setAttribute('aria-pressed',x===b));$('go').disabled=$('goK').disabled=false;});
function show(id){document.getElementById('v-bogen').hidden=false;['s-start','s-frage','s-zusatz','s-abschluss','s-erg'].forEach(s=>$(s).hidden=s!==id);window.scrollTo(0,0);}
const stufe=a=>{let s=1;for(let i=0;i<4;i++){if(a[i]===true)s++;else break;}return s;};
const locked=(a,i)=>{for(let k=0;k<i;k++)if(a[k]!==true)return true;return false;};
const complete=a=>{for(let i=0;i<4;i++){if(a[i]===null)return false;if(a[i]===false)return true;}return true;};
function start(kurz){kurzModus=kurz;D=kurz?BS.filter(b=>b.kurz):BS.slice();ans=D.map(()=>[null,null,null,null]);notes=D.map(()=>'');idx=0;zus=null;$('fweg').textContent=WEGE[weg].t+(kurz?' · Kurzversion':'');show('s-frage');render();}
$('go').addEventListener('click',()=>start(false));$('goK').addEventListener('click',()=>start(true));
function render(){const d=D[idx],a=ans[idx];
  $('prog').innerHTML=D.map((b,i)=>`<span class="${i<idx?'d':i===idx?'n':''}" data-tip="${b.e} · ${b.n}" title="${b.e} · ${b.n}"></span>`).join('');
  $('febene').textContent=d.e+' · Baustein '+(idx+1)+' von '+D.length;
  $('febene').style.color=EC[d.e];$('fname').textContent=d.n;
  $('qs').innerHTML=d.q[weg].map((t,i)=>locked(a,i)?'':`<div class="q"><p>${t}</p><div class="yn" role="group" aria-label="Antwort"><button type="button" data-i="${i}" data-v="1" aria-pressed="${a[i]===true}">Ja</button><button type="button" data-i="${i}" data-v="0" aria-pressed="${a[i]===false}">Nein</button></div></div>`).join('');
  $('anm').value=notes[idx];$('back').disabled=idx===0;$('next').disabled=!complete(a);$('next').textContent=idx===D.length-1?'Weiter zum Bericht':'Weiter';}
$('anm').addEventListener('input',()=>notes[idx]=$('anm').value);
$('prog').addEventListener('click',e=>{const t=e.target.closest('span');document.querySelectorAll('#prog span.tip').forEach(x=>{if(x!==t)x.classList.remove('tip');});if(t){t.classList.toggle('tip');clearTimeout(window._tt);window._tt=setTimeout(()=>t.classList.remove('tip'),2500);}});
$('qs').addEventListener('click',e=>{const b=e.target.closest('button[data-i]');if(!b)return;const i=+b.dataset.i,a=ans[idx];a[i]=b.dataset.v==='1';if(a[i]===false)for(let k=i+1;k<4;k++)a[k]=null;render();});
$('back').addEventListener('click',()=>{if(idx>0){idx--;render();}});
$('next').addEventListener('click',()=>{if(idx<D.length-1){idx++;render();window.scrollTo(0,0);}else if(weg==='c')show('s-zusatz');else abschluss();});
$('zus').addEventListener('click',e=>{const b=e.target.closest('.kchip');if(!b)return;zus=b.dataset.v;document.querySelectorAll('#zus .kchip').forEach(x=>x.setAttribute('aria-pressed',x===b));});
$('zusgo').addEventListener('click',abschluss);
function fin(extra){const r={};r[rolle]=ans.map(stufe);const o={weg,name:extra.einrichtung||'Ihr Haus',rollen:r,dims:D,notes,zus:weg==='c'?{v:zus,wo:$('zuswo').value}:null,zahlen:extra.zahlen};report(o);return o;}
$('again').addEventListener('click',()=>{show('s-start');});

// Beispiele (Stufen in Reihenfolge der 13 Bausteine)
const BSP=[
 {t:'MVZ mit Defizit',weg:'a',name:'MVZ am Beispielklinikum',rollen:{'Geschäftsführung MVZ':[3,2,2,3,2,2,1,2,1,1,1,3,4]}},
 {t:'Krankenhaus mit Klinikambulanzen',weg:'b',name:'Beispielkrankenhaus Süd',rollen:{'Geschäftsführung':[2,2,1,2,2,3,1,2,2,1,1,3,4]}},
 {t:'Krankenhaus mit Klinikambulanzen und MVZ',weg:'c',name:'Beispielklinikum Nord',rollen:{'Geschäftsführung Klinik':[3,3,2,2,2,3,2,3,3,2,2,3,4]},zus:{v:'Teils',wo:'Controlling und Personaleinsatz'}},
 {t:'Team-Check MVZ',weg:'a',name:'MVZ am Beispielklinikum',rollen:{'Geschäftsführung Klinik':[3,2,2,3,2,2,1,2,1,1,1,3,4],'Geschäftsführung MVZ':[4,3,2,3,3,3,3,3,3,3,2,3,4],'Ärzte':[2,2,2,2,2,2,1.8,1.5,1.3,1.8,1.8,2,2.5]}},
];
$('bsp').innerHTML=BSP.map((b,i)=>`<button type="button" class="kchip" data-b="${i}">${b.t}</button>`).join('');
$('bsp').addEventListener('click',e=>{const b=e.target.closest('.kchip');if(!b)return;const x=BSP[+b.dataset.b];report({...x,dims:BS,notes:null,zus:x.zus||null,bsp:true});});
const esc=t=>String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;');
function gaps(st,mean){const g=st.map((s,i)=>({i,s,l:4-s,m:mean[i]})).sort((x,y)=>y.l-x.l||x.m-y.m||x.i-y.i);let t=g.filter(x=>x.l>0).slice(0,3);if(t.length<3)t=t.concat(g.filter(x=>x.s===4).slice(0,3-t.length));return t;}
function report(o){
  const roles=Object.keys(o.rollen),team=roles.length>1,dims=o.dims;
  const mean=dims.map((_,i)=>roles.reduce((s,r)=>s+o.rollen[r][i],0)/roles.length);
  const st=mean.map(v=>Math.max(1,Math.min(5,Math.round(v))));
  $('rt').textContent=(o.bsp?'Beispielbericht: ':'')+(team?'Ihr Team-Profil':(dims.length<13?'Ihr Kurzprofil':'Ihr Profil'));
  $('rsub').textContent=o.name+' · '+WEGE[o.weg].t;
  $('rmeta').innerHTML=new Date().toLocaleDateString('de-DE')+'<br>'+(team?roles.length+' Rollen':esc(roles[0]));
  netz(dims,roles.map(r=>o.rollen[r]),team,st,mean);
  $('legend').innerHTML=(team?roles.map((r,i)=>`<span><span style="display:inline-block;width:18px;height:3px;background:${COLS[i]};vertical-align:middle"></span> ${esc(r)}</span>`).join(''):'<span><span style="display:inline-block;width:18px;height:3px;background:#3C261D;vertical-align:middle"></span> Ihre Einschätzung</span>')+'<span><span style="display:inline-block;width:18px;border-top:3px dashed #7A675C;vertical-align:middle"></span> Zielwert (Stufe 4)</span><span><span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:#D55D05;vertical-align:middle"></span> Handlungsfeld</span>';
  if(team){const sp=dims.map((_,i)=>({i,d:Math.max(...roles.map(r=>o.rollen[r][i]))-Math.min(...roles.map(r=>o.rollen[r][i]))})).sort((x,y)=>y.d-x.d||x.i-y.i).filter(x=>x.d>=1).slice(0,3);
    $('spread').hidden=!sp.length;$('spread').innerHTML='<h2 style="font-size:20px">Wo die Sicht im Team auseinandergeht</h2>'+sp.map(x=>{const hi=roles.reduce((a,r)=>o.rollen[r][x.i]>o.rollen[a][x.i]?r:a,roles[0]),lo=roles.reduce((a,r)=>o.rollen[r][x.i]<o.rollen[a][x.i]?r:a,roles[0]);return `<p><b style="color:var(--ink)">${dims[x.i].n}:</b> ${hi} sieht das Haus weiter als ${lo}. Ein guter Anlass, gemeinsam auf diesen Baustein zu schauen.</p>`;}).join('');}
  else $('spread').hidden=true;
  zahlenBlock(o);
  const top=gaps(st,mean);
  $('gaps').innerHTML=top.length?top.map(x=>{const d=dims[x.i],v=d.emp[o.weg][x.s-1];return `<div class="gap"><b class="t">${d.n}</b><span class="knote">von „${ST[x.s-1]}“ zu „${ST[x.s]}“</span><p><span class="l">Wo Sie stehen:</span> ${v[0]}</p><p><span class="l">Ihr nächster Schritt:</span> ${v[1]}</p><p><span class="l">Wie wir unterstützen:</span> ${v[2]}</p></div>`;}).join(''):'<p>Sie haben überall den Idealzustand erreicht. Im Gespräch zeigen wir Ihnen, wo sich Feinsteuerung lohnt.</p>';
  $('thead').innerHTML='<tr><th>Baustein</th>'+(team?roles.map(r=>`<th>${esc(r)}</th>`).join('')+'<th>Gesamt</th>':'<th>Stufe</th>'+(o.notes?'<th>Anmerkung</th>':''))+'</tr>';
  let g='',rows='';const nc=team?roles.length+2:(o.notes?3:2);
  dims.forEach((d,i)=>{if(d.e!==g){g=d.e;rows+=`<tr><td class="g" colspan="${nc}" style="color:${EC[g]}">${g}</td></tr>`;}
    rows+=`<tr><td>${d.n}</td>`+(team?roles.map(r=>`<td>${String(o.rollen[r][i]).replace('.',',')}</td>`).join('')+`<td><b>${st[i]} ${ST[st[i]-1]}</b></td>`:`<td>${st[i]} ${ST[st[i]-1]}</td>`+(o.notes?`<td>${esc(o.notes[i]||'')}</td>`:''))+'</tr>';});
  $('tbody').innerHTML=rows;
  $('sount').innerHTML=`<summary>${SU.titel}</summary><div class="in"><ul>${SU.punkte.map(t=>`<li>${t}</li>`).join('')}</ul><p>${SU.schluss}</p></div>`;$('sount').open=false;
  $('zusout').hidden=!o.zus;if(o.zus)$('zusout').textContent='Steuern Sie Ihre MVZ anders als Ihre Klinikambulanzen? '+(o.zus.v||'keine Angabe')+(o.zus.wo?' · Wo vor allem: '+o.zus.wo:'');
  $('rhint').textContent=(team?'Werte mit Komma sind das Mittel der Antworten einer Rolle. ':'')+(dims.length<13?'Die Kurzversion betrachtet ausgewählte Bausteine. Das volle Bild zeigt die Langversion oder der Team-Check. ':'')+'Selbsteinschätzung ohne Prüfung durch WMC. Die Empfehlungen sind allgemeine Hinweise und ersetzen keine Analyse.';
  show('s-erg');
}
function netz(dims,lines,team,st,mean){
  const n=dims.length,cx=360,cy=255,R=165;const pt=(i,r)=>{const a=-Math.PI/2+i*2*Math.PI/n;return[cx+r*Math.cos(a),cy+r*Math.sin(a)];};
  const poly=f=>Array.from({length:n},(_,i)=>pt(i,f).map(v=>v.toFixed(1)).join(',')).join(' ');
  let h='';for(let r=1;r<=5;r++)h+=`<polygon points="${poly(R*r/5)}" fill="${r===5?'#FBF8F6':'none'}" stroke="#E4DCD7" stroke-width="1"/>`;
  for(let r=1;r<=5;r++){const p=pt(0,R*r/5);h+=`<text x="${(p[0]-10).toFixed(1)}" y="${(p[1]+4).toFixed(1)}" font-size="11" font-weight="700" fill="#998579" text-anchor="end" stroke="#FFFFFF" stroke-width="3" paint-order="stroke">${r}</text>`;}
  for(let i=0;i<n;i++){const e=pt(i,R);h+=`<line x1="${cx}" y1="${cy}" x2="${e[0].toFixed(1)}" y2="${e[1].toFixed(1)}" stroke="#E4DCD7"/>`;}
  lines.forEach((L,k)=>{const c=team?COLS[k]:'#3C261D';h+=`<polygon points="${L.map((s,i)=>pt(i,R*s/5).join(',')).join(' ')}" fill="${c}" fill-opacity="${team?0:.1}" stroke="${c}" stroke-width="2.4" stroke-linejoin="round"${team&&k===1?' stroke-dasharray="7 4"':''}/>`;});
  h+=`<polygon points="${poly(R*4/5)}" fill="none" stroke="#7A675C" stroke-width="2.4" stroke-dasharray="8 5"/>`;
  {const p=pt(0,R*4/5);h+=`<text x="${(p[0]+8).toFixed(1)}" y="${(p[1]-6).toFixed(1)}" font-size="12" font-weight="700" fill="#7A675C" stroke="#FFFFFF" stroke-width="4" paint-order="stroke">Zielwert Stufe 4</text>`;}
  const top=new Set(gaps(st,mean).map(x=>x.i));
  st.forEach((s,i)=>{if(top.has(i)){const p=pt(i,R*s/5);h+=`<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="6" fill="#D55D05"/>`;}});
  for(let i=0;i<n;i++){const[x,y]=pt(i,R+16);const an=Math.abs(x-cx)<8?'middle':(x>cx?'start':'end');const dy=y<cy-R+10?-4:(y>cy+R-10?14:5);h+=`<text x="${x.toFixed(1)}" y="${(y+dy).toFixed(1)}" font-size="14" font-weight="700" fill="${top.has(i)?'#A04804':EC[dims[i].e]}" text-anchor="${an}">${KN[dims[i].pos-1]}</text>`;}
  $('netz').innerHTML=h;
}
window.addEventListener('beforeprint',()=>{const d=document.getElementById('sount');if(d)d.open=true;});

window.addEventListener('hashchange',()=>{if(location.hash==='#k-bogen'||location.hash==='#k-kurz'){kongress();show('s-start');}});
/* ---------- Kongress-Link, Abschluss, Ihr Haus in Zahlen, Senden ---------- */
const LIVE=E.modus==='live';
document.body.dataset.modus=LIVE?'live':'test';
function kongress(){const k=location.hash==='#k-kurz';$('goK').hidden=!k;}
kongress();
/* Verweise aus den Einstellungen */
function links(){
  const L={datenschutz:E.datenschutzLink,impressum:E.impressumLink};
  document.querySelectorAll('a[data-link="cyber"]').forEach(a=>{a.href='#cyber';a.removeAttribute('target');a.removeAttribute('title');});
  document.querySelectorAll('a[data-link]:not([data-link="cyber"])').forEach(a=>{const u=L[a.dataset.link];if(u){a.href=u;a.target='_blank';a.rel='noopener';}else{a.href='#';a.addEventListener('click',ev=>ev.preventDefault());}});
}
links();
/* Auswahllisten */
const A=DAT.AUSWAHL,VG=DAT.VERGLEICH,EG=DAT.ERGEBNIS;
const opt=(arr,leer)=>(leer?`<option value="">${leer}</option>`:'')+arr.map(x=>`<option>${esc(x)}</option>`).join('');
$('f-traeger').innerHTML=opt(A.traeger,'Bitte wählen');$('f-land').innerHTML=opt(A.laender,'Bitte wählen');
$('f-umlagen').innerHTML=opt(A.umlagen,'keine Angabe');$('f-abstaffelung').innerHTML=opt(A.abstaffelung,'keine Angabe');
$('f-ergebnis-frage').textContent=EG.frage+' *';
let ergebnis=null;
$('f-ergebnis').innerHTML=EG.optionen.map(o=>`<button type="button" class="kchip" data-v="${esc(o.wert)}" aria-pressed="false">${esc(o.text)}</button>`).join('');
$('f-ergebnis').addEventListener('click',ev=>{const b=ev.target.closest('.kchip');if(!b)return;ergebnis=b.dataset.v;document.querySelectorAll('#f-ergebnis .kchip').forEach(x=>x.setAttribute('aria-pressed',x===b));});
/* Vergleichswerte: echte Werte; im Testbetrieb ersatzweise Testwerte */
const echte=VG.fachgruppen.filter(f=>f.mittel&&f.grenzen&&f.grenzen.length);
const FGW=echte.length?echte:(LIVE?[]:VG.testwerte);
const testwerte=!echte.length&&!LIVE;
const euro=v=>Math.round(v).toLocaleString('de-DE')+' €';
function baender(f){const g=f.grenzen,b=[];if(!g.length)return b;const st=g.length>1?g[1]-g[0]:g[0]/2;
  b.push({t:'unter '+euro(g[0]),m:g[0]-st/2});
  for(let i=0;i<g.length-1;i++)b.push({t:euro(g[i])+' bis '+euro(g[i+1]),m:(g[i]+g[i+1])/2});
  const s2=g.length>1?g[g.length-1]-g[g.length-2]:st;b.push({t:'über '+euro(g[g.length-1]),m:g[g.length-1]+s2/2});return b;}
function sitzZeile(){const n=$('vgl-sitze').children.length;if(n>=3)return;
  const d=document.createElement('div');d.className='vgl-row';
  d.innerHTML=`<label>Fachgruppe Sitz ${n+1}<select class="vfg">${opt(FGW.map(f=>f.name),'Bitte wählen')}</select></label><label>Honorar je Quartal<select class="vbd" disabled><option value="">zuerst Fachgruppe wählen</option></select></label>`;
  d.querySelector('.vfg').addEventListener('change',ev=>{const f=FGW.find(x=>x.name===ev.target.value),sel=d.querySelector('.vbd');
    if(!f){sel.disabled=true;sel.innerHTML='<option value="">zuerst Fachgruppe wählen</option>';return;}
    sel.disabled=false;sel.innerHTML='<option value="">Bitte wählen</option>'+baender(f).map((x,i)=>`<option value="${i}">${x.t}</option>`).join('');});
  $('vgl-sitze').appendChild(d);$('vgl-plus').hidden=$('vgl-sitze').children.length>=3;}
$('vgl-plus').addEventListener('click',sitzZeile);
function abschluss(){
  document.querySelectorAll('#s-abschluss [data-w]').forEach(x=>{x.hidden=!x.dataset.w.split(' ').includes(weg);});
  const vglAn=FGW.length>0&&weg!=='b';$('vgl-box').hidden=!vglAn;$('vgl-test').hidden=!testwerte;
  if(vglAn&&!$('vgl-sitze').children.length)sitzZeile();
  if(rolle&&!$('f-name').value)$('f-name').placeholder='Vor- und Nachname';
  $('f-err').hidden=true;show('s-abschluss');}
$('abs-back').addEventListener('click',()=>{if(weg==='c')show('s-zusatz');else{show('s-frage');render();}});
function sammeln(){
  const v=id=>$(id).value.trim(),num=id=>v(id)===''?null:Number(v(id));
  const fehler=[];const pf=(c,t)=>{if(c)fehler.push(t);};
  pf(!v('f-traeger'),'Trägerschaft');pf(!v('f-land'),'Bundesland');
  if(weg!=='b'){pf(num('f-standorte')===null,'Zahl der MVZ-Standorte');pf(num('f-sitze')===null,'Zahl der Arztsitze');}
  if(weg!=='a'){pf(num('f-betten')===null,'Zahl der Betten');pf(num('f-abteilungen')===null,'Fachabteilungen');pf(!ergebnis,'Wirtschaftliches Ergebnis');}
  pf(!v('f-name'),'Name');pf(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v('f-mail')),'gültige E-Mail-Adresse');
  pf(!$('c-auswertung').checked,'Einwilligung zur Auswertung');
  const sitze=[];
  if(!$('vgl-box').hidden)$('vgl-sitze').querySelectorAll('.vgl-row').forEach(r=>{const f=FGW.find(x=>x.name===r.querySelector('.vfg').value),bi=r.querySelector('.vbd').value;
    if(f&&bi!==''){const b=baender(f)[+bi];const pot=Math.max(0,(f.mittel-b.m)*4);sitze.push({fachgruppe:f.name,bandbreite:b.t,mitteBandbreite:b.m,vergleichswertMedian:f.mittel,potenzialJahr:Math.round(pot)});}});
  return {fehler,struktur:{traegerschaft:v('f-traeger'),bundesland:v('f-land'),mvzStandorte:weg!=='b'?num('f-standorte'):null,arztsitze:weg!=='b'?num('f-sitze'):null,betten:weg!=='a'?num('f-betten'):null,fachabteilungenAmbulant:weg!=='a'?num('f-abteilungen'):null,ergebnisAmbulant:weg!=='a'?ergebnis:null},
    vergleich:{sitze,ergebnisNachUmlagen:weg!=='b'?(v('f-umlagen')||null):null,abstaffelung:v('f-abstaffelung')||null,testwerte},
    kontakt:{name:v('f-name'),einrichtung:v('f-einrichtung'),email:v('f-mail'),telefon:v('f-tel')||null,funktion:rolle},teamCode:v('f-team')||null};}
function zahlenBlock(o){const z=o.zahlen,box=$('zahlen');
  if(!z||(!z.sitze.length&&!z.ergebnisAmbulant)){box.hidden=true;box.innerHTML='';return;}
  let h='<h2>Ihr Haus in Zahlen'+(z.testwerte?'<span class="testbadge">Testwerte</span>':'')+'</h2>';
  if(z.ergebnisAmbulant){const e=EG.optionen.find(x=>x.wert===z.ergebnisAmbulant);if(e)h+=`<p>${e.satz}</p>`;}
  if(z.sitze.length){const sum=z.sitze.reduce((a,x)=>a+x.potenzialJahr,0);
    h+='<div style="overflow-x:auto"><table><thead><tr><th>Fachgruppe</th><th>Ihr Honorar je Quartal</th><th class="zr">Median der Fachgruppe je Quartal</th><th class="zr">Grober Richtwert Potenzial im Jahr</th></tr></thead><tbody>'+
      z.sitze.map(x=>`<tr><td>${esc(x.fachgruppe)}</td><td>${x.bandbreite}</td><td class="zr">${euro(x.vergleichswertMedian)}</td><td class="zr">${x.potenzialJahr>0?'rund '+euro(Math.round(x.potenzialJahr/1000)*1000):'im oder über dem Median'}</td></tr>`).join('')+
      `<tr class="sum"><td colspan="3">Summe der verglichenen Sitze</td><td class="zr">${sum>0?'rund '+euro(Math.round(sum/1000)*1000):'kein Potenzial erkennbar'}</td></tr></tbody></table></div>`;
    h+=`<p class="knote" style="margin-top:8px">Rechnung je Sitz: (Median der Fachgruppe minus Mitte Ihrer Bandbreite) mal vier Quartale, nur wenn Ihr Wert darunter liegt. ${esc(VG.hinweis)}${VG.stand?' Datenstand: '+esc(VG.stand)+'.':''}</p>`;}
  box.innerHTML=h;box.hidden=false;}
/* Netzdiagramm als PNG (für das PDF der Rückmeldung) */
function netzPng(){return new Promise(res=>{try{const sv=$('netz').cloneNode(true);sv.setAttribute('xmlns','http://www.w3.org/2000/svg');sv.setAttribute('width','720');sv.setAttribute('height','520');sv.setAttribute('font-family','Helvetica Neue, Helvetica, Arial, sans-serif');
  const img=new Image();img.onload=()=>{try{const c=document.createElement('canvas');c.width=1440;c.height=1040;const g=c.getContext('2d');g.fillStyle='#FFFFFF';g.fillRect(0,0,c.width,c.height);g.drawImage(img,0,0,c.width,c.height);res(c.toDataURL('image/png').split(',')[1]);}catch(e){res(null);}};img.onerror=()=>res(null);
  img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(sv));}catch(e){res(null);}});}
let sendet=false;
$('abs-go').addEventListener('click',()=>{
  const x=sammeln();
  if(x.fehler.length){$('f-err').textContent='Bitte ergänzen: '+x.fehler.join(', ')+'.';$('f-err').hidden=false;$('f-err').scrollIntoView({behavior:'smooth',block:'center'});return;}
  const zahlen={sitze:x.vergleich.sitze,ergebnisAmbulant:x.struktur.ergebnisAmbulant,testwerte:x.vergleich.testwerte};
  const o=fin({einrichtung:x.kontakt.einrichtung,zahlen});
  const roles=Object.keys(o.rollen),st=o.rollen[roles[0]],top=gaps(st,st);
  const jetzt=new Date().toISOString();
  const daten={kopf:{quelle:location.hash==='#k-kurz'?'kongress':'webseite',fassung:E.fassung||'',version:kurzModus?'kurz':'lang',zeit:jetzt,modus:LIVE?'live':'test'},
    einstieg:{code:weg,text:WEGE[weg].t},rolle,teamCode:x.teamCode,struktur:x.struktur,vergleich:x.vergleich,
    antworten:D.map((d,i)=>({pos:d.pos,baustein:d.n,ebene:d.e,antworten:ans[i],stufe:st[i],anmerkung:notes[i]||null})),
    zusatzfrage:o.zus,handlungsfelder:top.map(t=>{const v=D[t.i].emp[weg][Math.min(4,t.s)-1]||['','',''];return {pos:D[t.i].pos,baustein:D[t.i].n,stufe:t.s,von:ST[t.s-1],zu:ST[Math.min(4,t.s)],woSieStehen:v[0],naechsterSchritt:v[1],wieWirUnterstuetzen:v[2]};}),
    potenzialJahr:x.vergleich.sitze.reduce((a,s)=>a+s.potenzialJahr,0),
    kontakt:x.kontakt,
    einwilligungen:{auswertung:{ja:true,zeit:jetzt},kontaktaufnahme:{ja:$('c-kontakt').checked,zeit:jetzt},anonymeNutzung:{ja:$('c-radar').checked,zeit:jetzt}}};
  window.__kompassDaten=daten;
  const st_=$('sendstatus');st_.hidden=false;
  if($('f-hp').value){st_.textContent='Vielen Dank. Ihren Bericht erhalten Sie in Kürze per E-Mail.';return;}
  if(!LIVE||!E.sendenAn){st_.textContent='Testbetrieb: Die Daten wurden nicht gesendet.';netzPng().then(png=>{daten.netzdiagrammPng=png;console.log('Ambulant-Kompass, Testdaten',daten);});return;}
  if(sendet)return;sendet=true;st_.textContent='Ihr Bericht wird übermittelt …';
  netzPng().then(png=>{daten.netzdiagrammPng=png;return fetch(E.sendenAn,{method:'POST',headers:{'Content-Type':'text/plain;charset=UTF-8'},body:JSON.stringify(daten)})
})
   .then(r=>{if(!r.ok)throw new Error(r.status);st_.textContent='Vielen Dank. Ihren Bericht erhalten Sie in Kürze per E-Mail an '+x.kontakt.email+'.';})
   .catch(()=>{sendet=false;st_.textContent='Ihr Bericht konnte nicht übermittelt werden. Bitte speichern Sie ihn über „Bericht als PDF“ oder schreiben Sie uns; wir melden uns.';});
});
/* ---------- Kontaktadresse und Gesprächsanfrage ---------- */
document.querySelectorAll('[data-kontakt-mail]').forEach(sp=>{const m=E.kontaktEmail,pre=sp.dataset.kontaktMail==='inline'?' · ':'';
  if(m){sp.innerHTML=pre+'E-Mail: <a href="mailto:'+esc(m)+'" style="color:var(--ink)">'+esc(m)+'</a>';}
  else if(!LIVE){sp.textContent=pre+'E-Mail: [allgemeine WMC-Adresse folgt]';}
  else{sp.hidden=true;if(!pre)sp.parentElement.hidden=true;}});
function vorbelegen(text){const p=[['a-name','f-name'],['a-mail','f-mail'],['a-tel','f-tel'],['a-einr','f-einrichtung']];
  p.forEach(([a,f])=>{if(!$(a).value&&$(f).value)$(a).value=$(f).value;});if(text&&!$('a-text').value)$('a-text').value=text;}
document.addEventListener('click',ev=>{const a=ev.target.closest('a[href="#anfrage"]');if(!a)return;
  vorbelegen(a.dataset.anliegen==='report'?'Bitte informieren Sie mich, wenn der Ambulant-Report 2027 erscheint.':(a.id==='k-anfrage'?'Ich möchte mein Ergebnis aus dem Ambulant-Kompass besprechen.':''));});
let afSendet=false;
$('af').addEventListener('submit',ev=>{ev.preventDefault();
  const v=id=>$(id).value.trim(),f=[];
  if(!v('a-name'))f.push('Name');if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v('a-mail')))f.push('gültige E-Mail-Adresse');if(!$('a-ok').checked)f.push('Einwilligung');
  if(f.length){$('a-err').textContent='Bitte ergänzen: '+f.join(', ')+'.';$('a-err').hidden=false;return;}
  $('a-err').hidden=true;const jetzt=new Date().toISOString(),k=window.__kompassDaten;
  const daten={art:'gespraechsanfrage',kopf:{quelle:'webseite',zeit:jetzt,modus:LIVE?'live':'test'},
    kontakt:{name:v('a-name'),email:v('a-mail'),telefon:v('a-tel')||null,einrichtung:v('a-einr')||null},anliegen:v('a-text')||null,
    kompass:k?{einstieg:k.einstieg.code,handlungsfelder:k.handlungsfelder.map(h=>h.baustein)}:null,
    einwilligung:{ja:true,zeit:jetzt}};
  window.__anfrageDaten=daten;const st=$('a-status');st.hidden=false;
  if($('a-hp').value){st.textContent='Vielen Dank. Wir melden uns bei Ihnen.';return;}
  const ziel=E.anfrageAn||E.sendenAn;
  if(!LIVE||!ziel){st.textContent='Testbetrieb: Die Anfrage wurde nicht gesendet.';console.log('Gesprächsanfrage, Testdaten',daten);return;}
  if(afSendet)return;afSendet=true;st.textContent='Ihre Anfrage wird übermittelt …';
  fetch(ziel,{method:'POST',headers:{'Content-Type':'text/plain;charset=UTF-8'},body:JSON.stringify(daten)})
   .then(r=>{if(!r.ok)throw new Error(r.status);st.textContent='Vielen Dank. Wir melden uns bei Ihnen.';$('af').reset();})
   .catch(()=>{afSendet=false;st.textContent='Ihre Anfrage konnte nicht übermittelt werden. Bitte versuchen Sie es später erneut'+(E.kontaktEmail?' oder schreiben Sie an '+E.kontaktEmail:'')+'.';});
});

})();
