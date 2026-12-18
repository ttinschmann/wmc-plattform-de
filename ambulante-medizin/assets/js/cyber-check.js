/* Cyber-Check: Ablauf, Auswertung, Senden der Kontaktdaten. Inhalte aus assets/daten/cyber-inhalte.js */
(function(){
const C=window.CYBER_INHALTE,E=window.KOMPASS_EINSTELLUNGEN||{};
if(!C||!document.getElementById('v-cyber'))return;
const $=id=>document.getElementById(id);
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const LIVE=E.modus==='live';
const ant={};
$('cy-fragen').innerHTML=C.fragen.map((f,i)=>`<fieldset class="kfs cy-f" data-id="${f.id}"><legend>${i+1}. ${esc(f.text)}</legend><div class="kchips">${f.optionen.map(o=>`<button type="button" class="kchip" data-v="${esc(o.wert)}" aria-pressed="false">${esc(o.text)}</button>`).join('')}</div></fieldset>`).join('');
$('cy-fragen').addEventListener('click',ev=>{const b=ev.target.closest('.kchip');if(!b)return;const fs=b.closest('.cy-f');ant[fs.dataset.id]=b.dataset.v;
  fs.querySelectorAll('.kchip').forEach(x=>x.setAttribute('aria-pressed',x===b));fs.classList.remove('cy-fehlt');
  if(!$('cy-erg').hidden)auswerten();});
const passt=w=>w.every(([id,werte])=>werte.includes(ant[id]));
let erg=null;
function auswerten(){
  const fehlt=C.fragen.filter(f=>!ant[f.id]);
  document.querySelectorAll('.cy-f').forEach(fs=>fs.classList.toggle('cy-fehlt',!ant[fs.dataset.id]));
  $('cy-err').hidden=!fehlt.length;if(fehlt.length)return false;
  const ein=Object.values(C.einordnung).find(x=>x.wenn.includes(ant.nis2));
  const emp=C.empfehlungen.filter(x=>passt(x.wenn));
  $('cy-einordnung').textContent=ein.titel;$('cy-einordnung-text').textContent=ein.text;
  const liste=emp.length?emp:[C.keineEmpfehlung];
  $('cy-empf').innerHTML=liste.map(x=>`<li><b>${esc(x.titel)}</b><span>${esc(x.text)}</span>${x.link?`<a href="${esc(x.link.url)}" target="_blank" rel="noopener">${esc(x.link.text)}</a>`:''}</li>`).join('');
  $('cy-prog-titel').textContent=C.programm.titel;
  $('cy-prog').innerHTML=C.programm.absaetze.map(p=>`<p>${esc(p)}</p>`).join('');
  $('cy-stand').textContent=C.standProgramm;$('cy-hinweis').textContent=C.hinweis;
  if(E.cyberInfoLink){$('cy-info').href=E.cyberInfoLink;$('cy-info').hidden=false;}
  erg={einordnung:ein.titel,empfehlungen:emp.map(x=>x.titel)};
  return true;
}
$('cy-go').addEventListener('click',()=>{if(auswerten()){$('cy-erg').hidden=false;$('cy-erg').scrollIntoView({behavior:'smooth',block:'start'});}});
const gueltig=m=>/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(m);
$('cyf').addEventListener('submit',async ev=>{
  ev.preventDefault();
  const name=$('cy-name').value.trim(),mail=$('cy-mail').value.trim();
  const f=[];if(!name)f.push('Name');if(!gueltig(mail))f.push('eine gültige E-Mail-Adresse');if(!$('cy-ok').checked)f.push('Ihre Einwilligung');
  $('cy-ferr').hidden=!f.length;$('cy-ferr').textContent=f.length?'Bitte ergänzen Sie '+f.join(', ')+'.':'';if(f.length)return;
  const daten={art:'cybercheck',
    kopf:{quelle:'webseite',fassung:C.fassung,zeit:new Date().toISOString(),modus:LIVE?'live':'test'},
    antworten:C.fragen.map(q=>({id:q.id,frage:q.text,antwort:(q.optionen.find(o=>o.wert===ant[q.id])||{}).text||''})),
    einordnung:erg.einordnung,empfehlungen:erg.empfehlungen,
    kontakt:{name,einrichtung:$('cy-einr').value.trim(),email:mail,telefon:$('cy-tel').value.trim()},
    einwilligungen:{speichernUndKontakt:true},hp:$('cy-hp').value};
  window.__cyberDaten=daten;
  const st=$('cy-status');st.hidden=false;
  const ziel=E.cyberSendenAn||E.sendenAn;
  if(!LIVE||!ziel){st.textContent='Testbetrieb: Die Angaben wurden nicht gesendet.';return;}
  st.textContent='Wird gesendet …';
  try{const r=await fetch(ziel,{method:'POST',headers:{'Content-Type':'text/plain'},body:JSON.stringify(daten)});
    if(!r.ok)throw 0;st.textContent='Vielen Dank. Ihre Angaben sind angekommen; wir melden uns bei Ihnen.';$('cyf').querySelector('button[type=submit]').disabled=true;}
  catch(e){const k=E.kontaktEmail;st.textContent='Die Übermittlung hat nicht geklappt. Bitte versuchen Sie es später noch einmal'+(k?' oder schreiben Sie an '+k:'')+'.';}
});
})();
