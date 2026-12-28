// Moteur commun : rendu, caméra, étiquettes, quiz, main de l'élève
const $=i=>document.getElementById(i),T=THREE,V3=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const store={get(k,d){try{return JSON.parse(localStorage.getItem('hdl-'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('hdl-'+k,JSON.stringify(v))}catch{}}};
const MODES={};// chaque atelier s'enregistre ici
let mode,cur,R,S,cam,dirty=true,labels=[],sel=null,quiz=null,equip=store.get('equip',{blouse:0,gants:0,lunettes:0});
const orb={yaw:0,pit:.2,dist:8,t:V3(),min:2,max:20};
const ray=()=>{};const caster=new THREE.Raycaster();
// --- matières et formes
const mat=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.5,envMapIntensity:.55,...o});
const verre=()=>new T.MeshPhysicalMaterial({color:0xf2faff,roughness:.04,transparent:true,opacity:.26,envMapIntensity:1.6,side:2,depthWrite:false});
const peau=(c,o=.3)=>mat(c,{transparent:true,opacity:o,depthWrite:false,side:2});
const mesh=(g,m,p=[0,0,0],par)=>{const o=new T.Mesh(g,typeof m==='number'?mat(m):m);o.position.set(...p);o.castShadow=!o.material.transparent;o.receiveShadow=true;if(o.material.transparent)o.renderOrder=3;par?.add(o);return o};
const cyl=(a,b,h,n=32,open=false)=>new T.CylinderGeometry(a,b,h,n,1,open),boxG=(a,b,c)=>new T.BoxGeometry(a,b,c),sph=(r,n=28)=>new T.SphereGeometry(r,n,Math.round(n*.7));
const ell=(par,m,p,s,r=[0,0,0])=>{const o=mesh(sph(1),m,p,par);o.scale.set(...s);o.rotation.set(...r);return o};
const curve=(pts,closed=false)=>new T.CatmullRomCurve3(pts.map(p=>V3(...p)),closed,'centripetal');
// tube de rayon variable : vaisseaux, estomac, cochlée, pattes...
const vtube=(pts,rad,seg=48,n=16)=>{const c=curve(pts),f=c.computeFrenetFrames(seg,false),pos=[],idx=[],rr=Array.isArray(rad)?rad:[rad,rad];
for(let i=0;i<=seg;i++){const u=i/seg,p=c.getPointAt(u),k=u*(rr.length-1),a=Math.min(rr.length-2,Math.floor(k)),s=k-a,r=rr[a]+(rr[a+1]-rr[a])*s*s*(3-2*s);
for(let j=0;j<n;j++){const t=j/n*Math.PI*2,x=Math.cos(t)*r,y=Math.sin(t)*r;pos.push(p.x+f.normals[i].x*x+f.binormals[i].x*y,p.y+f.normals[i].y*x+f.binormals[i].y*y,p.z+f.normals[i].z*x+f.binormals[i].z*y);
if(i<seg){const q=i*n+j,w=i*n+(j+1)%n;idx.push(q,w,q+n,w,w+n,q+n)}}}
const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return g};
// contour 2D gonflé en volume (t0..t1 : -1 arrière, 0 plan, 1 avant)
const contour=(pts,n=72)=>curve(pts.map(p=>[p[0],p[1],0]),true).getSpacedPoints(n).slice(0,n);
const inflate=(pts,d,t0=-1,t1=1,n=72)=>{const c=contour(pts,n),m=c.reduce((a,p)=>a.add(p),V3()).multiplyScalar(1/n),K=16,pos=[],idx=[];
for(let i=0;i<=K;i++){const a=(t0+(t1-t0)*i/K)*Math.PI/2,s=Math.cos(a),z=Math.sin(a)*d;for(let j=0;j<n;j++){const p=c[j];pos.push(m.x+(p.x-m.x)*s,m.y+(p.y-m.y)*s,z);if(i<K){const q=i*n+j,w=i*n+(j+1)%n;idx.push(q,w,q+n,w,w+n,q+n)}}}
const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return g};
const shape=(pts,holes=[])=>{const s=new T.Shape(contour(pts).map(p=>new T.Vector2(p.x,p.y)));holes.forEach(h=>s.holes.push(new T.Path(contour(h).map(p=>new T.Vector2(p.x,p.y)))));return s};
// --- main
let main3=null;const makeHand=()=>{const g=new T.Group(),m=mat(0x8a5a3c,{roughness:.6});g.m=m;ell(g,m,[0,0,0],[.2,.09,.24]);mesh(new T.CapsuleGeometry(.105,.5,6,16),m,[0,-.02,.42],g).rotation.x=Math.PI/2;
const cuff=mesh(cyl(.135,.15,.4),mat(0xffffff),[0,-.02,.72],g);cuff.rotation.x=Math.PI/2;g.cuff=cuff;g.f=[];
[-.145,-.05,.05,.14].forEach((x,i)=>{const a=new T.Group();a.position.set(x,.01,-.18);const l=[.15,.19,.17,.12][i];mesh(new T.CapsuleGeometry(.044,l,4,12),m,[0,0,-l/2],a).rotation.x=Math.PI/2;const b=new T.Group();b.position.z=-l-.02;mesh(new T.CapsuleGeometry(.038,l*.75,4,12),m,[0,0,-l*.4],b).rotation.x=Math.PI/2;a.add(b);a.b=b;g.add(a);g.f.push(a)});
const th=new T.Group();th.position.set(-.17,-.02,.06);th.rotation.y=.75;mesh(new T.CapsuleGeometry(.05,.2,4,12),m,[0,0,-.13],th).rotation.x=Math.PI/2;g.add(th);g.traverse(o=>{o.raycast=()=>{}});g.visible=false;return g};
const handAt=(p,k=1,grip=false)=>{if(!main3)return;main3.visible=!!p;if(!p){dirty=true;return}const side=V3(Math.cos(orb.yaw),0,-Math.sin(orb.yaw)),bk=V3(Math.sin(orb.yaw),0,Math.cos(orb.yaw));
main3.position.copy(p).addScaledVector(bk,.42*k).addScaledVector(side,.08*k);main3.position.y+=.16*k;main3.scale.setScalar(k);main3.rotation.set(0,orb.yaw+.2,0);main3.rotateX(-.35);
main3.m.color.set(equip.gants?0x22b394:0x8a5a3c);main3.cuff.material.color.set(equip.blouse?0xffffff:0x22b394);main3.f.forEach(a=>{a.rotation.x=grip?-.75:-.2;a.b.rotation.x=grip?-.9:-.25});dirty=true};
// --- étiquettes : {n:nom, p:[cible], o:[étiquette], i:texte}
const setLabels=l=>{labels=l;sel=null;$('tags').innerHTML=l.map((x,i)=>`<button data-l="${i}"></button>`).join('');quiz=null;dirty=true};
const narrow=()=>$('view').clientWidth<600;
const place=()=>{const w=$('view').clientWidth,h=$('view').clientHeight,nw=narrow();let s='';[...$('tags').children].forEach((b,i)=>{const l=labels[i],on=!l.when||l.when();b.style.display=on?'':'none';if(!on)return;
const a=V3(...l.p),o=V3(...l.o);if(cur.root.parent){a.applyMatrix4(cur.root.matrixWorld);o.applyMatrix4(cur.root.matrixWorld)}a.project(cam);o.project(cam);if(l.full&&(a.z>1||Math.abs(a.x)>1)){b.style.display='none';return}const X=v=>(v.x+1)/2*w,Y=v=>(1-v.y)/2*h;
const hid=quiz||l.hide?.();b.textContent=hid?'?':nw&&!l.full?i+1:l.n;b.setAttribute('aria-label',hid?'Partie à trouver':l.n);b.className=sel===i?'on':'';const bw=b.offsetWidth,x=Math.max(4,Math.min(w-bw-4,X(o)-bw/2)),y=Math.max(4,Math.min(h-36,Y(o)-16));b.style.transform=`translate(${x}px,${y}px)`;
s+=`<line x1="${x+bw/2}" y1="${y+16}" x2="${X(a)}" y2="${Y(a)}" stroke="#10211D" stroke-width="1.500"/><circle cx="${X(a)}" cy="${Y(a)}" r="3.500" fill="#10211D"/>`});$('lines').innerHTML=s};
const nb=s=>s.replace(/ ([:;?!»])/g,'\u00a0$1').replace(/« /g,'«\u00a0');
const info=(b,t,warn)=>{const e=$('info');if(e){e.className='info'+(warn?' warn':'');e.innerHTML=nb(`<b>${b}</b>${t}`)}};
const pick=i=>{const l=labels[i];if(!l||cur.lock?.())return;if(quiz){if(quiz.lock)return;const good=i===quiz.q[quiz.k];if(good){quiz.ok+=quiz.miss?0:1;sel=i;quiz.lock=true;info('Exact : '+l.n,l.i);setTimeout(()=>{if(!quiz)return;quiz.lock=false;quiz.k++;quiz.miss=false;sel=null;ask()},2200)}else{quiz.miss=true;info('Pas ici','Vous avez montré : '+l.n+'. Cherchez : <strong>'+labels[quiz.q[quiz.k]].n+'</strong>.')}dirty=true;return}
sel=i;info(l.n,l.i);l.act?.();dirty=true};
const ask=()=>{if(quiz.k>=quiz.q.length){const r=quiz;quiz=null;info(`${r.ok} sur ${r.q.length} du premier coup`,r.ok===r.q.length?'Sans faute.':'Relisez les parties manquées, puis recommencez.');const b=$('quiz');if(b)b.textContent="M'interroger";dirty=true;return}info('Où se trouve : '+labels[quiz.q[quiz.k]].n+' ?',`Question ${quiz.k+1} sur ${quiz.q.length}. Touchez le bon point d'interrogation.`)};
const partsHTML=()=>`<ul class="parts">${labels.map((l,i)=>`<li><button data-l="${i}">${narrow()?i+1+'. ':''}${l.n}</button></li>`).join('')}</ul>`;
const quizHTML='<button data-a="quiz" id="quiz">M\'interroger</button>';
const ACT={quiz(){if(quiz){quiz=null;$('quiz').textContent="M'interroger";info('Quiz arrêté','Touchez une partie pour lire son rôle.')}else{const q=labels.map((l,i)=>i).filter(i=>!labels[i].when||labels[i].when()).sort(()=>Math.random()-.5).slice(0,6);sel=null;quiz={q,k:0,ok:0,miss:false};$('quiz').textContent='Arrêter le quiz';ask()}dirty=true},
tout(){equip={blouse:1,gants:1,lunettes:1};drawEquip();go(mode)}};
// --- équipement
const EQ={blouse:'Blouse',gants:'Gants',lunettes:'Lunettes'};
const drawEquip=()=>{$('equip').innerHTML=Object.keys(EQ).map(k=>`<button data-e="${k}" aria-pressed="${!!equip[k]}" title="${equip[k]?'Enlever':'Mettre'} : ${EQ[k].toLowerCase()}">${ico(k)}<span>${EQ[k]}</span></button>`).join('');store.set('equip',equip);if(main3?.visible)handAt(null);dirty=true;apresEquip()};
const pret=(...k)=>{const m=k.filter(x=>!equip[x]);if(!m.length)return true;info("Protégez-vous d'abord",`Il manque : ${m.map(x=>EQ[x].toLowerCase()).join(', ')}.<div class="row" style="margin-top:10px"><button data-a="tout" style="background:#fff;color:#10211D">Tout enfiler</button></div>`,true);$('info').scrollIntoView({block:'nearest'});return false};
// --- navigation
const view=(yaw,pit,dist,t,min=dist*.45,max=dist*1.7)=>{Object.assign(orb,{yaw,pit,dist,min,max});orb.t.set(...t);dirty=true};
const go=k=>{if(!MODES[k])k='visite';if(cur){S.remove(cur.root);cur.leave?.()}mode=k;cur=MODES[k];if(!cur.root){cur.root=new T.Group();cur.build(cur.root)}S.add(cur.root);S.updateMatrixWorld(true);handAt(null);
document.body.style.setProperty('--t',cur.c);document.body.style.setProperty('--ti',cur.k);$('panel').innerHTML='';setLabels(cur.labels?cur.labels():[]);$('panel').innerHTML=nb(cur.panel());$('panel').scrollTop=0;cur.enter?.();
document.querySelectorAll('nav button').forEach(b=>{const on=b.dataset.m===k;b.setAttribute('aria-current',on);if(on)b.scrollIntoView({block:'nearest',inline:'nearest'})});if(location.hash!=='#'+k)history.replaceState(null,'','#'+k);dirty=true;apresGo(k)};
const refresh=()=>{queueMicrotask(majOutils);const s=$('panel').scrollTop;$('panel').innerHTML=nb(cur.panel());$('panel').scrollTop=s;dirty=true};
const castXY=e=>{const r=$('view').getBoundingClientRect();caster.setFromCamera(new T.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),cam);return caster};
const visHit=(objs)=>caster.intersectObjects(objs,true).filter(h=>{let o=h.object;while(o){if(!o.visible)return false;o=o.parent}return true});
const onPlane=y=>{const p=V3();return caster.ray.intersectPlane(new T.Plane(V3(0,1,0),-y),p)};
function boot(){const box=$('view');
try{R=new T.WebGLRenderer({antialias:true,alpha:true})}catch(e){$('wait').textContent="La 3D n'est pas disponible sur cet appareil. Essayez Chrome ou Edge à jour.";return}
R.setPixelRatio(Math.min(devicePixelRatio,1.75));R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;S=new T.Scene();cam=new T.PerspectiveCamera(34,1,.05,80);
const es=new T.Scene();es.background=new T.Color(0x9aa9b5);[[-6,5,4,3,7,6],[6,4,3,2,7,4],[0,8,0,8,5,3],[0,-6,0,14,14,.5]].forEach(([x,y,z,a,b,i])=>{const m=new T.Mesh(new T.PlaneGeometry(a,b),new T.MeshBasicMaterial({color:new T.Color(i,i,i),side:2}));m.position.set(x,y,z);m.lookAt(0,0,0);es.add(m)});
S.environment=new T.PMREMGenerator(R).fromScene(es,.03).texture;const sun=new T.DirectionalLight(0xffffff,1.7);sun.position.set(-3.5,8,6);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-6,right:6,top:6,bottom:-6});sun.shadow.bias=-.0006;sun.shadow.normalBias=.02;S.add(sun);
main3=makeHand();S.add(main3);$('wait').remove();box.prepend(R.domElement);
$('nav').innerHTML=Object.entries(MODES).map(([k,m])=>`<button data-m="${k}" title="${m.n}">${ico(k)}<span>${m.n}</span></button>`).join('');
drawEquip();go(location.hash.slice(1)||'visite');addEventListener('hashchange',()=>{const k=location.hash.slice(1);if(k!==mode)go(k)});
const size=()=>{const w=box.clientWidth,h=box.clientHeight;if(!w||!h)return;R.setSize(w,h,false);cam.aspect=w/h;cam.setViewOffset(w,h,0,mode==='visite'?0:24,w,h);frame(0,true)};new ResizeObserver(size).observe(box);
document.body.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if(d.m){montrerBord(false);go(d.m)}else if(d.l!=null)pick(+d.l);else if(d.e){equip[d.e]=equip[d.e]?0:1;drawEquip()}else if(d.a)(cur.act?.[d.a]||ACT[d.a])?.(d.v,b)});
$('panel').addEventListener('input',e=>{const f=cur.act?.[e.target.dataset.i];f&&f(e.target.value,e.target)});
// pointeur : saisir un objet, sinon tourner ; deux doigts ou molette : zoom
const P=new Map();let grab=false,moved=0,pinch=0;
const cv=R.domElement;cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);P.set(e.pointerId,[e.clientX,e.clientY]);moved=0;if(P.size===2){const[a,b]=[...P.values()];pinch=Math.hypot(a[0]-b[0],a[1]-b[1]);return}castXY(e);grab=!!cur.down?.(e)};
cv.onpointermove=e=>{const o=P.get(e.pointerId);if(!o){if(e.pointerType==='mouse'){castXY(e);cur.hover?.(e)}return}const dx=e.clientX-o[0],dy=e.clientY-o[1];P.set(e.pointerId,[e.clientX,e.clientY]);moved+=Math.abs(dx)+Math.abs(dy);
if(P.size===2){const[a,b]=[...P.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);zoom(pinch/d);pinch=d}else if(grab){castXY(e);cur.move?.(e)}else{orb.yaw-=dx*.007;orb.pit=Math.max(cur.pmin??-.5,Math.min(1.45,orb.pit+dy*.006))}dirty=true};
cv.onpointerup=cv.onpointercancel=e=>{P.delete(e.pointerId);castXY(e);if(grab){cur.up?.(e);grab=false;if(e.pointerType!=='mouse')handAt(null)}else if(moved<6)cur.tap?.(e);dirty=true};cv.onpointerleave=()=>{if(!P.size)handAt(null)};
globalThis.zoomer=f=>{zoom(f)};const zoom=f=>{orb.dist=Math.max(orb.min,Math.min(orb.max,orb.dist*f));dirty=true};box.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(e.deltaY*.001))},{passive:false});
let last=performance.now();const loop=t=>{requestAnimationFrame(loop);const dt=Math.min(.05,(t-last)/1000);last=t;frame(dt)};requestAnimationFrame(loop)}
const frame=(dt,force)=>{if(document.hidden)return;if(cur.tick?.(dt))dirty=true;if(!dirty&&!force)return;dirty=false;plan();
const d=orb.dist*Math.max(1,(cur.ar||1.15)/cam.aspect);cam.position.set(orb.t.x+d*Math.sin(orb.yaw)*Math.cos(orb.pit),orb.t.y+d*Math.sin(orb.pit),orb.t.z+d*Math.cos(orb.yaw)*Math.cos(orb.pit));if(mode==='labo')cam.position.y=Math.max(.2,cam.position.y);cam.lookAt(orb.t);cur.cam?.();const fv=cur.fov||34;if(cam.fov!==fv){cam.fov=fv;cam.updateProjectionMatrix()}cam.updateMatrixWorld();R.render(S,cam);place()};
const VERT={c:'#D9EFE8',k:'#10211D'},JAUNE=VERT,CLAIR=VERT;
