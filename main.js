import {THREE,V,clamp,lerp,ease,pop,rnd,mat,box,cyl,ball,grp,tex,makeChar,bake,PLANT,makeBurst} from './lib.js';
import * as S from './sets.js';
import {makePost} from './post.js';
import {surface,emissive,basic} from './mats.js';
import {makeEnv} from './env.js';
const W=+window.W,H=+window.H;
const R=new THREE.WebGLRenderer({antialias:false,preserveDrawingBuffer:true,powerPreference:'high-performance'});R.setSize(W,H);document.body.appendChild(R.domElement);
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene();window.__s=scene;const cam=new THREE.PerspectiveCamera(40,W/H,0.5,220);const post=makePost(R,W,H);
const hemi=new THREE.HemisphereLight('#ffffff','#b08a6a',1.5);scene.add(hemi);
const sun=new THREE.DirectionalLight('#fff2d8',1.8);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-17,right:17,top:22,bottom:-10,far:80});sun.shadow.bias=-0.0006;sun.shadow.normalBias=0.04;sun.shadow.radius=4;scene.add(sun);
const rim=new THREE.DirectionalLight('#bfe0ff',0.8);scene.add(rim);
const lampL=new THREE.PointLight('#ffb866',0,20,1.4);scene.add(lampL);
/* the hanging lamps cast their own shadows */
const spot=new THREE.SpotLight('#ffc888',0,26,0.82,0.75,1.1);spot.castShadow=true;spot.shadow.mapSize.set(1024,1024);spot.shadow.bias=-0.0008;spot.shadow.normalBias=0.04;spot.shadow.radius=5;scene.add(spot,spot.target);
const ENV=makeEnv(R);
/* soft contact shadow under anyone standing on a floor */
const blobTex=tex(128,128,g=>{const r=g.createRadialGradient(64,64,4,64,64,62);r.addColorStop(0,'rgba(0,0,0,.75)');r.addColorStop(0.55,'rgba(0,0,0,.3)');r.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=r;g.fillRect(0,0,128,128)});
const blobs={};function contacts(){for(const k in C){const c=C[k],p=c.root.position;let b=blobs[k];const sat=c.legs[1].rotation.x<-1.2,on=c.root.visible&&(sat?p.y<0.5:(p.y===0||p.y===1||p.y===2));
  if(!on){if(b)b.visible=false;continue}if(!b){b=blobs[k]=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:blobTex,transparent:true,depthWrite:false}));b.rotation.x=-Math.PI/2;b.renderOrder=2;scene.add(b)}
  const lift=clamp(c.body.position.y*1.6),ry=c.root.rotation.y;b.visible=true;if(sat)b.position.set(p.x+Math.sin(ry)*0.45,p.y+1.585,p.z+Math.cos(ry)*0.45);else b.position.set(p.x,p.y+0.1,p.z);b.rotation.z=c.root.rotation.y;const s=c.o.s||1;b.scale.set((sat?2.7:3.1)*s,(sat?2.1:1.9)*s,1);b.material.opacity=0.8*(1-lift)}}

/* ---------- lighting moods ---------- */
const RIG={ // sky, ground, hemi, sun colour, sun power, sun pos, rim colour, rim power, tint, saturation
 day:['#eaf4ff','#a9896a',1.45,'#fff2da',1.85,[9,20,16],'#bfe0ff',0.7,[1,1,1],1.02],
 warm:['#fff4ea','#96745a',1.35,'#ffe0b8',1.8,[8,15,14],'#ffb074',0.65,[1.01,1,0.98],1.0],
 night:['#e4defc','#6e5048',1.2,'#ffdcb4',1.65,[5,18,12],'#86a2ff',1.1,[1,0.99,1],1.0],
 sad:['#dcdcf6','#7a5c56',1.42,'#ecdce8',1.55,[-8,16,12],'#6c8cff',1.2,[0.97,0.98,1.04],0.96],
 sunset:['#ffe4d4','#6e5670',1.3,'#ffbc88',1.9,[-12,11,13],'#c58bff',0.8,[1.02,0.99,0.96],0.98],
 stage:['#fff0e6','#7a5a48',1.15,'#fff0c8',1.9,[3,18,15],'#ffd27a',1.3,[1.03,1,0.97],1.1],
 dream:['#d9c4ff','#3a1d63',1.25,'#f0c8ff',1.6,[6,12,14],'#4fd8ff',1.8,[0.98,0.95,1.1],1.15],
 joy:['#ffffff','#c09a70',1.6,'#fff2cc',2.1,[9,20,16],'#ffe08a',0.9,[1.05,1.02,0.96],1.14]};
function rig(n){const r=RIG[n];hemi.color.set(r[0]);hemi.groundColor.set(r[1]);hemi.intensity=r[2]*0.55;sun.color.set(r[3]);sun.intensity=r[4]*1.08;sun.position.set(...r[5]);rim.color.set(r[6]);rim.intensity=r[7];rim.position.set(-r[5][0]-4,11,-7);post.U.tint.value.set(...r[8]);post.U.sat.value=r[9]*0.9}

const sets={};for(const k of ['street','grandma','bedroom','school','court','classroom','yard','dining']){sets[k]=S[k]();scene.add(sets[k])}
const C={};const add=(k,o)=>{o.seed=Object.keys(C).length+2;C[k]=makeChar(o);scene.add(C[k].root)};
add('milo',{shirt:'#ff8a2a',pants:'#2f3a55',shoe:'#fafafa',hood:true});
add('tess',{shirt:'#ffd23f',pants:'#4a5a8a',hair:'#8a4fd0',style:'buns',skin:'#e0a878'});
add('mom',{shirt:'#2fb6a8',pants:'#5a4a7a',hair:'#5a3220',style:'long'});
add('dad',{shirt:'#3e5c8a',pants:'#33333f',hair:'#2a1c14',style:'side',mustache:'#2a1c14'});
add('teacher',{shirt:'#8a3f5c',pants:'#33333f',hair:'#b8b8c4',style:'bun',glasses:true,skin:'#c98e62'});
add('dentist',{shirt:'#7fd4e8',coat:true,pants:'#e8eef2',hair:'#2a1c14',style:'side',skin:'#a86f4a',glasses:true});
add('mayor',{shirt:'#3a3f5c',pants:'#2a2e44',sash:true,tie:'#d62f3c',mustache:'#d9d9d9',hair:'#d9d9d9'});
add('grandma',{shirt:'#c86a9a',pants:'#6a4a6a',hair:'#eeeeee',style:'bun',glasses:true});
add('burglar',{shirt:'#2b2b33',pants:'#1c1c22',shoe:'#222222',s:0.7});
const ex=[['#e8505b','#5a3220','long','#f0bd94'],['#5aa9e6','#2a1c14','side','#a86f4a'],['#7ac74f','#d98a2b','buns','#f6cfae'],['#b085f5','#111111','short','#c98e62'],['#f4f4f4','#8a4a2b','side','#e0a878'],['#ff7eb6','#2a1c14','bun','#8d5a3b']];
ex.forEach((a,i)=>add('x'+i,{shirt:a[0],hair:a[1],style:a[2],skin:a[3],pants:['#2f3a55','#555555','#6b4a30'][i%3]}));
/* burglar costume */
const mask=grp(C.burglar.head),beanie=grp(C.burglar.head);
{box(mask,'#141414',1.84,0.46,0.12,0,0.97,0.84,0.05);const wm=surface('#ffffff','ceramic'),bm=new THREE.MeshBasicMaterial({color:'#000000'});[-0.36,0.36].forEach(x=>{ball(mask,wm,0.18,x,0.97,0.9,1,1,0.3);ball(mask,bm,0.085,x,0.97,0.96)});
 box(beanie,'#141414',1.92,0.6,1.8,0,1.56,0,0.28);ball(beanie,'#2b2b33',0.22,0,1.95,0);
 [0.45,0.95,1.45].forEach(y=>box(C.burglar.torso,'#f2f2f2',2.04,0.2,1.04,0,y,0,0.05));ball(C.burglar.torso,'#ff9ec4',0.42,0.35,1.05,0.55,1.2,0.9,0.3);ball(C.burglar.torso,'#ff9ec4',0.18,0.6,0.62,0.55,1,1.4,0.3)}
const frost=grp(C.milo.head);[[0.3,0.26,0.13],[-0.42,0.36,0.09],[0.52,0.5,0.08],[0.16,0.2,0.08]].forEach(a=>ball(frost,'#ff9ec4',a[2],a[0],a[1],0.85,1,0.8,0.4));

/* ---------- cached plants & props ---------- */
const cache=new Map();
function item(key,parent,make){let o=cache.get(key);if(!o){o=make();parent.add(o);cache.set(key,o)}o.visible=true;return o}
let T=0;
function wear(c,key,make,s=1,x=0,y=0,z=0,ry=0,rz=0){const o=item(c+key,C[c].top,make);o.position.set(x,y,z);o.rotation.set(Math.sin(T*1.6+x)*0.02,ry,rz+Math.sin(T*2.2+y+c.length)*0.035);o.scale.setScalar(Math.max(0.001,s));return o}
function prop(key,make,x=0,y=0,z=0,s=1,rx=0,ry=0,rz=0){const o=item('p'+key,scene,make);o.position.set(x,y,z);o.scale.setScalar(Math.max(0.001,s));o.rotation.set(rx,ry,rz);return o}
const bursts=[0,1,2,3].map(()=>{const b=makeBurst();scene.add(b);return b});
const plant=(k,a)=>()=>bake(a===undefined?PLANT[k]():PLANT[k](a));
const crown={daisy:plant('daisy'),cactus:plant('cactus'),banana:plant('banana'),tree:plant('tree'),fern:plant('fern'),sprout:plant('sprout')};
const star=()=>{const g=grp();const m=emissive('#ffffff',2.6);[[0.08,0.7],[0.7,0.08]].forEach(a=>{const o=new THREE.Mesh(new THREE.OctahedronGeometry(1),m);o.scale.set(a[0],a[1],0.05);g.add(o)});return g};
const sparkle=(t,x,y,z,s=0.75,key='')=>{const k=Math.max(0,Math.sin(t*6));prop('spark'+key,star,x,y,z,s*k,0,0,t)};
const puffMats={};
function puff(key,age,x,y,z,s=1,col='#efe6da'){if(age<=0||age>0.8)return;for(let i=0;i<9;i++){const a=i/9*6.283,k=age/0.8,r=s*(0.3+2.2*(1-(1-k)*(1-k)));prop('puff'+key+i,()=>{const m=new THREE.Mesh(new THREE.SphereGeometry(0.42,8,6),(puffMats[col]||(puffMats[col]=new THREE.MeshLambertMaterial({color:col,transparent:true,opacity:0.8}))));return m},x+Math.cos(a)*r,y+Math.abs(Math.sin(a*2))*k*0.8,z+Math.sin(a)*r*0.6,s*(1-k)*1.2)}}
const LEAF=['#48ad4c','#2e8b3d','#77dd4a','#5cbf3a'];
function leaves(t,n,cx,cy,cz,spread,speed=1.6,key=''){for(let i=0;i<n;i++){const y=cy+rnd(i+1)*3-t*speed*(0.7+rnd(i+2)*0.6);if(y<0.12)continue;prop('lf'+key+i,()=>{const m=new THREE.Mesh(new THREE.SphereGeometry(0.24,8,5),mat(LEAF[i%4]));m.scale.set(1.5,0.18,0.8);const g=grp();g.add(m);return g},cx+(rnd(i+3)-.5)*spread+Math.sin(t*2+i)*0.5,y,cz+(rnd(i+4)-.5)*spread*0.5,1,Math.sin(t*3+i)*0.8,t*2+i,Math.cos(t*2.4+i)*0.7)}}
function motes(t,n,col,cx,cy,cz){for(let i=0;i<n;i++)prop('mote'+col+i,()=>new THREE.Mesh(new THREE.SphereGeometry(0.035,6,4),basic(col,{transparent:true,opacity:0.7})),cx+(rnd(i)-.5)*9+Math.sin(t*0.5+i)*0.4,cy+((rnd(i+7)*6+t*0.25)%6)-3,cz+(rnd(i+3)-.5)*3,0.6+rnd(i+5))}

