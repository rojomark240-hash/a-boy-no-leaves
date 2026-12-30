import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
export {THREE};
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {mood,mix,drawFace,viseme} from './face.js';
import {surface,project} from './mats.js';
export const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
export const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
export const lerp=(a,b,u)=>a+(b-a)*u;
export const ease=u=>{u=clamp(u);return u*u*(3-2*u)};
export const pop=u=>{u=clamp(u);if(u===0)return 0;const c=2.2;return 1+(c+1)*Math.pow(u-1,3)+c*Math.pow(u-1,2)};
export const rnd=i=>{const s=Math.sin(i*127.1+311.7)*43758.5453;return s-Math.floor(s)};
const M={};
export const mat=c=>surface(c);
function mesh(g,c,p,x=0,y=0,z=0){const m=new THREE.Mesh(g,typeof c==='object'?c:mat(c));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;if(p)p.add(m);return m}
export const box=(p,c,w,h,d,x,y,z,r=0)=>project(mesh(r?new RoundedBoxGeometry(w,h,d,2,r):new THREE.BoxGeometry(w,h,d),c,p,x,y,z));
export const cyl=(p,c,rt,rb,h,x,y,z,n=12)=>project(mesh(new THREE.CylinderGeometry(rt,rb,h,n),c,p,x,y,z));
export const ball=(p,c,r,x,y,z,sx=1,sy=1,sz=1)=>{const m=mesh(new THREE.SphereGeometry(r,14,10),c,p,x,y,z);m.scale.set(sx,sy,sz);return project(m)};
export const grp=(p,x=0,y=0,z=0)=>{const g=new THREE.Group();g.position.set(x,y,z);if(p)p.add(g);return g};
export function tex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t}

