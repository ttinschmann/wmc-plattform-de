/* Seitenwechsel über #-Anker, Netzdiagramme, 3D-Erzählung „Deckel auf“ (benötigt three.js r128) */
(function(){
const sm=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
const seg=(p,a,b)=>Math.min(1,Math.max(0,(p-a)/(b-a)));
const lerp=(a,b,t)=>a+(b-a)*t;
const HEX={ink:'#3C261D',taupe:'#998579',sand:'#C1B2AA',slate:'#4E5766',acc:'#D55D05',acct:'#A04804',muted:'#5E4A40',line:'#E4DCD7'};
const F='Helvetica Neue, Helvetica, Arial, sans-serif';
const DIMS=['Strategisches Ziel','Markt und Wettbewerb','Leistungsportfolio und Vergütungswege','Kooperation','Patientensteuerung','Prozesse','Personaleinsatz','Abrechnung und Budgetsteuerung','Controlling','Sachkosten','Digitalisierung und KI','Räume und Infrastruktur','Regulatorik und Compliance'];
const GAPS=new Set([2,4,8]);
const VALS=[.6,.5,.3,.6,.25,.7,.6,.5,.3,.6,.7,.8,.8];
const TARGET=[.8,.75,.8,.75,.8,.75,.75,.8,.8,.7,.7,.7,.85];
const LVC=k=>k<4?'#3C261D':(k<12?'#998579':'#4E5766');

/* ---------- Spinnennetze (statisch, Ambulant-Kompass) ---------- */
function spiderSvg(cx,cy,r,op,lab,lines,legend,gapDots){
  if(op<=.003)return '';
  const ang=k=>(-90+k*360/13)*Math.PI/180,pt=(k,f)=>[cx+Math.cos(ang(k))*r*f,cy+Math.sin(ang(k))*r*f];
  const ring=f=>Array.from({length:13},(_,k)=>pt(k,f).map(v=>v.toFixed(1)).join(',')).join(' ');
  let s='<g opacity="'+op.toFixed(3)+'">';
  s+='<polygon points="'+ring(1)+'" fill="#FFFFFF" fill-opacity=".75" stroke="'+HEX.sand+'" stroke-width="1"/>';
  s+='<polygon points="'+ring(.5)+'" fill="none" stroke="'+HEX.line+'" stroke-width="1"/>';
  for(let k=0;k<13;k++){const e=pt(k,1);s+='<line x1="'+cx+'" y1="'+cy+'" x2="'+e[0].toFixed(1)+'" y2="'+e[1].toFixed(1)+'" stroke="'+HEX.line+'"/><circle cx="'+e[0].toFixed(1)+'" cy="'+e[1].toFixed(1)+'" r="'+Math.max(2.5,r/40).toFixed(1)+'" fill="'+LVC(k)+'"/>';}
  (lines||[{v:VALS,c:HEX.ink,fill:.1}]).forEach(L=>{const v=Array.from({length:13},(_,k)=>pt(k,L.v[k]));s+='<polygon points="'+v.map(q=>q.map(x=>x.toFixed(1)).join(',')).join(' ')+'" fill="'+L.c+'" fill-opacity="'+(L.fill||0)+'" stroke="'+L.c+'" stroke-width="2.2" stroke-linejoin="round"'+(L.dash?' stroke-dasharray="6 4"':'')+'/>';});
  if(!lines||gapDots){const v=Array.from({length:13},(_,k)=>pt(k,VALS[k]));for(const k of GAPS){s+='<circle cx="'+v[k][0].toFixed(1)+'" cy="'+v[k][1].toFixed(1)+'" r="'+Math.max(4,r/24).toFixed(1)+'" fill="'+HEX.acc+'"/>';}}
  if(lab>.01){
    s+='<g opacity="'+lab.toFixed(3)+'" font-family="'+F+'">';
    for(let k=0;k<13;k++){const c=Math.cos(ang(k)),si=Math.sin(ang(k));s+='<text x="'+(cx+c*(r+18)).toFixed(1)+'" y="'+(cy+si*(r+18)+4).toFixed(1)+'" font-size="12" fill="'+LVC(k)+'" text-anchor="middle" font-weight="700">'+(k+1)+'</text>';}
    if(legend){const v=Array.from({length:13},(_,k)=>pt(k,VALS[k]));for(const k of GAPS){const c=Math.cos(ang(k)),si=Math.sin(ang(k));s+='<text x="'+(v[k][0]+c*14+(c>=0?8:-8)).toFixed(1)+'" y="'+(v[k][1]+si*14+4).toFixed(1)+'" font-size="13" font-weight="700" fill="'+HEX.acct+'" text-anchor="'+(c>=0?'start':'end')+'">'+DIMS[k]+'</text>';}
      const lg=[['Strategie','#3C261D'],['Betriebsorganisation','#998579'],['Rechtsrahmen','#4E5766']];let lx=cx-190;
      lg.forEach(l=>{s+='<rect x="'+lx+'" y="'+(cy+r+42)+'" width="10" height="10" rx="2" fill="'+l[1]+'"/><text x="'+(lx+16)+'" y="'+(cy+r+51)+'" font-size="12" fill="'+HEX.muted+'">'+l[0]+'</text>';lx+=l[0].length*6.6+40;});}
    s+='</g>';
  }
  return s+'</g>';
}
const PROF=[{v:TARGET,c:'#998579',fill:0,dash:true},{v:VALS,c:'#3C261D',fill:.1}];
document.getElementById('spider2').innerHTML=spiderSvg(240,150,105,1,1,[
 {v:[.8,.7,.6,.7,.5,.6,.7,.8,.7,.5,.5,.7,.8],c:'#3C261D',fill:.08},
 {v:[.5,.4,.3,.6,.3,.5,.4,.6,.4,.3,.6,.5,.7],c:'#998579',fill:0,dash:true},
 {v:[.6,.5,.4,.5,.4,.3,.3,.5,.6,.4,.7,.4,.6],c:'#4E5766',fill:0}]);

/* ---------- Seitenwechsel ---------- */
const views={kompass:'v-kompass',arbeitsweise:'v-arbeitsweise',leistungen:'v-leistungen','k-bogen':'v-bogen','k-kurz':'v-bogen',cyber:'v-cyber'};
const leistAnchors=['anlaesse'];
const kompassAnchors=['k-team','k-start'];
let current='main';
function route(){
  const h=decodeURIComponent(location.hash.slice(1));
  let v='main';
  if(views[h]) v=h; else if(kompassAnchors.includes(h)) v='kompass'; else if(leistAnchors.includes(h)) v='leistungen';
  const changed=v!==current;current=v;
  document.getElementById('v-main').hidden=v!=='main';
  document.getElementById('v-kompass').hidden=v!=='kompass';
  document.getElementById('v-arbeitsweise').hidden=v!=='arbeitsweise';
  document.getElementById('v-leistungen').hidden=v!=='leistungen';
  document.getElementById('v-bogen').hidden=v!=='k-bogen';
  document.getElementById('v-cyber').hidden=v!=='cyber';
  document.querySelectorAll('nav.main a[data-v]').forEach(a=>a.setAttribute('aria-current',(a.dataset.v===v||(v==='k-bogen'&&a.dataset.v==='kompass'))?'page':'false'));
  const el=h&&!views[h]?document.getElementById(h):null;
  if(el){requestAnimationFrame(()=>el.scrollIntoView({behavior:'auto',block:'start'}));}
  else if(changed||views[h]){window.scrollTo(0,0);}
  if(v==='main'){resize();draw(progress());}
}

/* ---------- 3D-Erzählung ---------- */
const W=33,D=15,H=15,TH=2.4;
const LV=[
 {name:'Rechtsrahmen',q:'Sind Sie rechtlich auf der sicheren Seite?',col:'#4E5766',tint:'#E8EAEE',yc:0,ye:0,yg:0,start:12,n:1,cols:1,rows:1,a:.6444,b:.6889},
 {name:'Betriebsorganisation',q:'Wie verbessern Sie Ihr Ergebnis im Betrieb?',col:'#998579',tint:'#F3EEE9',yc:6,ye:12.5,yg:2,start:4,n:8,cols:4,rows:2,a:.4333,b:.6444},
 {name:'Strategie',q:'Sind Sie strategisch richtig aufgestellt?',col:'#3C261D',tint:'#EEE7E3',yc:12,ye:25,yg:9,start:0,n:4,cols:2,rows:2,a:.3222,b:.4333}
];
const CAPS=[[0,.12,'Stationär und ambulant stehen oft nebeneinander. Selten miteinander.'],[.20,.252,'Entscheidend ist, was darunter liegt.'],[.262,.322,'Drei Ebenen. Drei Fragen.'],[.70,.795,'Wo liegen Ihre Handlungsfelder?'],[.805,.895,'Ihr Profil in 13 Bausteinen.'],[.905,1.01,'Ihr Bericht, direkt im Anschluss.']];
const CAM=[[0,52,33,68,4,7,0],[.0667,51,33,67,4,7,0],[.1333,48,31,64,0,7,0],[.1556,48,32,64,0,7.5,0],[.2444,54,44,72,0,12.5,0],[.3222,56,50,74,0,14,0],
 [.345,41,57,44,5,27.4,0],[.42,39,57,42,5,27.4,0],[.455,41,45,44,5,14.9,0],[.625,39,45,42,5,14.9,0],[.66,41,32,44,5,2.4,0],[.689,39,32,42,5,2.4,0],
 [.73,58,52,74,0,18,0],[.8,56,52,72,0,18,0],[1,54,52,70,0,18,0]];
function camRaw(p){for(let i=0;i<CAM.length-1;i++){const a=CAM[i],b=CAM[i+1];if(p<=b[0]){const t=sm(seg(p,a[0],b[0]));return a.slice(1).map((v,j)=>lerp(v,b[j+1],t));}}return CAM[CAM.length-1].slice(1);}

const cw=document.getElementById('cw'),canvas=document.getElementById('gl'),labels=document.getElementById('labels'),ovg=document.getElementById('ovg');
const cap=document.getElementById('caption'),panel=document.getElementById('panel'),plv=document.getElementById('plv'),pq=document.getElementById('pq'),pl=document.getElementById('pl'),cta=document.getElementById('cta');
let ok=!!window.THREE,renderer,scene,camera,root,kh,mvz,roofKH,roofM,roofAll,khRight,mvzLeft;
const col=h=>new THREE.Color(h).convertSRGBToLinear();
function std(h,r,m){return new THREE.MeshStandardMaterial({color:col(h),roughness:r===undefined?.8:r,metalness:m||0});}
function rbox(w,h,d,r){
  r=Math.max(.02,Math.min(r,w/2-.01,d/2-.01,h/2-.01));const b=r*.6,Wd=w/2-b,Dd=d/2-b,rr=Math.max(.01,r-b);
  const s=new THREE.Shape();s.moveTo(-Wd+rr,-Dd);s.lineTo(Wd-rr,-Dd);s.quadraticCurveTo(Wd,-Dd,Wd,-Dd+rr);s.lineTo(Wd,Dd-rr);s.quadraticCurveTo(Wd,Dd,Wd-rr,Dd);s.lineTo(-Wd+rr,Dd);s.quadraticCurveTo(-Wd,Dd,-Wd,Dd-rr);s.lineTo(-Wd,-Dd+rr);s.quadraticCurveTo(-Wd,-Dd,-Wd+rr,-Dd);
  const g=new THREE.ExtrudeGeometry(s,{depth:Math.max(.01,h-2*b),bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:3,curveSegments:4});
  g.rotateX(-Math.PI/2);g.translate(0,b,0);return g;
}
function mesh(g,m,x,y,z){const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;return o;}
function bx(w,h,d,m,x,y,z){return mesh(new THREE.BoxGeometry(w,h,d),m,x,y+h/2,z);}
function fade(obj,o){obj.visible=o>0.004;obj.traverse(c=>{if(c.material){c.material.transparent=o<.999;c.material.opacity=o;c.material.depthWrite=o>.6;c.castShadow=o>.5;}});}
function building(w,type){
  const g=new THREE.Group(),t=.5;
  const fac=std(type==='kh'?'#F6F2EE':'#ECE4DD',.85);
  const glass=new THREE.MeshStandardMaterial({color:col('#3E4B5A'),roughness:.16,metalness:.4}),glassR=glass.clone(),fin=std('#998579',.6);
  g.add(mesh(rbox(w,H,t,.18),fac,w/2,0,D-t/2),mesh(rbox(w,H,t,.18),fac,w/2,0,t/2));
  const rightGroup=new THREE.Group(),leftGroup=new THREE.Group();g.add(rightGroup,leftGroup);
  leftGroup.add(mesh(rbox(t,H,D,.18),fac.clone(),t/2,0,D/2));
  rightGroup.add(mesh(rbox(t,H,D,.18),fac.clone(),w-t/2,0,D/2));
  const floors=[2.4,7.4,12.4];
  if(type==='kh'){
    for(const y of floors){
      for(let x=1.8;x<w-1;x+=3.1){g.add(bx(1.9,2.1,.14,glass,x,y,D+.02));g.add(bx(1.9,2.1,.14,glass,x,y,-.02));}
      for(let z=1.8;z<D-1;z+=3.1){g.add(bx(.14,2.1,1.9,glass,-.02,y,z));rightGroup.add(bx(.14,2.1,1.9,glassR,w+.02,y,z));}
    }
    g.add(bx(4.2,3,.2,glass,5,0,D+.05));
    g.add(mesh(rbox(6,.35,2.2,.15),std('#E6DED8',.7),5,3.1,D+1.1));
  } else {
    for(const y of floors){g.add(bx(w-1.6,2.3,.14,glass,w/2,y,D+.02));g.add(bx(.14,2.3,D-1.6,glass,w+.02,y,D/2));}
    for(let x=1;x<w;x+=1.6){g.add(bx(.14,H-1.2,.4,fin,x,.6,D+.25));}
    g.add(bx(3,3,.2,glass,w/2,0,D+.1));
  }
  g.userData={rightGroup,leftGroup};
  return g;
}
function init(){
  renderer=new THREE.WebGLRenderer({canvas,antialias:true});
  renderer.setPixelRatio(Math.min(2,window.devicePixelRatio||1));
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  renderer.outputEncoding=THREE.sRGBEncoding;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08;
  scene=new THREE.Scene();scene.background=col('#FBF8F6');scene.fog=new THREE.Fog(col('#FBF8F6'),90,175);
  camera=new THREE.PerspectiveCamera(30,1,1,500);
  scene.add(new THREE.HemisphereLight(col('#FFFFFF'),col('#D8CCC4'),.62));
  const sun=new THREE.DirectionalLight(col('#FFF4EA'),1.55);sun.position.set(30,55,26);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
  Object.assign(sun.shadow.camera,{left:-48,right:48,top:48,bottom:-48,near:1,far:160});sun.shadow.bias=-.0006;scene.add(sun);
  const fill=new THREE.DirectionalLight(col('#E9EEF5'),.32);fill.position.set(-30,18,-12);scene.add(fill);
  const ground=new THREE.Mesh(new THREE.CircleGeometry(400,72),std('#F1EBE6',1));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);
  const plaza=mesh(rbox(48,.12,28,.8),std('#E9E1DB',.95),4,0,0);plaza.castShadow=false;scene.add(plaza);
  for(const t of [[-26,7,2.2],[-23,-11,1.8],[-29,-3,1.5],[28,15,1.9],[33,-9,2.3],[-7,17,1.6],[14,-17,1.7],[38,4,1.4]]){const g=new THREE.Group();g.add(mesh(new THREE.CylinderGeometry(.18,.24,t[2]*1.1,10),std('#8C7B70',.9),0,t[2]*.55,0));g.add(mesh(new THREE.SphereGeometry(t[2],24,16),std('#D3C8BF',.95),0,t[2]*1.1+t[2]*.85,0));g.position.set(t[0],0,t[1]);scene.add(g);}
  root=new THREE.Group();root.position.set(-W/2,0,-D/2);scene.add(root);
  kh=building(23,'kh');root.add(kh);khRight=kh.userData.rightGroup;
  mvz=building(10,'mvz');mvz.position.x=23;root.add(mvz);mvzLeft=mvz.userData.leftGroup;
  const rm=std('#EEE8E3',.7);
  roofKH=mesh(rbox(23.6,.8,D+.6,.3),rm.clone(),11.5,H,D/2);root.add(roofKH);
  roofM=mesh(rbox(10.6,.8,D+.6,.3),rm.clone(),5,H,D/2);mvz.add(roofM);
  roofAll=mesh(rbox(W+.6,.8,D+.6,.3),rm.clone(),W/2,H,D/2);root.add(roofAll);
  for(const L of LV){
    const g=new THREE.Group();
    g.add(mesh(rbox(W-1.2,TH-.25,D-1.2,.4),std(L.col,.55),W/2,0,D/2));
    g.add(mesh(rbox(W-2,.22,D-2,.3),std(L.tint,.7),W/2,TH-.3,D/2));
    const tiles=[],cw2=(W-2)/L.cols,cd=(D-2)/L.rows;
    for(let i=0;i<L.n;i++){const c=i%L.cols,r=Math.floor(i/L.cols);const t=mesh(rbox(cw2-.9,.28,cd-.9,.18),std('#FFFFFF',.55),1+cw2*(c+.5),TH-.1,1+cd*(r+.5));g.add(t);tiles.push(t);}
    g.userData={tiles};root.add(g);L.g=g;
  }
}
try{if(ok)init();}catch(e){ok=false;}
if(!ok){const d=document.createElement('div');d.className='nogl';d.textContent='Ihr Browser zeigt keine 3D-Darstellung. Texte und Bericht bleiben sichtbar.';cw.appendChild(d);}

let vw=1,vh=1;
function resize(){const r=cw.getBoundingClientRect();vw=Math.max(1,Math.round(r.width));vh=Math.max(1,Math.round(r.height));if(ok){renderer.setSize(vw,vh,false);camera.aspect=vw/vh;camera.updateProjectionMatrix();}}
const narrow=()=>window.innerWidth<820;
function proj(x,y,z){const v=new THREE.Vector3(x,y,z).project(camera);return [(v.x+1)/2*vw,(1-v.y)/2*vh];}
function activeAt(p){for(const L of LV){if(p>=L.a&&p<L.b)return [L,Math.min(L.n-1,Math.floor(seg(p,L.a+.004,L.b-.004)*L.n))];}return [null,-1];}

let lastPanel='';
function draw(p){
  if(current!=='main')return;
  p=Math.min(1,Math.max(0,p));
  const merge=sm(seg(p,.0667,.1333)),fu=sm(seg(p,.1333,.1556)),lift=sm(seg(p,.1556,.2444)),explode=sm(seg(p,.2556,.3222)),gaps=sm(seg(p,.6967,.735)),toSp=sm(seg(p,.8,.84)),rep=sm(seg(p,.9,.94));
  const dimF=sm(seg(p,.3222,.338))*(1-sm(seg(p,.675,.70)));
  const [act,actIdx]=activeAt(p);
  if(ok){
    const dd=8*(1-merge);
    mvz.position.x=23+dd;
    const sink=-sm(seg(p,.2556,.29))*16.5,wf=1-sm(seg(p,.272,.295));
    kh.position.y=sink;mvz.position.y=sink;fade(kh,wf);fade(mvz,wf);
    const seam=wf*(1-sm(seg(p,.12,.1333)));fade(khRight,seam);fade(mvzLeft,seam);
    const own=p<.1333?1:1-fu;fade(roofKH,wf*own);fade(roofM,wf*own);
    roofAll.position.y=H+lift*13+explode*10;fade(roofAll,p>=.1333?1-explode:0);
    for(const L of LV){
      L.g.position.y=lerp(L.yc,L.ye,explode)+L.yg*gaps;
      fade(L.g,(p>=.133?1:0)*(1-dimF*.75*(act===L?0:1)));
      L.g.userData.tiles.forEach((t,i)=>{const gi=L.start+i;let c=new THREE.Color(1,1,1),up=0;
        if(act===L&&i===actIdx){c=col(L.col);up=.35;}else if(act===L&&i<actIdx){c=col(L.tint).lerp(col(L.col),.25);}
        if(GAPS.has(gi)&&gaps>0){c.lerp(col('#A83A00'),gaps);up=Math.max(up,gaps*.35);}
        t.material.color.copy(c);t.position.y=TH-.1+up;});
    }
    const c=camRaw(p);
    const tgt=new THREE.Vector3(narrow()?0:c[3],c[4],c[5]);const off=new THREE.Vector3(c[0]-c[3],c[1]-c[4],c[2]-c[5]);
    off.applyAxisAngle(new THREE.Vector3(0,1,0),-.08+p*.18);
    const asp=vw/vh,kf=asp<1.5?Math.pow(1.5/asp,.85):1;off.multiplyScalar(kf);scene.fog.near=90*kf;scene.fog.far=175*kf; /* Nebel wandert mit dem Kameraabstand: sonst verschwindet das Modell im Hochformat */
    camera.position.copy(tgt).add(off);camera.lookAt(tgt);camera.updateMatrixWorld();
    renderer.render(scene,camera);
    canvas.style.opacity=(1-toSp).toFixed(3);
    let h='';
    const il=wf*(1-sm(seg(p,.11,.14)));
    if(il>.01){const a=proj(-W/2+11.5,0,D/2+1),b=proj(-W/2+28+dd,0,D/2+1);h+='<div class="lb" style="left:'+a[0].toFixed(0)+'px;top:'+(a[1]+44).toFixed(0)+'px;opacity:'+il.toFixed(3)+'">Krankenhaus</div><div class="lb" style="left:'+b[0].toFixed(0)+'px;top:'+(b[1]+44).toFixed(0)+'px;opacity:'+il.toFixed(3)+'">MVZ und Ambulanzen</div>';}
    const ql=sm(seg(p,.275,.30))*(1-sm(seg(p,.318,.33)));
    if(ql>.01&&!narrow()){for(const L of LV){const a=proj(W/2+2,L.g.position.y+TH/2,-D/2);h+='<div class="ll" style="left:'+(a[0]+12).toFixed(0)+'px;top:'+a[1].toFixed(0)+'px;opacity:'+ql.toFixed(3)+';border-left-color:'+L.col+'"><b>'+L.name+'</b><span>'+L.q+'</span></div>';}}
    labels.innerHTML=h;labels.style.opacity=(1-toSp).toFixed(3);
  }
  let o='';
  if(toSp>.003){
    if(rep>.003){
      o+='<g opacity="'+rep.toFixed(3)+'" font-family="'+F+'"><rect x="380" y="60" width="340" height="460" rx="4" fill="#FFFFFF" filter="url(#sh)"/><rect x="380" y="60" width="340" height="5" fill="'+HEX.ink+'"/>';
      o+='<text x="404" y="98" font-size="19" font-weight="700" fill="'+HEX.ink+'">Ihr Profil</text><text x="404" y="118" font-size="12" fill="'+HEX.muted+'">Ambulant-Kompass · 13 Bausteine</text>';
      o+='<text x="404" y="360" font-size="13" font-weight="700" fill="'+HEX.ink+'">Ihre drei wichtigsten Handlungsfelder</text>';
      [2,4,8].forEach((k,i)=>{o+='<rect x="404" y="'+(373+i*24)+'" width="11" height="11" rx="2" fill="'+HEX.acc+'"/><text x="424" y="'+(383+i*24)+'" font-size="12.5" fill="'+HEX.ink+'">'+DIMS[k]+'</text>';});
      o+='<text x="404" y="452" font-size="12" fill="'+HEX.muted+'">Erste Maßnahmenempfehlungen</text><rect x="404" y="460" width="200" height="5" rx="3" fill="'+HEX.line+'"/>';
      o+='<rect x="404" y="478" width="230" height="26" rx="2" fill="'+HEX.ink+'"/><text x="519" y="495" font-size="11.5" font-weight="700" fill="#FFFFFF" text-anchor="middle">Gespräch anfragen</text></g>';
    }
    o+=spiderSvg(lerp(480,550,rep),lerp(285,245,rep),lerp(lerp(70,165,toSp),88,rep),toSp,(1-rep)*sm(seg(p,.82,.85)),PROF,true,true);
  }
  ovg.innerHTML=o;
  let ct='';for(const k of CAPS){if(p>=k[0]&&p<k[1])ct=k[2];}
  if(cap.textContent!==ct)cap.textContent=ct;cap.classList.toggle('hidden',!ct);
  panel.classList.toggle('hidden',!act);
  if(act){const key=act.name+actIdx;if(key!==lastPanel){lastPanel=key;panel.style.borderTopColor=act.col;plv.style.color=act.col;plv.textContent=act.name;pq.textContent=act.q;let s='';for(let i=0;i<act.n;i++){const on=i===actIdx;s+='<li class="'+(on?'on':'')+'"><span'+(on?' style="color:'+act.col+'"':'')+'>'+(act.start+i+1)+'</span>'+DIMS[act.start+i]+'</li>';}pl.innerHTML=s;}}
  cta.classList.toggle('hidden',p<.80);cw.classList.toggle('hascta',p>=.80);
  updChips(p);
}

const CH=[['Zwei Häuser',.02],['Ein Dach',.15],['Dach auf',.23],['Drei Ebenen',.30],['Strategie',.37],['Betriebsorganisation',.53],['Rechtsrahmen',.665],['Handlungsfelder',.76],['Profil',.86],['Bericht',.97]];
const chips=document.getElementById('chips');
CH.forEach(c=>{const b=document.createElement('button');b.type='button';b.className='chip';b.textContent=c[0];b.addEventListener('click',()=>{stopPlay();goTo(c[1],true);});chips.appendChild(b);});
function updChips(p){const bs=chips.children;let a=0;for(let i=0;i<CH.length;i++){const lo=i===0?0:(CH[i-1][1]+CH[i][1])/2;if(p>=lo)a=i;}for(let i=0;i<bs.length;i++)bs[i].setAttribute('aria-current',i===a?'true':'false');}

const story=document.getElementById('story'),stage=document.getElementById('stage');
const range=()=>story.offsetHeight-stage.offsetHeight;
function progress(){const r=story.getBoundingClientRect(),rg=range();return rg>0?Math.min(1,Math.max(0,-r.top/rg)):0;}
const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function goTo(p,smooth){const top=story.getBoundingClientRect().top+window.scrollY;window.scrollTo({top:top+p*range(),behavior:(smooth&&!reduce)?'smooth':'instant'});}
let ticking=false;
window.addEventListener('scroll',()=>{if(current!=='main')return;const r=story.getBoundingClientRect();if(r.bottom<0||r.top>window.innerHeight)return;if(!ticking){ticking=true;requestAnimationFrame(()=>{ticking=false;draw(progress());});}},{passive:true});
window.addEventListener('resize',()=>{resize();draw(progress());});
const playBtn=document.getElementById('play');let playing=false,t0=0,p0=0,raf=0;
function stopPlay(){if(!playing)return;playing=false;cancelAnimationFrame(raf);playBtn.textContent='Film abspielen (45 s)';}
function step(ts){if(!playing)return;const p=Math.min(1,p0+(ts-t0)/45000);goTo(p,false);draw(p);if(p>=1){stopPlay();return;}raf=requestAnimationFrame(step);}
playBtn.addEventListener('click',()=>{if(playing){stopPlay();return;}playing=true;playBtn.textContent='Anhalten';p0=progress();if(p0>=.99)p0=0;t0=performance.now();raf=requestAnimationFrame(step);});
['wheel','touchstart','keydown'].forEach(ev=>window.addEventListener(ev,e=>{if(ev==='keydown'&&e.target===playBtn)return;stopPlay();},{passive:true}));
window.addEventListener('hashchange',route);
window.__goStory=p=>{goTo(p,false);draw(p);};
route();
})();