/* Milo's jungle: vines now grow along their own stems */
const PARTS=[ // key, maker, x,y,z, scale, ry
 ['v1',()=>PLANT.vine(4.5,true,1),-0.5,0,0.1,1,0],['v2',()=>PLANT.vine(3.8,true,4),0.6,0,0,1,0],['v3',()=>PLANT.vine(5.5,false,2),0,0,-0.4,1,0],
 ['dog',plant('dogbush'),-0.5,1.2,0.3,0.85,0.2],['sun',plant('sunflower'),1.05,2.3,1,0.8,-0.1],['tr',plant('tree'),0,3.2,-1,0.8,0],['fn',plant('fern',9),0,0.1,0,1.2,0]];
function jungle(c,g,k=1,t=T){PARTS.forEach((p,i)=>{if(g[i]>0){const vine=i<3;const o=wear(c,p[0],p[1],vine?p[5]*k*Math.min(1,0.4+g[i]):p[5]*pop(g[i])*k,p[2]*k,p[3]*k,p[4]*k,p[6]+Math.sin(t*1.3+i)*0.06);if(vine)o.userData.grow(g[i],t)}})}
const house=()=>{const g=grp();const W2='#f6d7a8';box(g,W2,9,6,0.4,0,3,-2.5);box(g,W2,0.4,6,5,-4.5,3,0);box(g,W2,0.4,6,5,4.5,3,0);box(g,W2,2.4,6,0.4,-3.3,3,2.5);box(g,W2,2.4,6,0.4,3.3,3,2.5);box(g,W2,4.2,1.2,0.4,0,5.4,2.5);box(g,W2,4.2,1,0.4,0,0.5,2.5);
 [-3.3,3.3].forEach(x=>{box(g,'#fdf3e0',1.6,2,0.14,x,3.2,2.72,0.05);box(g,emissive('#ffe9a8',1.7),1.3,1.7,0.1,x,3.2,2.8);box(g,'#fdf3e0',0.1,1.7,0.1,x,3.2,2.86);box(g,'#fdf3e0',1.3,0.1,0.1,x,3.2,2.86);box(g,'#c8564b',1.9,0.3,0.6,x,1.95,2.95,0.08);[-0.5,0,0.5].forEach(dx=>ball(g,'#ff8fb3',0.18,x+dx,2.2,3.05))});
 box(g,'#cbbba0',9.6,0.6,5.6,0,0.1,0);return bake(g)};
function roof(u){for(let i=0;i<14;i++){const side=i<7?-1:1,j=i%7;const k=ease(u);const x=side*2.4+side*k*(3+rnd(i)*6),y=7.2+Math.sin(k*3.14)*4*rnd(i+3)-k*k*7*(rnd(i+7)),z=-2+j*0.75+(rnd(i+9)-.5)*k*7;
  prop('roof'+i,()=>{const g=grp();box(g,i%2?'#c4503f':'#b4473a',5.2,0.35,0.76,0,0,0,0.08);return g},x,y,z,1,k*rnd(i)*7,k*rnd(i+4)*2,-side*0.48+k*side*rnd(i+2)*5)}}
function fallen(u){PARTS.forEach((p,i)=>{const x=(i-3)*1.2,y0=5+p[3]*1.1+rnd(i)*2,fall=Math.max(0.1,y0-30*u*u),flat=fall<=0.11?1:0;
  const o=prop('f'+p[0],p[1],x,fall,3.2+rnd(i+4)*2.6,p[5]*0.72,flat*(rnd(i)-.5),rnd(i+1)*6,(flat?1.3:u*3)*(i%2?1:-1));if(o.userData.grow)o.userData.grow(1,0)})}
const ceramic=c=>surface(c,'ceramic');
const plateAt=(key,x,y,z,food=true)=>{if(y<2.75)prop('pshadow'+key,()=>{const g=grp();S.decal(g,0,0,0,2.3,2.3);return g},x,2.595,z);return prop('plate'+key+food,()=>{const g=grp();S.plate(g,0,0,food).position.y=0;return bake(g)},x,y,z)};

/* ---------- camera ---------- */
const SIZE=W/1080;
function look(tx,ty,tz,d,ax=0,h=0.3,fov=40){cam.fov=fov;const hx=Math.sin(T*1.31)*0.035+Math.sin(T*2.77)*0.012,hy=Math.sin(T*1.87)*0.025;cam.position.set(tx+ax+hx,ty+h+hy,tz+d);cam.lookAt(tx+hx*0.4,ty+hy*0.4,tz);LT.set(tx,ty,tz);post.U.focus.value=LD=Math.hypot(ax,h,d)}
const dolly=(A,B,k)=>{const a=A.map((v,i)=>lerp(v,B[i],ease(k)));look(...a)}; // [tx,ty,tz,d,ax,h,fov]
const shake=(a)=>{if(a<=0)return;const n=Math.floor(T*30);cam.position.x+=(rnd(n)-.5)*a;cam.position.y+=(rnd(n+5)-.5)*a};
const skies={};const sky=(a,b,cl=true)=>scene.background=skies[a+b]||(skies[a+b]=S.skyTex(a,b,cl));
/* key light comes from the side the location's window or sky is on; the rim is that window from behind */
const LOC={street:[[11,20,14],[-12,12,-8],1],yard:[[11,20,14],[-12,12,-8],1],grandma:[[-9,15,14],[-10,9,-8],1],bedroom:[[10,16,13],[11,9,-8],1.03],
 school:[[-8,18,15],[10,13,-7],1.02],court:[[-9,16,15],[9,11,-8],1.3],classroom:[[-10,15,13],[10,9,-8],1.16],dining:[[-7,17,12],[-11,10,-8],1.04]};
const keyOff=new THREE.Vector3(9,20,16),LT=new THREE.Vector3();let LD=14,locExpo=1;
function fitShadow(){const half=clamp(Math.ceil(LD*0.5/1.5)*1.5,7.5,18),g=half/48,sn=v=>Math.round(v/g)*g;sun.target.position.set(sn(LT.x),sn(LT.y),sn(LT.z));sun.position.copy(sun.target.position).add(keyOff);
 const c=sun.shadow.camera;if(c.right!==half){c.left=c.bottom=-half;c.right=c.top=half;c.updateProjectionMatrix()}}
function show(n,light){for(const k in sets)sets[k].visible=k===n;rig(light||{grandma:'warm',dining:'night',school:'stage',court:'warm'}[n]||'day');
 if(n==='street'||n==='yard')light==='sunset'?sky('#6a5fb0','#ffb071'):sky('#5cb6ff','#d9f2ff');else scene.background=skies.room||(skies.room=S.skyTex('#241c30','#3a2e44',false));
 const L=LOC[n];keyOff.set(...L[0]);rim.position.set(...L[1]);rim.intensity*=1.2;locExpo=L[2];if(n==='court'||n==='classroom'){hemi.intensity*=1.25}
  lampL.intensity=0;if(n==='dining'){lampL.position.set(0,8.2,2);lampL.intensity=light==='sad'?7:7.5}
  const out=n==='street'||n==='yard';scene.environment=out?ENV.out:ENV.in;scene.environmentIntensity=out?0.45:light==='sad'?0.36:0.34;
  scene.add(sun.target);const lamp={dining:[0,8.9,0.6],grandma:[-0.8,9.1,0]}[n];spot.intensity=lamp?(n==='grandma'?26:light==='sad'?13:19):0;spot.shadow.autoUpdate=!!lamp;if(lamp){spot.position.set(...lamp);spot.target.position.set(lamp[0],0,lamp[2]+0.5)}
  const sunsetty=light==='sunset';post.U.fog.value.set(out?22:24,out?75:80,out?(n==='yard'?0.42:0.5):0.14);post.U.fogCol.value.set(sunsetty?'#d9907a':out?'#a9d2f5':light==='sad'?'#8c8fb8':'#e8cfc0');
  post.U.bloom.value=light==='dream'?0.75:out?0.32:0.42;post.U.expo.value=(out?0.98:1.02)*locExpo}
const ch=k=>C[k].reset();
const r=(u,a,b)=>clamp((u-a)/(b-a));
const head=c=>V(c.root.position.x,c.root.position.y+c.body.position.y+4.85,c.root.position.z);
const handPos=(c,i)=>{c.root.updateWorldMatrix(true,true);return c.elbows[i].localToWorld(V(0,-0.85,0.05))};
/* a spoken line: the mouth moves only while the quoted words are being narrated */
const said=(c,t,sp,text,quote)=>{const n=text.split(/\s+/).length,q=quote.split(/\s+/).length;return c.say(t,quote,sp*(n-q)/n,sp*1.02)};

/* ---------- crowd ---------- */
const KINDS=['daisy','cactus','fern','banana','tree','daisy'];
const KS={daisy:0.9,cactus:0.9,fern:0.8,banana:0.5,tree:0.45};
function crowd(t,pos,face='smile',act,focus){return pos.map((p,i)=>{const c=ch('x'+i).at(p[0],p[3]||0,p[1],p[2]||0);c.mood(face);c.body.position.x=Math.sin(t*1.4+i*2)*0.05;c.lean(0,Math.sin(t*1.2+i)*0.025);
  if(focus)c.look(focus,0.9);
  if(act==='clap'){const a=Math.abs(Math.sin(t*10+i*1.3));c.hand(0,[-0.12-a*0.45,1.6,1.35]).hand(1,[0.12+a*0.45,1.6,1.35]);c.body.position.y=Math.abs(Math.sin(t*5+i))*0.12}
  else if(act==='chat'){if(i%3===0)c.pose('explain',0.6+0.4*Math.sin(t*4+i),1);if(i%3===1)c.pose('chin',1,0);if(i%3===2)c.pose('hips')}
  else if(act==='cheeks')c.pose('cheeks',ease(t*3-i*0.15));
  wear('x'+i,KINDS[i],crown[KINDS[i]],KS[KINDS[i]]);return c})}