/* ---------- characters (same proportions and colours as v1, now with elbows, knees and living faces) ---------- */
const cm=(c,k)=>surface(c,k||'paint');
const DOWN=new THREE.Vector3(0,-1,0);
export function makeChar(o){
 const root=new THREE.Group();const body=grp(root);const seed=rnd((o.seed||1)*7.3)*10;
 const skin=cm(o.skin||'#f0bd94','skin'),shirt=cm(o.shirt||'#4a90d9',o.coat?'linen':'knit'),pants=cm(o.pants||'#2f3a55','denim'),shoe=cm(o.shoe||'#f4f4f4','leather');
 const knees=[];const legs=[-0.5,0.5].map(x=>{const p=grp(body,x,2,0);box(p,pants,0.95,1.04,0.95,0,-0.46,0,0.12);const k=grp(p,0,-0.9,0);box(k,pants,0.93,0.92,0.93,0,-0.42,0,0.1);box(k,shoe,1,0.34,1.15,0,-0.93,0.08,0.1);box(k,cm('#8c8c94','rubber'),1.02,0.08,1.17,0,-1.08,0.08);knees.push(k);return p});
 const torso=grp(body,0,2,0);box(torso,shirt,2,2,1,0,1,0,0.14);box(torso,pants,2.02,0.22,1.02,0,0.1,0,0.08);box(torso,skin,0.62,0.12,0.6,0,2.02,0,0.04);
 const elbows=[];const arms=[-1.5,1.5].map((x,i)=>{const p=grp(torso,x,1.85,0);box(p,shirt,0.9,1.05,0.95,0,-0.4,0,0.16);const e=grp(p,0,-0.9,0);box(e,skin,0.84,0.98,0.88,0,-0.46,0,0.2);box(e,skin,0.24,0.34,0.28,(i?-1:1)*0.4,-0.66,0.34,0.1);elbows.push(e);return p});
 const head=grp(torso,0,2.05,0);box(head,skin,1.75,1.6,1.6,0,0.82,0,0.42).receiveShadow=false;
 const cv=document.createElement('canvas');cv.width=cv.height=256;const g2=cv.getContext('2d');const ft=new THREE.CanvasTexture(cv);ft.colorSpace=THREE.SRGBColorSpace;ft.anisotropy=4;
 const fm=new THREE.MeshStandardMaterial({map:ft,transparent:true,depthWrite:false,roughness:0.72,envMapIntensity:0.55,emissive:'#ffffff',emissiveMap:ft,emissiveIntensity:0.09});
 const fp=new THREE.Mesh(new THREE.PlaneGeometry(1.5,1.45),fm);fp.position.set(0,0.78,0.815);head.add(fp);
 const hair=grp(head);const hc=o.hair&&cm(o.hair,'hair');const buns=[];
 if(hc){const cap=()=>{box(hair,hc,1.92,0.55,1.78,0,1.55,-0.02,0.25);box(hair,hc,1.9,1.15,0.45,0,1.02,-0.72,0.2);[-0.5,0,0.5].forEach((x,i)=>box(hair,hc,0.62,0.22,0.3,x,1.44-(i%2)*0.04,0.74,0.1))};
  if(o.style==='buns'){cap();buns.push(ball(hair,hc,0.48,-0.88,1.85,-0.1),ball(hair,hc,0.48,0.88,1.85,-0.1));[-0.88,0.88].forEach(x=>box(hair,cm('#ffd23f','velvet'),0.42,0.12,0.5,x*0.86,1.6,-0.1,0.05))}
  else if(o.style==='long'){cap();box(hair,hc,0.3,1.7,1.3,-0.93,0.72,-0.25,0.14);box(hair,hc,0.3,1.7,1.3,0.93,0.72,-0.25,0.14);box(hair,hc,1.8,1.8,0.35,0,0.55,-0.82,0.16)}
  else if(o.style==='side'){cap();box(hair,hc,1.15,0.34,0.3,-0.35,1.42,0.77,0.12)}
  else if(o.style==='bun'){cap();ball(hair,hc,0.55,0,1.75,-0.75)}
  else cap();}
 if(o.glasses){const g=grp(head,0,0.9,0.88);[-0.36,0.36].forEach(x=>{const r=new THREE.Mesh(new THREE.TorusGeometry(0.29,0.035,6,20),mat('#222'));r.position.x=x;g.add(r)});box(g,'#222',0.16,0.05,0.05,0,0,0)}
 if(o.mustache)box(head,cm(o.mustache,'hair'),0.8,0.16,0.12,0,0.55,0.87,0.06);
 if(o.coat){box(torso,cm('#ffffff','linen'),0.6,1.9,0.12,-0.68,0.95,0.53,0.04);box(torso,cm('#ffffff','linen'),0.6,1.9,0.12,0.68,0.95,0.53,0.04)}
 if(o.sash){const s=box(torso,cm('#d62f3c','velvet'),0.45,2.5,0.1,0,1,0.56);s.rotation.z=-0.72;ball(torso,cm('#ffd23f'),0.22,0.45,0.55,0.66,1,1,0.4)}
 if(o.tie)box(torso,cm(o.tie,'velvet'),0.34,1.25,0.08,0,1.3,0.54,0.03);
 if(o.hood){box(torso,shirt,1.5,0.5,0.45,0,1.9,-0.6,0.2);box(torso,cm('#e8741c','knit'),1.1,0.55,0.1,0,0.55,0.5,0.05);[-0.2,0.2].forEach(x=>box(torso,cm('#fff3e0','linen'),0.07,0.62,0.06,x,1.55,0.54,0.02))}
 const top=grp(head,0,o.hair?1.82:1.62,0);
 const medal=grp(torso,0,0.85,0.62);box(medal,'#2b6fd6',0.14,1,0.04,-0.22,0.55,0).rotation.z=0.35;box(medal,'#2b6fd6',0.14,1,0.04,0.22,0.55,0).rotation.z=-0.35;
 const disc=cyl(medal,cm('#ffc928','gold'),0.36,0.36,0.1,0,0,0.02,24);disc.rotation.x=Math.PI/2;ball(medal,cm('#ffe27a','gold'),0.18,0,0,0.07,1,1,0.3);medal.visible=false;
 root.scale.setScalar(o.s||1);
 let face=mood('neutral'),gx=0,gy=0,talk=null,walking=0,last='',noBlink=false;
 const hands=(i,target,k,pole)=>{const s=i?1:-1,a=0.9,b=0.8;const S=new THREE.Vector3(s*1.5,1.85,0),d=new THREE.Vector3(...target).sub(S);const L=clamp(d.length(),0.15,a+b-0.01);d.normalize();
   const P=new THREE.Vector3(...(pole||[s*0.8,-0.5,-0.5]));const n=P.addScaledVector(d,-P.dot(d)).normalize();const al=Math.acos(clamp((a*a+L*L-b*b)/(2*a*L),-1,1));
   const u=d.clone().multiplyScalar(Math.cos(al)).addScaledVector(n,Math.sin(al));const f=d.clone().multiplyScalar(L).addScaledVector(u,-a).normalize();
   const qs=new THREE.Quaternion().setFromUnitVectors(DOWN,u);const qe=qs.clone().invert().multiply(new THREE.Quaternion().setFromUnitVectors(DOWN,f));
   arms[i].quaternion.slerp(qs,k);elbows[i].quaternion.slerp(qe,k)};
 const POSE={explain:s=>[s*1.55,1.0,1.2],open:s=>[s*2.1,1.1,0.8],chest:s=>[s*0.2,1.35,0.85],cover:s=>[s*0.45,2.7,1.05],cheeks:s=>[s*1.0,2.4,0.8],hips:s=>[s*1.05,0.25,0.3],
  temple:s=>[s*1.05,3.0,0.55],chin:s=>[s*0.15,2.1,1.0],up:s=>[s*2.0,3.2,0.3],back:s=>[s*0.5,0.4,-0.8],fidget:s=>[s*0.14,0.65,0.95],lap:s=>[s*0.65,0.3,1.15],table:s=>[s*0.85,0.75,1.35],
  hold:s=>[s*0.8,1.05,1.35],hug:s=>[-s*0.25,1.45,1.75],clutch:s=>[s*0.3,1.15,0.9],reach:s=>[s*1.0,1.9,1.6],head:s=>[s*1.05,3.15,0.35],shrug:s=>[s*2.3,1.45,0.6]};
 const c={root,body,torso,head,top,legs,knees,arms,elbows,medal,hair,o,
  mood(a,b,k){face=b===undefined?mood(a):mix(mood(a),mood(b),ease(k));return c},
  tweak(p){Object.assign(face,p);return c},
  gaze(x,y=0){gx=x;gy=y;return c},
  say(t,line,a,b){if(t>=a&&t<b){const p=(t-a)/(b-a)*(line.length-1),i=Math.floor(p),f=p-i;const A=viseme(line[i]),B=viseme(line[Math.min(line.length-1,i+1)]);talk=[lerp(A[0],B[0],f),lerp(A[1],B[1],f),lerp(A[2],B[2],f)]}return c},
  reset(){root.visible=true;root.position.set(0,0,0);root.rotation.set(0,0,0);body.position.set(0,0,0);body.rotation.set(0,0,0);torso.rotation.set(0,0,0);torso.scale.set(1,1,1);head.rotation.set(0,0,0);head.scale.setScalar(1);
   legs.forEach(l=>l.rotation.set(0,0,0));knees.forEach(l=>l.rotation.set(0,0,0));arms[0].rotation.set(0,0,-0.05);arms[1].rotation.set(0,0,0.05);elbows.forEach(e=>e.rotation.set(-0.08,0,0));medal.visible=false;face=mood('neutral');gx=gy=0;talk=null;walking=0;noBlink=false;return c},
  at(x,y,z,ry=0){root.position.set(x,y,z);root.rotation.y=ry;return c},
  hand(i,target,k=1,pole){hands(i,target,k,pole);return c},
  pose(n,k=1,which=2){for(const i of which===2?[0,1]:[which]){const s=i?1:-1;hands(i,POSE[n](s),k,n==='hips'?[s,0,-0.2]:undefined)}return c},
  arm(i,x,z,e=-0.15){arms[i].rotation.set(x,0,z);elbows[i].rotation.set(e,0,0);return c},
  walk(t,a=0.6,speed=9){walking=a;const p=t*speed;[0,1].forEach(i=>{const q=p+i*Math.PI;legs[i].rotation.x=Math.sin(q)*a;knees[i].rotation.x=Math.max(0,Math.cos(q+Math.PI))*a*1.35;arms[i].rotation.x=-Math.sin(q)*a*0.85;elbows[i].rotation.x=-0.25-Math.max(0,-Math.sin(q))*a*0.5});
   body.position.y+=Math.abs(Math.cos(p))*0.13*a;torso.rotation.y=Math.sin(p)*0.09*a;torso.rotation.x=0.05;return c},
  sit(){legs.forEach(l=>l.rotation.x=-1.52);knees.forEach(l=>l.rotation.x=1.45);return c},
  kneel(k=1){body.position.y-=0.85*k;legs[0].rotation.x=-1.5*k;knees[0].rotation.x=1.5*k;knees[1].rotation.x=1.55*k;return c},
  nod(x,y=0,z=0){head.rotation.x+=x;head.rotation.y+=y;head.rotation.z+=z;return c},
  lean(x,z=0){torso.rotation.x+=x;torso.rotation.z+=z;return c},
  slump(k){torso.rotation.x+=0.13*k;head.rotation.x+=0.2*k;torso.position.y=2-0.06*k;return c},
  jolt(age){if(age>0&&age<0.5){const k=Math.sin(age/0.5*Math.PI)*(1-age);body.position.y+=0.45*k;head.rotation.x-=0.25*k;torso.scale.y=1+0.08*k;arms[0].rotation.z-=0.7*k;arms[1].rotation.z+=0.7*k}return c},
  look(pt,k=1){root.updateWorldMatrix(true,true);const v=torso.worldToLocal(pt.clone()).sub(new THREE.Vector3(0,2.85,0));const yaw=Math.atan2(v.x,v.z),pit=-Math.atan2(v.y,Math.hypot(v.x,v.z));
   head.rotation.y+=clamp(yaw,-0.85,0.85)*0.75*k;head.rotation.x+=clamp(pit,-0.45,0.45)*0.75*k;gx=clamp(yaw*0.6,-1,1)*k;gy=clamp(pit,-1,1)*k;return c},
  blinkOff(){noBlink=true;return c},
  commit(T){const period=2.4+rnd(seed)*1.8,ph=(T+seed)%period;const p=Object.assign({},face);if(!noBlink&&ph<0.16&&p.happy<0.5)p.eo*=Math.abs(ph-0.08)/0.08;
   if(talk){p.mo=talk[0];p.mw=talk[1];p.rd=talk[2];p.wv=0;head.rotation.x+=Math.sin(T*7.3+seed)*0.025+talk[0]*0.03;head.rotation.z+=Math.sin(T*3.1+seed)*0.025}
   torso.scale.y*=1+Math.sin(T*2.1+seed)*0.008;head.rotation.z+=Math.sin(T*1.15+seed)*0.014;head.rotation.y+=Math.sin(T*0.73+seed*2)*0.018;
   const dx=Math.sin(T*0.9+seed)*0.05,dy=Math.sin(T*1.7+seed)*0.03;
   hair.rotation.z=-head.rotation.z*0.18+Math.sin(T*2.6+seed)*0.008+(walking?Math.sin(T*9)*0.025:0);hair.position.y=walking?Math.abs(Math.sin(T*9))*0.04:0;buns.forEach((b,i)=>b.position.y=1.85+Math.sin(T*(walking?18:2.4)+i*2+seed)*(walking?0.06:0.012));
   const x=(gx+dx).toFixed(2),y=(gy+dy).toFixed(2),key=Object.values(p).map(v=>v.toFixed(2)).join()+x+y+(p.tr>0.05||p.sw>0.4?T.toFixed(3):'');
   if(key!==last){last=key;drawFace(g2,p,+x,+y,T);ft.needsUpdate=true}},
 };
 return c}

