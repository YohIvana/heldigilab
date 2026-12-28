// Matières et formes communes à toutes les scènes
const T=THREE,V3=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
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