/* ---------- the story: [narration, extra seconds, draw(t,u,duration,spoken)] ---------- */
const beats=[
['In this world, every lie you tell',0.1,(t,u,d,sp)=>{show('street');
  const a=ch('x0').at(-0.2,0,2,0.1),b=ch('x1').at(3.1,0,1.2,-0.85);a.look(head(b),0.5);b.look(head(a));
  if(u<0.58){a.mood('smile','smug',r(u,0.15,0.45));a.pose('chest',ease(t*4),1).pose('explain',0.7,0);b.mood('smile','happy',r(u,0.3,0.5)).pose('cheeks',r(u,0.3,0.5),0);
    dolly([1.4,4.3,1.6,15,-1.5,1],[0.8,4.6,1.8,13,-0.8,0.8],u/0.58)}
  else{const k=r(u,0.58,0.8);a.mood('smile','shock',r(u,0.58,0.66)).gaze(0,-ease(k)).jolt(t-d*0.6);a.head.rotation.x-=0.15*k;a.pose('open',r(u,0.62,0.8));b.mood('surprise').gaze(-0.5,-0.7);
    wear('x0','daisy',crown.daisy,pop(k)*1.3);dolly([-0.2,5.5,2,9.5,0.8,0],[-0.2,5.7,2,8.6,0.5,-0.2],r(u,0.58,1))}
  bursts[0].set(t-d*0.6,-0.2,6.9,2.6)}],
['grows on your head as a plant.',0.2,(t,u,d)=>{show('street');
  const c=crowd(t,[[-2.4,3,0.35],[0,1.2],[2.4,3,-0.35],[-1.7,-1.2,0.15],[1.8,-1.4,-0.15],[0,4.8]],'smile','chat');c[1].mood('happy').pose('up',1,1);c[1].arms[1].rotation.z+=Math.sin(t*9)*0.25;c[0].look(head(c[1]));c[2].look(head(c[1]),0.7);c[5].mood('grin').pose('head',0.9,0);
  if(u<0.55)dolly([0,4.4,3,13,-4,0.2,42],[0,4.6,2,16,-1,1.5,42],u/0.55);else dolly([0,5,2,16,3,4,40],[0,5.4,1,23,0,6,40],r(u,0.55,1))}],
['And I am the only person who is completely bald.',0.6,(t,u,d)=>{show('street','joy');
  const k=r(u,0.05,0.4);const m=ch('milo').at(0,0,lerp(0,3,ease(k)));if(k<1&&k>0)m.walk(t,0.5,8);
  const c=crowd(t,[[-3,1.4,0.6],[-2.3,-1.4,0.3],[3,1.4,-0.6],[2.3,-1.4,-0.3],[-4.6,3.4,0.8],[4.6,3.4,-0.8]],'neutral',null,head(m));c.forEach((x,i)=>x.mood('neutral','surprise',r(u,0.2+i*0.02,0.4+i*0.02)));
  if(u<0.6){m.mood('smile');dolly([0,4.4,2,17,0,3],[0,4.9,3,11,0,0.9],u/0.6)}
  else{const s=r(u,0.6,0.75);m.mood('smile','smug',s).gaze(Math.sin(s*3)*0.3).nod(-0.04,0,0.09*ease(s)).pose('hips',ease(s));dolly([0,5,3,8.4,0.8,-0.2,38],[0,5.2,3,7,0.2,-0.3,38],r(u,0.6,1));sparkle(t,0.6,6,4.1);sparkle(t+1.4,-0.85,5.5,4,0.45,'b')}}],
["Say you love your grandma's soup,",0,(t,u,d)=>{show('grandma');
  const g=ch('grandma').at(-2.6,0,-1.15,0.55),c=ch('x1').at(1.2,0.1,-1.3,-0.1).sit();wear('grandma','fern',crown.fern,0.8);
  g.mood('hope','happy',r(u,0.7,0.9)).pose('clutch',1).look(head(c));g.lean(0.12);
  const up=ease(r(u,0.05,0.4));c.hand(1,[lerp(0.9,0.5,up),lerp(0.9,1.75,up),lerp(1.6,1.25,up)]);
  if(u<0.42)c.mood('neutral','nervous',r(u,0.25,0.4)).gaze(0,0.6);else if(u<0.68)c.mood('nervous').tweak({eo:0.45,c:-0.8,wv:1}).jolt(t-d*0.42);else c.mood('nervous','grin',r(u,0.68,0.8)).look(head(g),0.8);
  const h=handPos(c,1);prop('spoon',()=>{const s=grp();cyl(s,'#c9ced8',0.06,0.06,0.9,0,0.3,0,8);ball(s,surface('#c9ced8','steel'),0.2,0,0.78,0,1,1.3,0.5);ball(s,'#8bbf3f',0.14,0,0.8,0.08,1,1.2,0.4);return s},h.x,h.y,h.z,1,0.3,0,0.45);
  motes(t,14,'#fff2c8',0,5,2);if(u<0.42)dolly([-0.3,4.2,0,15,1.5,2.4],[0,4.3,-0.5,13,1,1.8],u/0.42);else dolly([1,4.6,-1.2,9,0.6,0.5],[1.1,4.8,-1.2,7.8,0.2,0.3],r(u,0.42,1))}],
['and pop, a daisy.',0.3,(t,u,d)=>{show('grandma');
  const g=ch('grandma').at(-2.6,0,-1.15,0.55),c=ch('x1').at(1.2,0.1,-1.3,-0.1).sit();wear('grandma','fern',crown.fern,0.8);g.look(head(c));
  const k=r(u,0.18,0.5);c.mood('grin','shock',r(u,0.18,0.3)).gaze(0,-ease(k)).jolt(t-d*0.2).pose('table');if(u>0.18)wear('x1','daisy',crown.daisy,pop(k)*1.35);
  g.mood('happy','hurt',r(u,0.45,0.75)).pose('clutch').slump(r(u,0.55,0.85));bursts[0].set(t-d*0.2,1.2,6.6,-0.9);
  if(u<0.6)dolly([1.2,5.1,-1.3,9.5,-0.8,0],[1.2,5.4,-1.3,8.5,-0.4,-0.3],u/0.6);else dolly([-2.2,4.7,-1.1,9,2,0.4],[-2.4,4.6,-1.1,7.6,1.6,0.3],r(u,0.6,1))}],
['Say you did your homework, pop, a cactus.',0.3,(t,u,d)=>{show('bedroom');
  const c=ch('x3').at(1.5,0.1,-1.15).sit();
  if(u<0.22){c.mood('nervous').gaze(0,0.9).nod(0.25).pose('table');look(1.1,2.9,0.3,9,-1.5,3.2)}
  else{if(u<0.62){c.mood('nervous','grin',r(u,0.22,0.34)).say(t,'did your homework',d*0.28,d*0.55).pose('chest',ease(r(u,0.24,0.36)),1).pose('table',1,0);c.nod(0,0,0.08)}
    else{const k=r(u,0.62,0.82);c.mood('grin','shock',r(u,0.62,0.68)).gaze(0,-ease(k)).jolt(t-d*0.63).pose('cheeks',ease(k));wear('x3','cactus',crown.cactus,pop(k)*1.2)}
    if(u<0.62)dolly([1.5,4.4,-1,11,-2.4,1.2],[1.5,4.6,-1,9.5,-1.6,0.9],r(u,0.22,0.62));else dolly([1.5,5.4,-1,9.5,1.4,0],[1.5,5.6,-1,10.5,0.8,-0.2],r(u,0.62,1))}
  bursts[0].set(t-d*0.62,1.5,6.5,-0.7)}],
['My dentist has a whole banana tree.',0.3,(t,u,d)=>{show('street');
  const c=ch('dentist').at(0,0,2);c.mood('happy');c.hand(1,[2.3+Math.sin(t*9)*0.3,3.2,0.4]);c.pose('hips',1,0).nod(0,0,-0.06);wear('dentist','banana',crown.banana,0.95,0,0,0,0,Math.sin(t*2.6)*0.05);
  crowd(t,[[-4.2,4.5,2.5],[4.3,-0.5,-0.9]],'surprise',null,V(0,8,2));
  if(u<0.45)dolly([0,4.4,2,9,1.4,0.4],[0,4.8,2,10,1.2,0.5],u/0.45);else dolly([0,5,2,11,2.5,0],[0,6.9,2,19,3.5,-3.2],r(u,0.45,0.95))}],
["Our mayor can't fit through doors.",0.3,(t,u,d)=>{show('street');
  const hit=r(u,0.45,0.66);const c=ch('mayor').at(-8,0,u<0.45?lerp(1,-3.6,ease(u/0.45)):-3.6+hit*2.2*Math.sin(hit*1.57),Math.PI);
  if(u<0.45){c.mood('happy').walk(t,0.6,8).pose('back');}else if(u<0.68){c.root.rotation.y=Math.PI*(1-ease(r(u,0.5,0.66)));c.mood('shock').jolt(t-d*0.45);c.lean(-0.3*Math.sin(hit*3.14));c.pose('head',ease(hit))}
  else{c.root.rotation.y=0;c.mood('shock','angry',r(u,0.68,0.78)).pose('hips').nod(0.05,Math.sin(t*9)*0.12*r(u,0.8,0.9))}
  wear('mayor','tree',crown.tree,1.05,0,0,0,0,u>0.45?Math.sin((u-0.45)*40)*0.12*Math.max(0,1-(u-0.45)*3):0);
  bursts[0].set((u-0.45)*d,-8,6.5,-4.2);leaves((u-0.45)*d,14,-8,6,-3.6,3,3);
  if(u<0.68){dolly([-8,4.8,-2,19,8,2],[-8,5.6,-3,17,6,1],u/0.68);shake(u>0.45&&u<0.58?0.35:0)}else dolly([-8,5.2,-1.4,11,1.5,-0.6],[-8,5.3,-1.4,9.5,0.8,-0.8],r(u,0.68,1))}],
["So everybody thinks I'm the most honest kid alive.",0.1,(t,u,d)=>{show('school');
  const m=ch('milo').at(0,1,-3);m.mood('calm','happy',r(u,0.3,0.4)).hand(1,[2.0+Math.sin(t*7)*0.3,3.1,0.5],ease(r(u,0.05,0.25))).pose('chest',ease(r(u,0.15,0.4)),0).nod(0.06*Math.sin(t*3),0,0.08);
  crowd(t,[[-4,1.5,2.8],[-1.9,2.8,3.05],[1.9,2.8,-3.05],[4,1.5,-2.8],[-3,4.8,3.05],[3,4.8,-3.05]],'happy','clap');motes(t,18,'#fff2b0',0,6,0);
  if(u<0.55)dolly([0,4.6,-1,14.5,-3,7.6],[0,5,-2.5,13,-1,4.2],u/0.55);else dolly([0,4.8,-2,14,1,4.8,40],[0,5,-2.5,11.5,0.4,4,40],r(u,0.55,1))}],
['They gave me a medal.',0.3,(t,u,d)=>{show('school');
  const m=ch('milo').at(0,1,-3),h=ch('teacher').at(-2.1,1,-2.5,1.15);const put=ease(r(u,0.05,0.45));
  h.mood('happy').look(head(m),0.8);h.hand(1,[lerp(1.4,0.55,put),lerp(1.0,1.75,put),lerp(0.6,1.7,put)],u<0.6?1:1-r(u,0.6,0.8)).hand(0,[-0.3,1.7,1.5],u<0.6?put:1-r(u,0.6,0.8));h.lean(0.12*put);
  if(u>0.42)m.medal.visible=true;else{const p=handPos(h,1);prop('medal',()=>{const g=grp();box(g,'#2b6fd6',0.5,0.14,0.05,0,0.5,0,0.02);cyl(g,'#ffc928',0.36,0.36,0.1,0,0,0,24).rotation.x=1.5708;return g},p.x,p.y-0.2,p.z+0.2)}
  if(u<0.62){m.mood('smile','surprise',r(u,0.3,0.45)).gaze(u>0.42?0:-0.7,u>0.42?1:0).nod(u>0.42?0.18*r(u,0.42,0.55):0,-0.2*(1-put));dolly([-0.6,4.7,-2.8,12,2,0.8],[-0.3,4.6,-2.9,9,1,0.5],u/0.62)}
  else{m.mood('surprise','happy',r(u,0.62,0.72)).pose('hips');h.pose('clutch',r(u,0.7,0.9));dolly([0,4.5,-2.9,6.4,-0.6,0.2,38],[0,4.8,-2.9,7.6,0,0,38],r(u,0.62,1));sparkle(t,0.5,4.1,-2.1)}
  motes(t,14,'#fff2b0',0,6,-1)}],
['They made me the school judge.',0.3,(t,u,d)=>{show('court');
  const m=ch('milo').at(0,2,-3.4);m.medal.visible=true;const cyc=(t*1.35)%1,hit=cyc<0.7?ease(cyc/0.7):1-ease((cyc-0.7)/0.3)*1;const up=cyc<0.7?ease(cyc/0.7):Math.max(0,1-(cyc-0.7)/0.12);
  m.hand(1,[1.3,0.75+up*1.6,1.35-up*0.3]).pose('table',1,0).mood('smug').nod(-0.08,Math.sin(t*1.8)*0.18);if(cyc>0.82&&cyc<0.95)m.torso.rotation.x+=0.08;
  const p=handPos(m,1);prop('gavel',()=>{const g=grp();cyl(g,'#d9a066',0.11,0.11,1.1,0,0.35,0,8);cyl(g,'#c98a4a',0.32,0.32,0.95,0,0.95,0,16).rotation.z=1.5708;return g},p.x,p.y,p.z,1,0.25+(1-up)*1.2,0,0);
  prop('block',()=>{const g=grp();cyl(g,'#5f3822',0.5,0.55,0.2,0,0,0,20);return g},1.3,4.65,-1.3);
  const k=ch('x4').at(-2.4,0,2.5,Math.PI-0.55);k.mood('nervous').pose('fidget',1).look(head(m),0.6);k.body.position.x=Math.sin(t*5)*0.07;wear('x4','fern',crown.fern,0.95,0,0,0,0,cyc>0.82?0.1:0);if(cyc>0.82&&cyc<0.99){shake(0.08);k.jolt((cyc-0.82)*1.5)}
  if(u<0.55)dolly([-0.4,4.5,-1.5,18,3.5,2.6],[-0.4,4.6,-2,15,2,2],u/0.55);else dolly([0,5.8,-3.4,11,1.6,-1.2],[0,6,-3.4,9.5,1,-1.4],r(u,0.55,1))}],
['The truth is, I lie all day long.',0.5,(t,u,d)=>{show('court',u>0.3?'sad':'warm');
  const m=ch('milo').at(0,2,-3.4);m.medal.visible=true;m.pose('table');const k=r(u,0.3,0.55);
  m.mood('calm','smug',r(u,0.22,0.5)).gaze(u<0.45?Math.sin(u*14)*0.9:0).nod(0.1*ease(k),0,-0.11*ease(k)).lean(0.1*ease(r(u,0.5,0.9)));if(u>0.3&&u<0.45)m.tweak({eo:1});
  if(u>0.72)m.hand(1,[0.5,2.15,1.25],ease(r(u,0.72,0.85))).tweak({c:0.9,by:0.3+Math.sin(t*9)*0.2});
  dolly([0,6,-3.4,12,0,0.4],[0,6.8,-3.4,6.2,0,-0.5],u*1.1)}],
['The plant only grows if you know you\'re lying.',0.2,(t,u,d)=>{show('classroom');
  const c=ch('milo').at(0,0,2);const tap=Math.abs(Math.sin(t*6));c.hand(1,[1.05+tap*0.18,3.0,0.65]).pose('hips',0.8,0);
  const ph=(u*2.6)%1;const on=u>0.3;c.mood('flat','suspicious',r(u,0.2,0.4)).gaze(on?0:0.2,on?-1:0).nod(on?-0.1:0,0,0.07);
  wear('milo','ghost',()=>{const g=PLANT.sprout();g.traverse(o=>{if(o.isMesh){o.material=o.material.clone();o.material.transparent=true;o.material.opacity=0.45;o.castShadow=false}});return g},on?pop(ph*2)*1.15:0);
  if(u<0.5)dolly([0,5,2,11,-2,0.6],[0,5.3,2,9,-0.8,0.3],u/0.5);else dolly([0,5.7,2,8,1.6,-0.3],[0,5.9,2,7,0.8,-0.6],r(u,0.5,1))}],
['So before I say anything, I make myself believe it.',0.3,(t,u,d)=>{show('classroom','dream');
  const c=ch('milo').at(0,0,2);const k=ease(r(u,0.05,0.3));c.hand(0,[-1.02,3.0,0.55],k).hand(1,[1.02,3.0,0.55],k);const open=r(u,0.78,0.86);
  c.mood('neutral','calm',r(u,0.05,0.2));if(u>0.3&&u<0.75)c.tweak({ba:0.6,c:-0.1,bl:0}).nod(Math.sin(t*5)*0.04,Math.sin(t*2.2)*0.12,Math.sin(t*3)*0.09);if(open>0)c.mood('calm','hope',open).blinkOff();
  
  for(let i=0;i<3;i++){const q=(t*0.55+i/3)%1;prop('ring'+i,()=>new THREE.Mesh(new THREE.TorusGeometry(1,0.055,8,48),new THREE.MeshBasicMaterial({color:new THREE.Color(['#c59bff','#7ee0ff','#ffffff'][i]).multiplyScalar(2.2),transparent:true,opacity:0.8})),0,4.9,1.0,0.9+q*3.2,0,0,t)}
  motes(t,26,'#d8c4ff',0,5,2);if(open>0){sparkle(t,0.75,5.2,3.2,0.5);sparkle(t,-0.75,5.2,3.2,0.5,'b')}
  if(u<0.75)dolly([0,4.8,2,12,-3,0.4],[0,4.9,2,8.5,2,0.4],u/0.75);else dolly([0,4.95,2,6.4,0,0,38],[0,4.95,2,5.8,0,0,38],r(u,0.75,1))}],
["I didn't eat the cake.",0.3,(t,u,d,sp)=>{show('dining');
  const m=ch('milo').at(0,0.1,-1.65).sit();frost.visible=true;plateAt('a',0.2,2.65,-0.1,false);
  if(u<0.26){m.mood('grin').gaze(0,1).nod(0.2).pose('table').hand(1,[0.3,2.2,1.15],1);look(0.1,3.0,-0.2,7.5,-0.5,3.6)}
  else{m.say(t,"I didn't eat the cake",d*0.28,sp).mood('happy').tweak({happy:0,mo:0.05,es:1.18,pu:1.2,by:0.8,c:0.7});const k=ease(r(u,0.3,0.5));m.pose('table').pose('shrug',k);m.nod(0,Math.sin(t*3)*0.1,0.09*k);dolly([0,4.5,-1.4,11,1.8,1.2],[0,4.8,-1.5,8.6,0.8,0.9],r(u,0.26,1))}}],
['A burglar did.',0.3,(t,u,d)=>{show('dining','sad');
  const stop=u>0.45&&u<0.72;const px=u<0.45?lerp(-5,0,u/0.45):u<0.72?0:lerp(0,4.5,(u-0.72)/0.28);
  const b=ch('burglar').at(px,0,4.4,stop?lerp(1.57,0,ease(r(u,0.45,0.55))):1.57);mask.visible=beanie.visible=true;mask.position.y=0;
  if(!stop){b.walk(t,0.9,11);b.torso.rotation.x=0.28;b.body.position.y+=Math.abs(Math.sin(t*11))*0.2}else b.mood('shock').tweak({mo:0}).nod(0,0,0.12);
  b.pose('hold');b.root.updateWorldMatrix(true,true);const c=b.torso.localToWorld(V(0,1.15,1.8));prop('cake',()=>{const g=grp();S.cake(g);return bake(g)},c.x,c.y,c.z,0.7);
  puff('bg',t-d*0.72,0.4,0.2,4.4,0.6);dolly([px*0.5,3,4.4,13,0,2.2],[px*0.6,2.9,4.4,11,0,1.6],u);}],
['A small burglar, with frosting on his shirt,',0,(t,u,d)=>{show('dining','sad');
  const b=ch('burglar').at(0,0,4.4);mask.visible=beanie.visible=true;mask.position.y=0;b.mood('smug').pose('hips').nod(-0.08,Math.sin(t*2)*0.15);
  if(u>0.55){const k=ease(r(u,0.55,0.75));b.hand(1,[lerp(1.05,0.4,k),lerp(0.25,1.0,k),lerp(0.3,0.9,k)])}if(u>0.78)b.hand(1,[0.25,2.3,1.1],ease(r(u,0.78,0.9))).mood('calm');
  dolly([0,1.1,4.4,7.5,0,0.5],[0,2.7,4.4,7.2,0,0.3],u/0.7)}],
['wearing my face.',0.5,(t,u,d)=>{show('dining','sad');
  const b=ch('burglar').at(0,0,4.4);const lift=ease(r(u,0.28,0.52));mask.visible=beanie.visible=true;mask.position.y=lift*0.5;b.hand(1,[0.75,3.0+lift*0.25,0.9],u<0.65?ease(r(u,0.15,0.3)):1-r(u,0.65,0.8));
  b.mood('flat','grin',r(u,0.55,0.7)).nod(-0.03,0,0.1*r(u,0.6,0.8));dolly([0,3.3,4.4,6.6,0,0.2],[0,3.35,4.4,4.5,0,0],u)}],
['No leaf. Easy.',0.5,(t,u,d)=>{show('dining');
  const m=ch('milo').at(0,0,4.4);
  if(u<0.45){m.mood('nervous','neutral',r(u,0.2,0.4)).tweak({sw:0,wv:0}).gaze(Math.sin(t*7)*0.4,-1).hand(1,[0.55,3.95,0.45],ease(r(u,0.05,0.25))).nod(-0.08)}
  else{m.mood('neutral','smug',r(u,0.45,0.6));const br=Math.sin(t*12)*0.25;m.hand(1,[-0.7+br,1.75,0.9],ease(r(u,0.5,0.62))).pose('hips',ease(r(u,0.5,0.62)),0).nod(-0.05,0,-0.1*ease(r(u,0.55,0.7)));sparkle(t,0.6,6,5.4)}
  dolly([0,5.2,4.4,9,0,0.2],[0,5,4.4,7.4,0.6,0.1],u)}],
['Soon I was unstoppable.',0.2,(t,u,d)=>{show('street','joy');
  const z=lerp(-1,6,u);const m=ch('milo').at(0,0,z);m.walk(t,0.55,7.5).mood('smug').nod(-0.12,Math.sin(t*3.75)*0.12,0.05);m.torso.rotation.z=Math.sin(t*7.5)*0.06;
  crowd(t,[[-3.6,1,0.6],[3.6,2,-0.6],[-4,5,0.9],[4,6,-0.9],[-3,-2,0.3],[3,-2,-0.3]],'shock','cheeks',V(0,4.8,z));
  for(let i=0;i<4;i++){const q=(t*1.3+i/4)%1;sparkle(t*2+i,(i%2?1:-1)*(1.6+q),3+i*0.8,z+0.3,0.4,'w'+i)}
  look(0,3.7,z,u<0.55?13:9.5,u<0.55?-1.5:0.8,u<0.55?-1.8:-1.2,46)}],
['I told my teacher my dog ate my homework.',0.1,(t,u,d,sp)=>{show('classroom');
  const h=ch('teacher').at(2.2,0,0.7,-0.75),m=ch('milo').at(-1.5,0,2,0.75);wear('teacher','cactus',crown.cactus,0.8);
  m.mood('sad').say(t,'my dog ate my homework',sp*0.45,sp*1.02).hand(1,[0.7,1.3,1.4]).hand(0,[-0.3,1.3,1.35]).look(head(h),0.7);m.tweak({es:1.15,pu:1.2});
  h.look(head(m));h.mood('suspicious','sad',r(u,0.7,0.85));if(u<0.7)h.pose('hips',1,0).hand(1,[0.2,2.1,1.0]);else h.pose('chest',ease(r(u,0.7,0.85))).nod(0.08,0,0.12);
  const p=handPos(m,1);prop('torn',()=>{const g=grp();box(g,surface('#fffdf5','paper'),0.9,1.1,0.05,0,0,0,0.02);for(let i=0;i<3;i++)box(g,'#4a90d9',0.6,0.06,0.02,0,0.25-i*0.22,0.04);for(let i=0;i<5;i++)ball(g,'#5a4634',0.11+rnd(i)*0.08,0.4,-0.5+i*0.24,0,0.8,1,0.4);return g},p.x-0.2,p.y+0.25,p.z+0.2,1,0,0.6,0.1);
  if(u<0.45)dolly([0.3,4.3,1,17,-2.5,2],[0.2,4.3,1,15,-1.5,1.5],u/0.45);else if(u<0.7)dolly([-1.4,4.5,2,9,2.6,0.4],[-1.4,4.6,2,8,2.2,0.3],r(u,0.45,0.7));else dolly([2.1,4.9,0.7,8.4,-2.4,0.4],[2.1,5,0.7,7.2,-2,0.3],r(u,0.7,1))}],
["I don't have a dog.",0.5,(t,u,d)=>{show('classroom');
  const m=ch('milo').at(0,0,2);m.mood('flat').blinkOff();if(u>0.55&&u<0.68)m.tweak({eo:Math.abs(u-0.615)/0.065});m.tweak({c:-0.05*r(u,0.7,0.8),as:r(u,0.7,0.8)});
  dolly([0,4.9,2,8,0,0],[0,4.95,2,5.6,0,0],ease(u*2.4))}],
['I cried about him for three days.',0.3,(t,u,d)=>{const day=Math.min(2,Math.floor(u*3));show('bedroom',['warm','sad','sunset'][day]);
  const m=ch('milo').at(-6,0.05,-1.9).sit();m.mood('cry');const sob=Math.abs(Math.sin(t*9));m.torso.scale.y=1+sob*0.035;m.slump(0.4);
  if(day===0){m.hand(0,[-0.55,2.75,1.05]).hand(1,[0.55,2.75,1.05]);m.nod(0,Math.sin(t*5)*0.15)}
  if(day===1){m.hand(0,[-0.3,1.0,1.1]).hand(1,[0.3,1.0,1.1]);m.nod(-0.45,0,Math.sin(t*4)*0.1).tweak({mo:0.95,mw:1.2,rd:0.3});prop('pillow',()=>{const g=grp();box(g,surface('#ffffff','linen'),1.6,1.2,0.6,0,0,0,0.28);return g},-6,3.0+sob*0.05,-0.6,1,-0.1,0,0.08)}
  if(day===2){m.nod(0.15,0,0.3).hand(1,[0.6+Math.sin(t*6)*0.25,2.75,1.05]).hand(0,[-0.6,0.5,0.9]).tweak({mo:0.25});for(let i=0;i<9;i++)prop('tissue'+i,()=>ball(null,surface('#ffffff','paper'),0.28,0,0,0,1,0.8,1),-7.8+rnd(i)*4,1.65+(i>5?-1.4:0),i>5?-0.6:-2.6+rnd(i+3))}
  for(let i=0;i<10;i++){const q=(t*1.4+i/10)%1,s=i%2?1:-1;prop('drop'+i,()=>ball(null,'#6cc6ff',0.13,0,0,0,1,1.5,1),-6+s*(0.8+q*1.8),5+Math.sin(q*3.14)*0.7-q*2,-1.2)}
  look(-6,4.1,-1.9,[12,8.5,10.5][day]-r(u*3,day,day+1)*0.8,[2.5,-1.8,0.8][day],[1.6,0.4,2.4][day])}],
['I named him Biscuit.',0.4,(t,u,d)=>{show('bedroom','sunset');
  const m=ch('milo').at(0,0,4.6);const hug=ease(r(u,0.55,0.75));m.hand(0,[lerp(-0.85,-0.5,hug),lerp(1.3,1.55,hug),lerp(1.35,0.8,hug)]).hand(1,[lerp(0.85,0.5,hug),lerp(1.3,1.55,hug),lerp(1.35,0.8,hug)]);
  m.mood('teary','smile',r(u,0.2,0.4));if(u<0.55)m.gaze(0,u>0.15?0.9:0).nod(0.18*r(u,0.1,0.25));else m.mood('smile','calm',r(u,0.55,0.7)).tweak({tr:0.9,ba:-0.8}).nod(0.1,0,0.2*hug);
  prop('frame',()=>{const g=grp();box(g,'#c99a55',1.9,1.9,0.15,0,0,0,0.05);const p=new THREE.Mesh(new THREE.PlaneGeometry(1.6,1.6),new THREE.MeshBasicMaterial({map:tex(256,256,c=>{c.fillStyle='#bfe6ff';c.fillRect(0,0,256,256);const o=(x,y,rx,ry,f)=>{c.fillStyle=f;c.beginPath();c.ellipse(x,y,rx,ry,0,0,7);c.fill()};o(128,140,72,66,'#d9954f');o(56,120,26,54,'#8a5a2b');o(200,120,26,54,'#8a5a2b');o(128,172,40,30,'#f6dcb4');o(102,122,11,14,'#222');o(154,122,11,14,'#222');o(106,117,4,4,'#fff');o(158,117,4,4,'#fff');o(128,158,16,12,'#222');o(128,196,13,18,'#ff6f8b')})}));p.position.z=0.09;g.add(p);return g},0,lerp(3.15,3.4,hug),4.6+lerp(1.75,1.2,hug),0.92,-0.12,0,0.12*hug);
  dolly([0,4.2,4.6,10,-1,1],[0,4.5,4.6,7.8,0.6,0.6],u)}],
['I told my best friend Tess I never liked her anyway.',0.4,(t,u,d,sp)=>{show('yard');
  const s=ch('tess').at(1.5,0.2,0.1,-0.45).sit(),m=ch('milo').at(-1.6,0,2,0.8);const hurt=r(u,0.66,0.78);
  s.mood('happy','surprise',r(u,0.55,0.65));if(hurt>0)s.mood('surprise','hurt',hurt);s.look(head(m),1-0.5*r(u,0.82,0.95));s.pose('lap');if(u<0.3)s.hand(0,[-2.0+Math.sin(t*9)*0.3,3.0,0.4]);s.slump(r(u,0.8,0.95));
  m.mood('smile','angry',r(u,0.2,0.4)).say(t,'I never liked her anyway',sp*0.5,sp).look(head(s),u<0.82?0.7:0);const k=ease(r(u,0.25,0.42));m.hand(0,[0.45,1.0,0.8],k).hand(1,[-0.45,1.25,0.95],k);if(u>0.82)m.nod(-0.05,-0.55*r(u,0.82,0.9));
  leaves(t,6,0,7,-4,12,0.7);
  if(u<0.45)dolly([0,3.9,1,16,-3,1.8],[0,4,1,14,-2,1.4],u/0.45);else if(u<0.66)dolly([-1.5,4.7,2,8.5,2.4,0.3],[-1.5,4.8,2,7.5,2,0.2],r(u,0.45,0.66));else dolly([1.5,4.6,0.1,9,-1.8,0.4],[1.5,4.7,0.1,5.8,-0.9,0.2],r(u,0.66,1))}],
['I believed that one so hard that I stopped sitting with her.',0.6,(t,u,d)=>{show('yard',u>0.6?'sunset':'day');
  const s=ch('tess').at(2.6,0.2,0.1).sit();s.mood('hurt','sad',r(u,0.5,0.7)).pose('lap');
  const w=r(u,0.02,0.62);const m=ch('milo').at(lerp(0.2,-6,w),0,2,-1.57);if(w<1){m.walk(t,0.5,8).mood('flat').nod(0.06)}else{m.root.rotation.y=lerp(-1.57,0.15,ease(r(u,0.62,0.7)));m.mood('flat').pose('lap',0.3).nod(0.08,-0.4*r(u,0.7,0.8))}
  if(u<0.72){s.look(head(m),0.9);dolly([0.5,3.7,0.5,15,0,3],[-1.7,3.6,0.5,25,0,5],u/0.72)}
  else{s.mood('sad','teary',r(u,0.8,0.95)).gaze(-0.9,0.5).nod(0.2,-0.35*ease(r(u,0.74,0.84)));s.hand(0,[-1.75,0.35,0.3],ease(r(u,0.82,0.95)));dolly([1.8,4.2,0.1,11,-2,1],[2,4.4,0.1,8,-1.6,0.6],r(u,0.72,1))}
  leaves(t,8,-2,7,-4,16,0.7)}],
['Then Dad moved out.',0.8,(t,u,d)=>{show('street','sunset');
  const a=ch('dad').at(lerp(-0.3,2.6,u),0,lerp(1,7,u),0.45);a.walk(t,0.32,5.5).mood('sad').nod(0.18);a.arms[1].rotation.set(0.05,0,0.18);a.elbows[1].rotation.set(0,0,0);
  const p=handPos(a,1);prop('case',()=>{const g=grp();box(g,surface('#8a4a2b','leather'),0.6,1.3,1.8,0,-0.65,0,0.16);box(g,'#c99a55',0.66,0.14,1.86,0,-0.45,0,0.05);box(g,'#222222',0.16,0.3,0.7,0,0.1,0,0.06);return g},p.x+0.1,p.y-0.1,p.z,1,0,0.45,0);
  const m=ch('milo').at(-2.2,0,-2,0.55);m.mood('neutral','sad',r(u,0.15,0.45)).look(head(a),0.9);m.hand(1,[1.3,1.6,1.3],u<0.75?ease(r(u,0.3,0.55)):1-ease(r(u,0.75,0.95)));
  leaves(t,12,0,8,3,14,1,'d');
  if(u<0.55)dolly([0,3.6,2,19,-4,3],[0.2,3.5,2,22,-4,3.4],u/0.55);else dolly([-2.2,4.7,-2,9.5,0.5,0.4],[-2.2,4.75,-2,7.5,0.3,0.2],r(u,0.55,1))}],
['Mom asked if I was okay, and I said,',0,(t,u,d)=>{show('dining');
  const o=ch('mom').at(-1.9,0,4.4,0.75),m=ch('milo').at(1.7,0,4.4,-0.55);wear('mom','fern',crown.fern,0.45);plateAt('b',0.0,2.65,-0.1);
  o.mood('sad').say(t,'if I was okay',0.15,d*0.55).look(head(m),0.6);o.lean(0.14*ease(r(u,0,0.3)));o.pose('clutch',ease(r(u,0.05,0.3)));o.nod(0,0,0.1);
  if(u<0.6){m.mood('neutral').gaze(0,0.5).nod(0.1);dolly([-1.2,4.7,4.4,11,3,0.5],[-1.6,4.8,4.4,9,3,0.4],u/0.6)}else{m.mood('sad','grin',r(u,0.66,0.82)).look(head(o),0.45*r(u,0.62,0.75));dolly([1.5,4.8,4.4,9,-3,0.4],[1.6,4.85,4.4,7.8,-2.8,0.3],r(u,0.6,1))}}],
["Dad's just on a work trip.",0.6,(t,u,d,sp)=>{show('dining');
  const m=ch('milo').at(1.0,0,4.4),o=ch('mom').at(-1.3,0,2.2,0.5);wear('mom','fern',crown.fern,0.5);
  o.mood('sad','teary',r(u,0.55,0.8)).look(head(m)).pose('clutch');
  m.say(t,"Dad's just on a work trip",0.05,sp*1.02).mood('grin').pose('explain',0.6+0.4*Math.sin(t*5),1).pose('hips',0.8,0).nod(0,Math.sin(t*3)*0.08,0.06);
  if(u>0.72)m.mood('grin','calm',r(u,0.72,0.82)).pose('hips');dolly([0.3,5,4.4,11,0.8,0.4],[0.5,5,4.4,9.6,1.2,0.3],u)}],
['No leaf. So I set his plate at dinner.',0.4,(t,u,d)=>{show('dining');
  if(u<0.28){const m=ch('milo').at(0,0,4.4);m.mood('neutral','smile',r(u,0.12,0.2)).gaze(0,-1).nod(-0.1).hand(1,[0.55,3.95,0.45],ease(u*12));dolly([0,5.4,4.4,7.6,0,0],[0,5.5,4.4,6.8,0,-0.1],u/0.28)}
  else{const w=r(u,0.28,0.68),set=ease(r(u,0.68,0.84));const m=ch('milo').at(lerp(-1.5,5.5,ease(w)),0,lerp(4.6,1.2,ease(r(w,0.45,1))),w<1?lerp(1.45,2.0,r(w,0.45,0.8)):lerp(2.0,-1.15,ease(r(u,0.66,0.78))));
    if(w<1)m.walk(t,0.45,8);m.mood('smile').tweak({by:0.3});m.lean(0.22*set);m.pose('hold');
    m.root.updateWorldMatrix(true,true);const c=m.torso.localToWorld(V(0,1.15,1.75));const px=lerp(c.x,3.5,set),py=lerp(c.y,2.66,set),pz=lerp(c.z,0.3,set);plateAt('dad',px,py,pz);
    if(u>0.86){m.pose('lap',ease(r(u,0.86,0.95)));m.head.rotation.y=0.35*r(u,0.86,0.95)}
    dolly([1,4,2,16,-3,3],[4,3.8,1,11.5,-3.5,3],r(u,0.28,0.95))}}],
['Every night. For a month.',0.7,(t,u,d)=>{const n=Math.floor(u*6);show('dining',n%2?'sad':'night');
  for(let i=0;i<=n+1;i++)plateAt('dad'+i,3.5+((i%3)-1)*0.9*(i?1:0),2.66+Math.floor(i/3)*0.02+i*0.015,0.2+Math.floor((i+2)/3)*0.65*(i?1:0));
  const o=ch('mom').at(-2.8,0.1,-1.65,0.3).sit();o.mood(n<3?'sad':'tired').pose('table').slump(0.15+n*0.1).look(V(3.1,3,0),0.5);wear('mom','fern',crown.fern,0.4+n*0.14);
  const m=ch('milo').at(0,0.1,-1.65,0.25).sit();m.mood(n%3===2?'calm':'smile').pose('table').hand(1,[1.5,0.9,1.4],Math.abs(Math.sin(u*6*Math.PI)));m.look(V(3.1,3,0),0.7);
  prop('hand1',()=>{const g=grp();box(g,'#3a2a20',0.09,0.55,0.04,0,0.22,0,0.02);return g},3,11,-5.45,1,0,0,-t*9);prop('hand2',()=>{const g=grp();box(g,'#c8564b',0.07,0.4,0.04,0,0.16,0,0.02);return g},3,11,-5.42,1,0,0,-t*1.5);
  dolly([0.1,3.9,-0.6,22,-1.5,4],[0.3,3.8,-0.6,18,2,4.4],u)}],
['Mom had ferns all over her head',0,(t,u,d)=>{show('dining','night');
  const o=ch('mom').at(0,0,4.4);o.mood('smile','grin',r(u,0.5,0.8)).tweak({lid:0.45,ba:-0.6});o.pose('clutch').nod(0,Math.sin(t*1.5)*0.1);
  const spots=[[0,0,0,1],[-0.9,-0.4,0.2,0.75],[0.9,-0.5,0.2,0.7],[0.1,0.8,-0.2,0.9]];spots.forEach((a,i)=>{const k=i?r(u,i*0.22,i*0.22+0.18):1;if(k>0){wear('mom','fern'+i,crown.fern,a[3]*pop(k),a[0],a[1],a[2],i);if(i)o.jolt((t-d*i*0.22)*1.3)}});
  for(let i=1;i<4;i++)bursts[i].set(t-d*i*0.22,spots[i][0],5.9,4.8,0.7);
  dolly([0,5.6,4.4,9.5,1.2,0],[0,5.8,4.4,13,0,0.2],u)}],
["from saying, Everything's fine.",0.6,(t,u,d,sp)=>{show('dining','night');
  const o=ch('mom').at(0,0,4.4);o.say(t,"Everything's fine",sp*0.42,sp*1.02).mood('smile');o.tweak({lid:0.35,ba:-0.5});if(u>0.68)o.mood('smile','sad',r(u,0.68,0.82)).gaze(0,0.7);o.slump(r(u,0.7,0.9)*0.7);
  o.hand(0,[-0.3,1.0,1.1]).hand(1,[0.3+Math.sin(t*7)*0.18,1.05,1.15]);
  prop('cup',()=>{const g=grp();cyl(g,ceramic('#ffffff'),0.32,0.27,0.55,0,0,0,20);cyl(g,'#8a5a3c',0.27,0.27,0.04,0,0.27,0,20);return g},0,3.05,5.55);
  [[0,0,0,1],[-0.9,-0.4,0.2,0.75],[0.9,-0.5,0.2,0.7],[0.1,0.8,-0.2,0.9]].forEach((a,i)=>wear('mom','fern'+i,crown.fern,a[3],a[0],a[1],a[2],i));
  dolly([0,5.4,4.4,10,-0.8,0.2],[0,5,4.4,7.6,-0.3,0.3],u)}],
['One night she stopped.',0.9,(t,u,d)=>{show('dining','sad');
  const o=ch('mom').at(-2.8,0.1,-1.65,0.45).sit();plateAt('dad',3.5,2.66,0.3);const stop=r(u,0.3,0.5);
  o.mood('smile','tired',stop).pose('table');if(u<0.38)o.hand(1,[0.6+Math.sin(t*9)*0.45*(1-r(u,0.25,0.38)),0.85,1.5]);else o.hand(1,[0.6,0.85,1.5]);o.slump(stop*0.8);o.gaze(0,u<0.65?0.8:0);if(u>0.65)o.nod(-0.12*r(u,0.65,0.8),0.3*r(u,0.65,0.85));
  wear('mom','fern',crown.fern,1.15);const p=handPos(o,1);prop('cloth',()=>{const g=grp();box(g,surface('#8fc6d8','linen'),1,0.1,0.8,0,0,0,0.05);return g},p.x,2.68,p.z);
  motes(t,20,'#aebfff',-2,5,1);dolly([-1,4.3,-1,19,3,3],[-2.6,4.8,-1.6,9,1.6,1],u)}],
['She looked at his plate and said,',0,(t,u,d)=>{show('dining','sad');plateAt('dad',3.5,2.66,0.3);
  const o=ch('mom').at(-2.8,0.1,-1.65,0.45).sit();o.mood('tired','teary',r(u,0.5,0.9)).pose('table').slump(0.5);wear('mom','fern',crown.fern,1.15);
  motes(t,16,'#aebfff',3,4,0);
  if(u<0.45){o.look(V(3.5,2.7,0.3));dolly([3.5,2.9,0.3,8,-1.5,3.4],[3.5,2.8,0.3,6,-0.8,2.8],u/0.45)}
  else{const k=r(u,0.6,0.85);o.look(V(3.5,2.7,0.3),1-k);o.head.rotation.y+=0.5*ease(k);dolly([-2.8,5,-1.6,8.5,2.6,0.6],[-2.8,5.05,-1.6,7,2.2,0.4],r(u,0.45,1))}}],
["Milo, he's not coming back.",0.8,(t,u,d,sp)=>{show('dining','sad');
  const o=ch('mom').at(-0.4,0,4.4,0.25),m=ch('milo').at(2.6,0,3.4,-0.9);o.say(t,"Milo he's not coming back",0.05,sp*1.02).mood('teary');wear('mom','fern',crown.fern,1.15,0,0,0,0,Math.sin(t*14)*0.02*r(u,0.3,0.6));
  o.pose('clutch').nod(0.04,0,0.06);if(u>0.68)o.mood('teary','cry',r(u,0.68,0.8)).nod(0.18*r(u,0.7,0.85));
  m.mood('smile','surprise',r(u,0.4,0.55)).look(head(o));o.look(head(m),0.6);
  if(u<0.72)dolly([-0.4,5.1,4.4,9.5,1.5,0.3],[-0.4,5.2,4.4,7,0.8,0.2],u/0.72);else dolly([2.6,4.9,3.4,8,-2.6,0.3],[2.6,4.95,3.4,6.8,-2.2,0.2],r(u,0.72,1))}],
['And all her ferns fell off.',0.7,(t,u,d)=>{show('dining','sad');
  const o=ch('mom').at(0,0,4.4);o.mood('teary','calm',r(u,0.15,0.35)).tweak({tr:0.8,ba:-0.8,c:0.1});const k=r(u,0.15,0.6);o.slump(k*0.9);o.arms[0].rotation.z-=0.08*k;o.arms[1].rotation.z+=0.08*k;o.torso.scale.y=1+Math.sin(r(u,0.3,0.7)*3.14)*0.05;
  for(let i=0;i<5;i++){const q=r(u,i*0.07,i*0.07+0.55);prop('mf'+i,crown.fern,(i-2)*0.55*(1+q),lerp(5.9+(i%2)*0.5,0.2,q*q),4.4+(i%2?0.7:-0.4)+q,0.8,q*(i-2)*0.3,i+q*2,q*(i-2)*0.4)}
  leaves(t,22,0,5,4.8,5,1.5,'m');motes(t,20,'#c4d0ff',0,5,4);dolly([0,5,4.4,9.5,0.6,0.4],[0,3.6,4.4,14,0,1.6],u)}],
["I said, I know. I'm fine.",0.5,(t,u,d,sp)=>{show('dining','sad');
  const m=ch('milo').at(0,0,4.4);m.say(t,"I know I'm fine",sp*0.3,sp*1.02);
  if(u<0.3){m.mood('surprise','sad',r(u,0,0.2)).gaze(-0.6,0.9).nod(0.16);}else{m.mood('sad','smile',r(u,0.32,0.5)).tweak({ba:-0.9,es:1.08}).nod(0.05*(1-r(u,0.3,0.5)),0,0.07)}
  m.hand(0,[-0.2,0.8,1.0]).hand(1,[0.2+Math.sin(t*6)*0.08,0.85,1.05]);dolly([0,5,4.4,9.5,-1,0.6],[0,5.1,4.4,6.8,-0.3,0.2],u)}],
['Pop.',0.8,(t,u,d)=>{show('dining',u<0.08?'joy':'sad');
  const m=ch('milo').at(0,0,4.4);m.mood('smile','shock',r(u,0.02,0.1)).jolt(t-0.03).gaze(0,-ease(r(u,0.3,0.55))).blinkOff();m.pose('open',ease(r(u,0.05,0.2))*0.6);
  wear('milo','sprout',crown.sprout,pop(u*3.2)*1.2,0,0,0,0,Math.sin(t*16)*0.25*Math.max(0,1-u*1.5));bursts[0].set(t,0,6.1,4.7,1.2);bursts[1].set(t-0.12,0,6.3,4.6,0.8);
  look(0,5.4,4.4,u<0.1?6:8.6-u,0,0);shake(u<0.2?0.3*(1-u*5):0)}],
['One tiny sprout. My first one ever.',0.4,(t,u,d)=>{show('dining','sad');
  const m=ch('milo').at(0,0,4.4);m.mood('shock','surprise',r(u,0.4,0.55)).blinkOff();if(u>0.7)m.mood('surprise','hope',r(u,0.7,0.85));m.gaze(Math.sin(t*2)*0.25,-1).nod(-0.06,0,Math.sin(t*2)*0.05);
  m.hand(1,[0.75,3.6,0.55],ease(r(u,0.45,0.7))*(1-ease(r(u,0.82,0.95))*0.6));
  wear('milo','sprout',crown.sprout,1.2,0,0,0,0,Math.sin(t*4)*0.08+(u>0.7&&u<0.85?Math.sin(t*25)*0.12:0));motes(t,24,'#d4ffb0',0,6,4.6);glowDot(0,6.35,4.4,1.6+Math.sin(t*4)*0.2);
  if(u<0.5)dolly([0,6.2,4.4,6,-1.8,0.9],[0,6.25,4.4,4.6,-0.4,0.7],u/0.5);else dolly([0,5.6,4.4,7,1.8,-0.2],[0,5.8,4.4,5.8,1,-0.3],r(u,0.5,1))}],
['Because for once, I knew.',0.8,(t,u,d)=>{show('dining','sad');
  const m=ch('milo').at(0,0,4.4);m.mood('surprise','hurt',r(u,0.1,0.4));if(u>0.55)m.mood('hurt','teary',r(u,0.55,0.75));m.tweak({wv:r(u,0.5,0.7),mo:0});
  m.gaze(0,u<0.3?-0.8:ease(r(u,0.3,0.45))).slump(ease(r(u,0.3,0.7)));m.pose('clutch',ease(r(u,0.45,0.75)));wear('milo','sprout',crown.sprout,1.2,0,0,0,0,-0.2*r(u,0.4,0.7));
  motes(t,16,'#aebfff',0,5,5);dolly([0,5.2,4.4,9.5,0,0.3],[0,5,4.4,6,0,0],u)}],
['Then came the rest.',0.2,(t,u,d)=>{show('dining','sad');
  const m=ch('milo').at(Math.sin(t*50)*0.06*u,0,4.4);m.mood('nervous').gaze(0,-1).pose('head',ease(u*2));m.lean(-0.05*u);wear('milo','sprout',crown.sprout,1.2+u*0.8,0,0,0,0,Math.sin(t*30)*0.25*u);
  plateAt('dad',3.5,2.66+Math.abs(Math.sin(t*30))*0.12*u,0.2);leaves(t,8,0,8,4.4,8,2,'r');dolly([0,5.6,4.4,8,0,0],[0,6,4.4,14,0,0.6],u);shake(u*0.2)}],
['Burglar vines.',0.4,(t,u,d)=>{show('dining','night');
  const m=ch('milo').at(0,0,4.4);m.mood('shock').blinkOff().pose('open',0.8).nod(-0.2);m.lean(-0.08);
  jungle('milo',[u*2.2,u*2.2-0.35,u*2.2-0.7,0,0,0,0],1,t);bursts[0].set(t,0,6,4.7,1.5);for(let i=0;i<4;i++)puff('v'+i,t-i*0.08,(i%2?1:-1)*0.8,5.8,4.4,0.45,'#9fd47a');
  dolly([0,6.4,4.4,13,2.5,-0.5],[0,7.6,4.4,19,-1,0],u);shake(0.25*(1-u))}],
['A Biscuit bush.',0.4,(t,u,d)=>{show('dining','night');
  const m=ch('milo').at(0,0,4.4);m.mood('shock','surprise',u).gaze(0,-1);m.pose('head');const sag=ease(r(u,0.2,0.4));m.slump(sag*0.5);m.body.position.y-=sag*0.2;
  jungle('milo',[1,1,1,u*2.5,0,0,0],1,t);bursts[0].set(t,-0.5,7.5,5,1.5);
  dolly([-0.4,7.4,4.4,12.5,-2.6,0.2],[-0.5,7.9,4.4,9.2,-0.8,0],u)}],
['A giant sunflower that looked exactly like Tess.',0.5,(t,u,d)=>{show('dining','night');
  const m=ch('milo').at(0,0,4.4);m.mood('nervous').gaze(0.5,-1).pose('fidget').nod(-0.1,0.2);
  jungle('milo',[1,1,1,1,u*2,0,0],1,t);bursts[1].set(t-0.1,1.05,8,5.4,1.6);const k=ease(r(u,0.45,0.7));
  look(lerp(0,0.45,k),lerp(7.8,10,k),lerp(4.4,5.4,k),lerp(18,8,k),lerp(-2,0,k),lerp(0.5,-0.8,k));
  if(u>0.55)glowDot(0.85,10,5.2,4,'#ffd23f',0.18)}],
['My head burst through the roof.',1,(t,u,d)=>{show('yard','day');prop('house',house,0,0,0);const g=clamp(u*2.2);
  const m=ch('milo').at(0,lerp(0,1.6,ease(g)),0);m.mood('shock').blinkOff().pose('up',ease(g));m.arms[0].rotation.z+=Math.sin(t*14)*0.2;m.arms[1].rotation.z-=Math.sin(t*14)*0.2;
  jungle('milo',[1,1,1,1,1,g*1.3,1],lerp(0.5,1.25,ease(g)),t);roof(clamp((u-0.18)/0.7));
  for(let i=0;i<6;i++)puff('h'+i,t-d*0.18-i*0.07,-4+i*1.6,6.4,(i%2)*2-1,1.2);leaves(t-d*0.2,30,0,10,1,12,2.4,'h');
  const q=u>0.18&&u<0.42?0.7:0;if(u<0.3)dolly([0,4.4,0,20,4,2],[0,5.5,0,23,5,3],u/0.3);else dolly([0,6,0,25,8,6],[0,9,0,35,6,4],r(u,0.3,1));shake(q)}],
["Mom didn't get mad.",0.3,(t,u,d)=>{show('dining','night');
  const o=ch('mom').at(-0.3,0,4.4);o.mood('surprise','sad',r(u,0.15,0.45));if(u>0.55)o.mood('sad','hope',r(u,0.55,0.8));o.gaze(0,-1+r(u,0.5,0.8)).nod(-0.3*(1-ease(r(u,0.55,0.85))));
  o.pose('chest',ease(r(u,0.2,0.5)),1);leaves(t,10,0,8,4.8,6,1.2,'s');dolly([-0.3,5,4.4,11,0,2.8],[-0.3,5,4.4,8,0,1.2],u)}],
['She just asked again. Are you okay?',0.8,(t,u,d,sp)=>{show('dining','warm');
  const down=ease(r(u,0.1,0.4));const o=ch('mom').at(lerp(-2.6,-1.6,down),0,4.4,0.62),m=ch('milo').at(1.2,0,4.4,-0.45);
  o.kneel(down).mood('hope');o.say(t,'Are you okay',sp*0.57,sp*1.05).look(head(m),0.55);o.nod(0,0,0.12);o.hand(1,[0.9,1.5,1.65],ease(r(u,0.55,0.8)));
  m.mood('nervous','teary',r(u,0.5,0.75)).tweak({sw:0}).pose('fidget').slump(0.6).gaze(0.6,0.8);if(u>0.75)m.look(head(o),0.55*r(u,0.75,0.9));
  jungle('milo',[1,1,1,1,1,1,1],0.8,t);
  if(u<0.55)dolly([0,4.6,4.4,14,1,1],[-0.6,4.4,4.4,11,2,0.6],u/0.55);else dolly([-0.2,4.2,4.4,10,1,0.8],[-0.3,4.2,4.4,8.6,0.6,0.6],r(u,0.55,1))}],
['I said,',0.5,(t,u,d)=>{show('dining','sad');
  const m=ch('milo').at(0,0,4.4);m.mood('teary').tweak({wv:0,mo:u>0.35&&u<0.6?0.18:u>0.75?0.3:0});m.gaze(u<0.55?-0.8:0,u<0.55?0.8:0).nod(u<0.55?0.15:0.15*(1-r(u,0.55,0.75)));m.torso.scale.y=1+Math.sin(t*9)*0.012;m.hand(0,[-0.15,1.0,1.0]).hand(1,[0.15+Math.sin(t*8)*0.06,1.05,1.05]);
  jungle('milo',[1,1,1,1,1,1,1],0.8,t);dolly([0,6.4,4.4,13,-1,0],[0,5.6,4.4,9,0,0],u)}],
['No.',1.4,(t,u,d)=>{show('dining','sad');
  const m=ch('milo').at(0,0,4.4);m.say(t,'No',0.05,0.55).mood('teary');if(u>0.25)m.mood('teary','cry',r(u,0.25,0.45));
  const k=ease(r(u,0.35,0.65));m.hand(0,[-0.65,2.55,1.0],k).hand(1,[0.65,2.55,1.0],k);m.slump(k*0.5);m.torso.scale.y=1+Math.abs(Math.sin(t*8))*0.03*k;
  jungle('milo',[1,1,1,1,1,1,1],0.8,t);motes(t,16,'#aebfff',0,5,5);dolly([0,5,4.4,7.8,0,0],[0,5,4.4,5.4,0,0],u)}],
['The whole jungle dropped at once.',0.4,(t,u,d)=>{show('dining',u>0.45?'warm':'sad');
  const m=ch('milo').at(0,0,4.4);m.mood('cry','shock',r(u,0.05,0.15));if(u>0.55)m.mood('shock','teary',r(u,0.55,0.75)).gaze(0,-ease(r(u,0.55,0.7))*(1-r(u,0.85,0.95)));m.jolt(t-d*0.1);
  fallen(clamp(u*1.4));for(let i=0;i<5;i++)puff('j'+i,t-d*(0.3+i*0.04),(i-2)*1.8,0.2,4+(i%2),1.1);leaves(t,40,0,9,4.4,10,3.2,'j');
  dolly([0,5.5,3,17,0,2],[0,4,3,20,0,3.4],u);shake(u>0.3&&u<0.5?0.45:0)}],
['',2,(t,u,d)=>{show('dining','warm');fallen(1);
  const k=ease(r(u,0,0.35));const m=ch('milo').at(0.55,0,6,-0.85),o=ch('mom').at(lerp(-2.2,-0.85,k),0,6,1.1);o.kneel(1).mood('teary','calm',r(u,0.3,0.5)).tweak({tr:0.6});
  o.hand(0,[-0.5,1.1,2.0],k).hand(1,[0.9,1.7,1.75],k);o.nod(0.12*k,0,0.22*k);o.lean(0.1*k);
  m.mood('cry','calm',r(u,0.4,0.65)).tweak({tr:0.8,ba:-0.8});m.hand(1,[0.75,1.6,1.55],ease(r(u,0.15,0.45))).hand(0,[-0.9,0.9,1.4],ease(r(u,0.2,0.5)));m.nod(0.1,0,0.2*k);m.lean(0.08*k);
  motes(t,30,'#ffe6b0',0,5,6);leaves(t,14,0,7,6,7,1,'g');glowDot(0,5,4.6,9,'#ffcf8a',0.22);
  dolly([-0.2,3.9,6,9.5,-3,0.8],[-0.2,3.9,6,13,2,2],u)}],
['The next day I told Tess I missed her.',0.3,(t,u,d,sp)=>{show('yard','day');
  const s=ch('tess').at(1.4,0.2,0.1,-0.25).sit(),m=ch('milo').at(-1.2,0.2,0.1,0.3).sit();s.pose('lap');
  m.say(t,'I missed her',sp*0.7,sp*1.05).mood('nervous').tweak({sw:0,wv:0,c:-0.1});m.hand(0,[-0.2,0.6,1.1]).hand(1,[0.2+Math.sin(t*9)*0.1,0.65,1.15]);
  if(u<0.4){m.gaze(-0.5,0.9).nod(0.18);s.mood('flat','sad',r(u,0.2,0.35)).nod(0,0.35);}
  else{m.look(head(s),ease(r(u,0.4,0.55)));m.mood('sad','hope',r(u,0.6,0.8));s.look(head(m),ease(r(u,0.55,0.72)));s.mood('flat','surprise',r(u,0.72,0.8));if(u>0.83){s.mood('surprise','smile',r(u,0.83,0.93));s.nod(0,0,-0.1*r(u,0.85,0.95))}}
  leaves(t,8,0,7,-4,12,0.6);
  if(u<0.4)dolly([0,3.9,0,16,-2,2],[0,4,0,13.5,-1,1.6],u/0.4);else if(u<0.75)dolly([0,4.6,0.1,12,2.4,0.7],[0,4.7,0.1,10.5,2,0.6],r(u,0.4,0.75));else dolly([1.3,4.7,0.1,8,-2.4,0.4],[1.2,4.75,0.1,7,-2,0.3],r(u,0.75,1))}],
['No leaf.',0.6,(t,u,d)=>{show('yard','joy');
  const m=ch('milo').at(0,0,2);if(u<0.45)m.mood('nervous').tweak({sw:0,wv:0.6}).gaze(0,-1).nod(-0.08).hand(1,[0.55,3.95,0.45],ease(u*5));
  else{m.mood('surprise','calm',r(u,0.45,0.6));m.torso.scale.y=1+Math.sin(r(u,0.45,0.8)*3.14)*0.05;m.nod(-0.06,0,0.1*r(u,0.55,0.75));m.pose('chest',ease(r(u,0.5,0.65)),1);sparkle(t,0.65,6,3)}
  dolly([0,5.3,2,8.5,0,0],[0,5.2,2,6.8,0.6,0],u)}],
['Then she asked, Did you eat my cake?',0.5,(t,u,d,sp)=>{show('yard','sunset');
  const s=ch('tess').at(0,0,2);s.say(t,'Did you eat my cake',sp*0.38,sp*1.02).mood('flat','suspicious',r(u,0.2,0.4));if(u>0.8)s.tweak({as:1.6,ba:0.8});
  const lift=ease(r(u,0.05,0.3));s.hand(1,[0.95,lerp(0.4,1.35,lift),lerp(0.9,1.5,lift)]).pose('hips',ease(r(u,0.2,0.4)),0);s.nod(0.06,0,-0.1*r(u,0.4,0.6));s.lean(0.12*ease(r(u,0.6,0.85)));
  s.root.updateWorldMatrix(true,true);const c=s.elbows[1].localToWorld(V(0,-0.9,0.45));plateAt('tess',c.x,c.y+0.2,c.z,false);[[0.2,0.1],[-0.25,-0.2],[0.05,-0.3]].forEach((a,i)=>prop('crumb'+i,()=>ball(null,'#ff9ec4',0.13,0,0,0),c.x+a[0],c.y+0.33,c.z+a[1]));
  if(u<0.45)dolly([0.3,4.2,2,12,1.5,1],[0.2,4.4,2,10,0.8,0.8],u/0.45);else dolly([0.1,4.8,2,8.6,-0.6,0.3],[0,5,2,6.8,-0.2,0.1],r(u,0.45,1))}],
['And I said, What cake?',0.4,(t,u,d,sp)=>{show('yard','sunset');
  const m=ch('milo').at(0,0,2);frost.visible=true;
  if(u<0.4){m.mood('nervous').gaze(Math.sin(t*9),0.3).nod(0.05)}else{m.say(t,'What cake',sp*0.6,sp*1.05).mood('nervous','grin',r(u,0.4,0.55)).tweak({es:1.2,pu:1.2,by:0.9,mo:0});const k=ease(r(u,0.55,0.7));m.pose('shrug',k).nod(0,0,0.14*k)}
  dolly([0,5.1,2,9,0,0.2],[0,5,2,7.4,0.4,0.1],u)}],
['Pop.',1.2,(t,u,d)=>{show('yard','joy');
  const m=ch('milo').at(0,0,2);frost.visible=true;const k=r(u,0.02,0.22);m.mood('grin','shock',r(u,0.02,0.1)).jolt(t-0.03).blinkOff().gaze(0,-ease(r(u,0.25,0.4)));
  if(u>0.55)m.mood('shock','nervous',r(u,0.55,0.65)).tweak({bl:r(u,0.55,0.7),c:0.5,wv:1});m.pose('shrug',1-ease(r(u,0.3,0.55)));
  wear('milo','daisy',crown.daisy,pop(k)*1.4,0,0,0,0,Math.sin(t*15)*0.2*Math.max(0,1-u*1.6));bursts[0].set(t,0,6.4,2.3,1.2);
  dolly([0,5.6,2,9.6,0,0],[0,5.7,2,8.4,0,0],u);shake(u<0.15?0.25*(1-u*6):0)}],
];
function glowDot(x,y,z,s,col='#b8ff8a',o=0.35){const g=prop('glow'+col,()=>{const p=grp();S.glow(p,0,0,0,1,col,o);return p},x,y,z,1);g.children[0].scale.set(s,s,1)}