/* merge static meshes by material: far fewer draw calls */
export function bake(g){g.updateMatrixWorld(true);const inv=g.matrixWorld.clone().invert(),groups=new Map(),rm=[];
 g.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh&&!o.userData.keep){const geo=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();geo.applyMatrix4(inv.clone().multiply(o.matrixWorld));const key=o.material.uuid+o.castShadow;
   if(!groups.has(key))groups.set(key,{m:o.material,c:o.castShadow,list:[]});groups.get(key).list.push(geo);rm.push(o)}});
 rm.forEach(o=>o.removeFromParent());for(const v of groups.values()){const m=new THREE.Mesh(mergeGeometries(v.list,false),v.m);m.castShadow=v.c;m.receiveShadow=true;g.add(m)}return g}

/* ---------- plants (origin = where they grow from) ---------- */
const leaf=(p,c,len,w,x,y,z,ry,rz)=>{const g=grp(p,x,y,z);g.rotation.order='YZX';g.rotation.y=ry;g.rotation.z=rz;ball(g,surface(c,'leaf'),0.5,len/2,0,0,len,0.14,w);return g};
export const PLANT={
 sprout(){const g=grp();cyl(g,'#5cbf3a',0.07,0.09,0.7,0,0.35,0);leaf(g,'#77dd4a',0.6,0.34,0,0.68,0,0,0.45);leaf(g,'#77dd4a',0.6,0.34,0,0.68,0,Math.PI,0.45);return g},
 daisy(col='#ffffff'){const g=grp();cyl(g,'#3f9e3a',0.08,0.1,1.2,0,0.6,0);leaf(g,'#4cb445',0.7,0.34,0,0.4,0,0,0.5);const h=grp(g,0,1.3,0);h.rotation.x=1.15;for(let i=0;i<9;i++){const a=i/9*6.283;const p=ball(h,surface(col,'petal'),0.3,Math.cos(a)*0.44,0,Math.sin(a)*0.44,1.5,0.3,0.7);p.rotation.y=-a}ball(h,'#ffc61a',0.3,0,0.08,0,1,0.6,1);return g},
 cactus(){const g=grp();const c='#2f9e55';const cap=(x,y,z,r,h)=>{cyl(g,c,r,r,h,x,y,z);ball(g,c,r,x,y+h/2,z);ball(g,c,r,x,y-h/2,z)};cap(0,0.9,0,0.34,1.3);cyl(g,c,0.17,0.17,0.55,-0.45,0.8,0).rotation.z=1.57;cap(-0.68,1.12,0,0.18,0.5);cyl(g,c,0.17,0.17,0.55,0.45,1.05,0).rotation.z=1.57;cap(0.68,1.38,0,0.18,0.5);ball(g,'#ff5fa2',0.17,0,1.9,0);return g},
 banana(){const g=grp();cyl(g,'#8a6a3a',0.2,0.3,2.6,0,1.3,0);for(let i=0;i<7;i++){const a=i/7*6.283;const l=leaf(g,'#45b649',2,0.75,0,2.6,0,a,0.45);leaf(l,'#3aa140',1.1,0.55,1.7,0,0,0,-0.8)}for(let i=0;i<8;i++){const a=i*0.9;const b=cyl(g,'#ffd92e',0.09,0.06,0.65,Math.cos(a)*0.36,2.1-(i%3)*0.18,Math.sin(a)*0.36,6);b.rotation.z=Math.cos(a)*0.4;b.rotation.x=-Math.sin(a)*0.4}return g},
 tree(){const g=grp();cyl(g,'#7b532f',0.35,0.5,2.4,0,1.2,0);[[0,3.3,0,1.6],[-1.5,2.7,0,1.1],[1.5,2.8,0.1,1.15],[0.2,4.4,0,1.1],[0,2.8,1,1],[-.8,3.9,-.4,1]].forEach((a,i)=>ball(g,i%2?'#3c9d45':'#4fb553',a[3],a[0],a[1],a[2]));[[-1.6,2.6,1],[1.2,3.4,1.3],[0.1,4.3,1.1],[0.6,2.5,1.9]].forEach(a=>ball(g,'#e8403a',0.2,...a));return g},
 fern(n=9){const g=grp();ball(g,'#2e8b3d',0.42,0,0.1,0,1.2,0.7,1.2);for(let i=0;i<n;i++){const a=i/n*6.283;const f=grp(g);f.rotation.y=a;const c=new THREE.QuadraticBezierCurve3(V(0,0,0),V(0.6,2.1-(i%3)*0.35,0),V(1.9-(i%2)*0.3,0.55,0));mesh(new THREE.TubeGeometry(c,14,0.08,6),'#2e8b3d',f);
  for(let k=1;k<10;k++){const u=k/10,p=c.getPoint(u),tg=c.getTangent(u),sz=0.26*(1-u*0.55);[-1,1].forEach(q=>{const l=ball(f,k%2?'#48ad4c':'#57bd55',sz,p.x,p.y,q*sz*0.9,0.55,0.3,1.3);l.rotation.z=Math.atan2(tg.y,tg.x)})}}return g},
 vine(len=4,mask=false,seed=1){const g=grp();const pts=[];for(let i=0;i<=8;i++){const u=i/8;pts.push(V(Math.sin(u*7+seed)*0.55*u,u*len,Math.cos(u*6+seed)*0.55*u))}const curve=new THREE.CatmullRomCurve3(pts);
  const tube=mesh(new THREE.TubeGeometry(curve,48,0.14,8),'#3d8f2f',g);const leaves=[];for(let i=1;i<10;i++){const p=curve.getPoint(i/10);const l=leaf(g,'#5cbf3a',0.8,0.48,p.x,p.y,p.z,i*2.4+seed,0.25);leaves.push([l,i/10])}
  let h=null;if(mask){h=grp(g);ball(h,'#6fce45',0.55,0,0.2,0);box(h,'#161616',1.02,0.28,0.2,0,0.3,0.46,0.09);[-0.2,0.2].forEach(x=>{ball(h,'#fff',0.09,x,0.31,0.57);ball(h,'#000',0.045,x,0.31,0.65)})}
  g.userData.grow=(k,t=0)=>{k=clamp(k,0.02,1);tube.geometry.setDrawRange(0,Math.floor(48*k)*48);leaves.forEach(([l,u],n)=>{l.scale.setScalar(Math.max(0.001,pop((k-u)*5)));l.rotation.x=Math.sin(t*3+n)*0.12});
   if(h){h.position.copy(curve.getPoint(k));h.rotation.z=Math.sin(t*4+seed)*0.2;h.rotation.y=Math.sin(t*2.3+seed)*0.35}};g.userData.grow(1);return g},
 dogbush(){const g=grp();const c='#4aa83f',d='#2f8233';ball(g,c,0.95,0,0.95,0,1.3,1,1);const h=grp(g,0.1,2.15,0.5);ball(h,c,0.75,0,0,0);ball(h,d,0.34,-0.68,0.12,0,0.7,1.7,0.8);ball(h,d,0.34,0.68,0.12,0,0.7,1.7,0.8);ball(h,'#5dbb4c',0.4,0,-0.2,0.6,1.2,0.8,1);ball(h,'#161616',0.14,0,-0.03,0.98);[-0.27,0.27].forEach(x=>ball(h,'#161616',0.11,x,0.22,0.68));ball(h,'#ff6f8b',0.17,0,-0.48,0.8,1,1.5,0.4);[-0.6,0.6].forEach(x=>ball(g,d,0.35,x,0.3,0.7));ball(g,d,0.25,-1.25,1.5,-0.3,0.6,1.8,0.6);return g},
 sunflower(){const g=grp();cyl(g,'#3f8f2f',0.2,0.26,3,0,1.5,0);leaf(g,'#4cb445',1.6,0.8,0,1.2,0,0,0.4);leaf(g,'#4cb445',1.6,0.8,0,1.8,0,Math.PI,0.4);const h=grp(g,0,3.5,0);for(let i=0;i<16;i++){const a=i/16*6.283;const p=ball(h,i%2?'#ffd21f':'#ffb81f',0.42,Math.cos(a)*1.45,Math.sin(a)*1.45,0,1.7,0.65,0.25);p.rotation.z=a}const d=cyl(h,'#f0bd94',1.2,1.2,0.3,0,0,0,28);d.rotation.x=1.5708;
  const f=new THREE.Mesh(new THREE.PlaneGeometry(1.9,1.9),new THREE.MeshBasicMaterial({map:tex(256,256,g=>drawFace(g,mood('angry'),0,0,0)),transparent:true}));f.position.z=0.17;h.add(f);ball(h,'#8a4fd0',0.48,-0.95,1.05,0.1);ball(h,'#8a4fd0',0.48,0.95,1.05,0.1);return g},
};
/* little burst when a plant pops */
export function makeBurst(){const g=grp();const bits=[];for(let i=0;i<14;i++){const m=new THREE.Mesh(new THREE.OctahedronGeometry(0.17),new THREE.MeshBasicMaterial({color:['#fff36b','#ffffff','#9dff6b'][i%3]}));g.add(m);bits.push(m)}
 g.set=(t,x,y,z,s=1)=>{g.visible=t>0&&t<0.55;g.position.set(x,y,z);const r=(0.4+2.6*(1-Math.pow(1-t/0.55,2)))*s;bits.forEach((b,i)=>{const a=i/14*6.283;b.position.set(Math.cos(a)*r,Math.sin(a)*r*0.8,Math.sin(i*5)*0.4);b.scale.setScalar(Math.max(0,1-t/0.55)*s);b.rotation.set(t*9,t*7,0)})};return g}