const VD=window.VD;const spoken=beats.map((b,i)=>VD?VD[i]:Math.max(1,b[0].split(/\s+/).filter(Boolean).length/2.85));
const dur=beats.map((b,i)=>!VD?spoken[i]+b[1]*0.8:b[0]?Math.max(0.9,spoken[i]+0.14+b[1]*0.35):2.4);
const start=[];dur.reduce((a,x,i)=>{start[i]=a;return a+x},0);
window.TOTAL=start.at(-1)+dur.at(-1);window.BEATS=beats.map((b,i)=>({i,text:b[0],start:start[i],dur:dur[i]}));
window.__dbg=()=>{const r=v=>v.toArray().slice(0,4).map(x=>typeof x==='number'?+x.toFixed(4):0),o=[r(cam.position),r(cam.quaternion),cam.fov];
 for(const k in C){const c=C[k];if(!c.root.visible)continue;o.push(k,r(c.root.position),+c.root.rotation.y.toFixed(4),r(c.body.position),r(c.head.quaternion),[...c.arms,...c.elbows,...c.legs,...c.knees].map(j=>r(j.quaternion)))}return JSON.stringify(o)};
window.renderFrame=(time,fmt)=>{T=time;let i=beats.length-1;while(i>0&&start[i]>T)i--;const t=T-start[i],u=clamp(t/dur[i]);
  for(const k in C)C[k].root.visible=false;cache.forEach(o=>o.visible=false);bursts.forEach(b=>b.visible=false);frost.visible=false;mask.visible=beanie.visible=false;
  post.U.fade.value=1;post.U.contrast.value=0.1;post.U.dof.value=7*SIZE;post.U.ao.value=0.55;post.U.vig.value=0.28;
  beats[i][2](t,u,dur[i],spoken[i]);
  for(const k in C)if(C[k].root.visible)C[k].commit(T);contacts();fitShadow();
  cam.updateProjectionMatrix();post.render(scene,cam);return R.domElement.toDataURL('image/jpeg',0.98)};
