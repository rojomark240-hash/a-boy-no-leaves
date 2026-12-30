/* Material library: every kind of surface has its own roughness, relief, colour variation and occlusion.
   Textures are generated, tileable, 256 px and shared. Colour maps only multiply the base colour, so identity is kept. */
import * as THREE from 'three';
const rnd=i=>{const s=Math.sin(i*127.1+311.7)*43758.5453;return s-Math.floor(s)};
const N=256,TAU=6.28318530718;
function vn(x,y,px,py,seed){const xi=Math.floor(x),yi=Math.floor(y),f=x-xi,g=y-yi,h=(a,b)=>rnd(((a%px)+px)%px*57.13+(((b%py)+py)%py)*131.7+seed);const u=f*f*(3-2*f),v=g*g*(3-2*g);
 return (h(xi,yi)*(1-u)+h(xi+1,yi)*u)*(1-v)+(h(xi,yi+1)*(1-u)+h(xi+1,yi+1)*u)*v}
const fbm=(u,v,f,seed)=>{let s=0,a=0.5;for(let o=0;o<4;o++){s+=a*vn(u*f,v*f,f,f,seed+o*97);a*=0.5;f*=2}return s/0.9375};
const fr=x=>x-Math.floor(x),cl=x=>Math.max(0,Math.min(1,x));
const F={ // (u,v in 0..1, pixel x,y) -> height 0..1
 mottle:(u,v)=>fbm(u,v,4,3), plaster:(u,v)=>fbm(u,v,16,7), stucco:(u,v)=>cl(fbm(u,v,24,9)*1.6-0.3),
 pores:(u,v,x,y)=>cl(fbm(u,v,24,31)-(rnd(x*7.1+y*311.3)>0.982?0.45:0)+0.1),
 jersey:(u,v,x,y)=>{const a=fr(x/8),b=y/8;return cl(0.5+0.38*Math.sin((b+Math.abs(a-0.5))*TAU)*Math.sin(a*Math.PI)+0.25*(vn(u*64,v*64,64,64,11)-0.5))},
 twill:(u,v)=>cl(0.5+0.33*Math.sin((u*40+v*20)*TAU)+0.45*(vn(u*128,v*32,128,32,13)-0.5)),
 weave:(u,v)=>cl(0.5+0.25*Math.sin(u*48*TAU)*Math.sin(v*48*TAU)+0.3*(vn(u*64,v*64,64,64,17)-0.5)),
 leather:(u,v)=>cl(1-Math.abs(vn(u*24,v*24,24,24,19)-0.5)*1.5-Math.abs(vn(u*56,v*56,56,56,23)-0.5)*0.9),
 strands:(u,v)=>0.55*vn(u*56,v*3,56,3,5)+0.45*vn(u*128,v*6,128,6,9),
 wood:(u,v)=>{const w=vn(u*3,v*5,3,5,21),ring=Math.pow(0.5+0.5*Math.sin((v*7+w*1.7)*TAU),3);return cl(0.85-ring*0.55+0.3*(vn(u*6,v*96,6,96,23)-0.5))},
 bark:(u,v)=>cl(Math.abs(vn(u*20,v*4,20,4,27)-0.5)*2.4+0.3*fbm(u,v,16,29)),
 stone:(u,v,x,y)=>cl(0.75*fbm(u,v,6,41)+0.35*fbm(u,v,48,43)-(rnd(x*13+y*517)>0.99?0.3:0)),
 ribs:(u,v)=>cl(0.5+0.45*Math.sin(u*9*TAU)+0.2*(vn(u*64,v*64,64,64,47)-0.5)),
 veins:(u,v)=>{const d=Math.abs(v-0.5),mid=cl(1-d/0.035),side=cl(1-Math.abs(fr(u*6-d*5)-0.5)/0.12)*cl(1-d*2.1)*(d>0.03?1:0);return cl(0.2+0.8*Math.max(mid,side*0.65)+0.15*(vn(u*48,v*48,48,48,51)-0.5))},
 pile:(u,v,x,y)=>cl(0.6*rnd((x>>1)*19.7+(y>>1)*83.1)+0.4*fbm(u,v,12,53)),
 brushed:(u,v)=>0.6*vn(u*4,v*128,4,128,57)+0.4*vn(u*8,v*220,8,220,59),
 rough:(u,v)=>fbm(u,v,5,53),
 planks:(u,v,x,y)=>{const cy=(N-1-y)*2,i=Math.floor(cy/51.2),yy=cy-i*51.2,j=(i*173)%512;return (yy<3||Math.abs(x*2-j)<3?0:0.55+0.25*rnd(i*7.3))+0.2*vn(u*3,v*48,3,48,61)},
 brick:(u,v,x,y)=>{const cy=N-1-y,row=Math.floor(cy/32),xx=(x+(row%2)*32)%64;return (cy%32<3||xx<3?0:0.72)+0.22*fbm(u,v,24,71)}};
F.paint=F.plaster;F.concrete=F.pores;F.speck=F.pores;F.grain=F.wood;
const HC={};
function field(n){if(HC[n])return HC[n];const h=new Float32Array(N*N);let lo=1e9,hi=-1e9;for(let y=0;y<N;y++)for(let x=0;x<N;x++){const v=F[n](x/N,y/N,x,y);h[y*N+x]=v;lo=Math.min(lo,v);hi=Math.max(hi,v)}for(let i=0;i<h.length;i++)h[i]=(h[i]-lo)/(hi-lo||1);return HC[n]=h}
function data(px){const t=new THREE.DataTexture(px,N,N);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.anisotropy=4;t.needsUpdate=true;return t}
const TC={};
function normalMap(n,k){const key='n'+n+k;if(TC[key])return TC[key];const h=field(n),px=new Uint8Array(N*N*4),at=(x,y)=>h[((y+N)%N)*N+((x+N)%N)];for(let y=0;y<N;y++)for(let x=0;x<N;x++){const dx=(at(x-1,y)-at(x+1,y))*k,dy=(at(x,y-1)-at(x,y+1))*k,l=Math.hypot(dx,dy,1),i=(y*N+x)*4;px[i]=(dx/l*0.5+0.5)*255;px[i+1]=(dy/l*0.5+0.5)*255;px[i+2]=(1/l*0.5+0.5)*255;px[i+3]=255}return TC[key]=data(px)}
function grayMap(n,lo){const key='g'+n+lo;if(TC[key])return TC[key];const h=field(n),px=new Uint8Array(N*N*4);let sum=0;for(let i=0;i<N*N;i++){const v=lo+(1-lo)*h[i];sum+=v;px[i*4]=px[i*4+1]=px[i*4+2]=v*255;px[i*4+3]=255}const t=data(px);t.userData.mean=sum/(N*N);return TC[key]=t}
/* r rough, m metal, n [field,slope,strength], a [field,low] colour variation, o [field,low] occlusion, rv roughness variation,
   d texture tiles per world unit, cc clear coat [amount,roughness], sh sheen [amount,roughness] */
export const KIND={
 skin:{r:0.6,n:['pores',1,0.18],a:['mottle',0.94],rv:0.8,env:0.55,d:0.9},
 knit:{r:0.9,n:['jersey',2.6,0.75],a:['jersey',0.8],o:['jersey',0.7],env:0.45,d:1.1,sh:[0.35,0.7]},
 denim:{r:0.82,n:['twill',2,0.6],a:['twill',0.76],o:['twill',0.8],env:0.45,d:1.0},
 linen:{r:0.9,n:['weave',2,0.5],a:['weave',0.9],env:0.45,d:0.9},
 velvet:{r:0.95,n:['pile',1,0.35],a:['mottle',0.82],env:0.4,d:0.8,sh:[0.8,0.45]},
 rug:{r:1,n:['pile',3,1],a:['pile',0.68],o:['pile',0.7],env:0.3,d:0.55},
 leather:{r:0.5,n:['leather',2.4,0.55],a:['leather',0.86],o:['leather',0.8],env:0.8,d:1.1,cc:[0.45,0.3]},
 rubber:{r:0.92,n:['pores',1.5,0.4],env:0.35,d:2},
 hair:{r:0.46,n:['strands',3,0.6],a:['strands',0.62],o:['strands',0.75],rv:0.7,env:1,d:0.75},
 wood:{r:0.52,n:['wood',1.6,0.4],a:['wood',0.66],o:['wood',0.82],rv:0.7,env:0.75,d:0.42,cc:[0.4,0.22],uv:'wood'},
 bark:{r:0.96,n:['bark',4,1],a:['bark',0.55],o:['bark',0.6],env:0.3,d:0.6},
 paint:{r:0.84,n:['plaster',1.6,0.3],a:['mottle',0.93],env:0.6,d:0.35},
 satin:{r:0.48,n:['plaster',0.8,0.18],a:['mottle',0.95],rv:0.75,env:0.8,d:0.4},
 stucco:{r:0.96,n:['stucco',3,0.8],a:['mottle',0.88],o:['stucco',0.8],env:0.35,d:0.45},
 concrete:{r:0.94,n:['pores',3,0.8],a:['stone',0.82],o:['pores',0.75],rv:0.75,env:0.35,d:0.3},
 stone:{r:0.74,n:['stone',2,0.5],a:['stone',0.8],rv:0.7,env:0.6,d:0.35},
 tile:{r:0.62,n:['stone',2.5,0.6],a:['stone',0.74],rv:0.7,env:0.7,d:0.6,cc:[0.25,0.35]},
 terracotta:{r:0.86,n:['pores',2,0.6],a:['stone',0.8],env:0.4,d:0.8},
 iron:{r:0.56,m:0.62,n:['pores',1.5,0.35],a:['stone',0.74],rv:0.55,env:1,d:0.9},
 steel:{r:0.3,m:0.9,n:['brushed',1.2,0.25],rv:0.7,env:1.4,d:1.5},
 gold:{r:0.32,m:0.62,n:['brushed',1,0.16],rv:0.7,env:2.4,d:1.4},
 enamel:{r:0.4,n:['plaster',0.5,0.1],env:0.85,d:0.5,cc:[0.8,0.14]},
 ceramic:{r:0.3,n:['plaster',0.4,0.08],a:['mottle',0.97],env:1.1,d:0.6,cc:[1,0.08]},
 paper:{r:0.95,n:['plaster',1,0.2],a:['weave',0.95],env:0.35,d:0.7},
 foliage:{r:0.62,n:['mottle',2,0.45],a:['stone',0.8],rv:0.75,env:0.55,d:0.8},
 leaf:{r:0.5,n:['veins',3,0.9],a:['veins',0.74],o:['veins',0.82],env:0.65,d:1,cc:[0.15,0.4],uv:'leaf'},
 cactus:{r:0.66,n:['ribs',2.5,0.9],a:['ribs',0.74],o:['ribs',0.75],env:0.45,d:0.5},
 petal:{r:0.8,n:['strands',1.2,0.3],a:['strands',0.9],env:0.45,d:0.9,sh:[0.4,0.6]},
 peel:{r:0.55,n:['pores',1,0.3],a:['stone',0.88],env:0.6,d:1},
 frosting:{r:0.34,n:['mottle',3,0.5],env:0.9,d:0.9,cc:[0.35,0.2]},
 sponge:{r:0.97,n:['pores',4,1],a:['pores',0.75],o:['pores',0.7],env:0.3,d:1.2},
 food:{r:0.6,n:['stucco',2,0.6],a:['stone',0.72],env:0.5,d:1.1},
 liquid:{r:0.1,n:['mottle',1,0.15],env:1.6,d:0.6},
 water:{r:0.05,env:2.2,d:1,alpha:0.85},
 glass:{r:0.04,env:2.8,d:1,alpha:0.5},
 gloss:{r:0.3,n:['plaster',0.6,0.12],a:['mottle',0.92],env:0.9,d:0.8,cc:[0.6,0.15]}};
const BY={};const by=(kind,list)=>list.split(' ').forEach(c=>BY[c]=kind);
by('wood','#8f5530 #a8673a #7a4526 #69391f #5b3420 #6e4128 #5f3822 #9b5a36 #b06a3b #6b3f22 #d9a066 #c99a55 #c98a4a #8a5a3c #734831');by('bark','#7b532f #8a6a3a');by('iron','#343a46 #3c4350 #444444 #444');by('steel','#c9ced8');by('gold','#ffc928 #ffe27a');
by('foliage','#4fb553 #3c9d45 #62c25c #4aa847 #5cbb50 #2e8b3d #48ad4c #57bd55 #45b649 #3aa140 #3f9e3a #4cb445 #4aa83f #2f8233 #5dbb4c #3f8f2f #3d8f2f #6fce45 #6fb84a #7cc653 #5cbf3a #77dd4a');by('cactus','#2f9e55');
by('ceramic','#f5f5f5 #e8eef8');by('satin','#fdf3e0 #fff6e6 #f1e3c6 #e3d2b0');by('velvet','#c23b4a #a82f3d');by('enamel','#d9473a #e8e2d6 #c9c2b5');by('stone','#e8d8bc #d9cdb4');by('concrete','#c9c2b2 #cbbba0 #c3bbab');
by('tile','#8a5a45 #c4503f #b4473a');by('stucco','#f6d7a8');by('frosting','#ff9ec4');by('water','#6cc6ff');by('liquid','#8bbf3f');by('food','#e8a13a #fff6d8');by('petal','#ffd21f #ffb81f #ff5fa2');by('peel','#ffd92e');by('gloss','#e8403a');by('paper','#fff8e8 #fffdf5');
const M={};
export function surface(color,kind){const k=kind||BY[color]||'paint',key=k+'|'+color;if(M[key])return M[key];const d=KIND[k];const c=new THREE.Color(color),lo=d.rv??0.82;
 const o={color:c,roughness:Math.min(1,d.r*2/(1+lo)),metalness:d.m||0,envMapIntensity:d.env??0.7,roughnessMap:grayMap('rough',lo)};
 if(d.n){o.normalMap=normalMap(d.n[0],d.n[1]);o.normalScale=new THREE.Vector2(d.n[2],d.n[2])}
 if(d.a){const t=grayMap(...d.a);o.map=t;c.multiplyScalar(1/t.userData.mean);c.r=Math.min(1,c.r);c.g=Math.min(1,c.g);c.b=Math.min(1,c.b)}
 if(d.o)o.aoMap=grayMap(...d.o);
 if(d.alpha){o.transparent=true;o.opacity=d.alpha}
 let m;if(d.cc||d.sh){if(d.cc){o.clearcoat=d.cc[0];o.clearcoatRoughness=d.cc[1]}if(d.sh){o.sheen=d.sh[0];o.sheenRoughness=d.sh[1];o.sheenColor=new THREE.Color(color).lerp(new THREE.Color('#ffffff'),0.35)}m=new THREE.MeshPhysicalMaterial(o)}else m=new THREE.MeshStandardMaterial(o);
 m.userData={d:d.d,uv:d.uv||'box'};return M[key]=m}
/* rewrite UVs from real size, so grain and weave keep one scale on big and small objects (vertices are untouched) */
export function project(mesh){const ud=mesh.material.userData;if(!ud||!ud.d)return mesh;const g=mesh.geometry,d=ud.d,s=mesh.scale,P=g.attributes.position,U=g.attributes.uv,p=g.parameters||{};
 if(ud.uv==='leaf'){for(let i=0;i<P.count;i++)U.setXY(i,P.getX(i)+0.5,P.getZ(i)+0.5);return mesh}
 if(g.type==='CylinderGeometry'){const r=Math.max(p.radiusTop,p.radiusBottom)*s.x,a=Math.max(1,Math.round(TAU*r*d)),b=p.height*s.y*d;for(let i=0;i<U.count;i++)U.setXY(i,U.getX(i)*a,U.getY(i)*b);return mesh}
 if(g.type==='SphereGeometry'){const a=Math.max(1,Math.round(TAU*p.radius*(s.x+s.z)/2*d)),b=Math.max(0.5,Math.PI*p.radius*s.y*d);for(let i=0;i<U.count;i++)U.setXY(i,U.getX(i)*a,U.getY(i)*b);return mesh}
 if(g.type==='TorusGeometry'||g.type==='TubeGeometry')return mesh;
 g.computeBoundingBox();const bb=g.boundingBox,size=[(bb.max.x-bb.min.x)*s.x,(bb.max.y-bb.min.y)*s.y,(bb.max.z-bb.min.z)*s.z],long=size.indexOf(Math.max(...size)),sc=[s.x,s.y,s.z],N_=g.attributes.normal;
 const set=(i,axis)=>{let a=axis===0?2:0,b=axis===1?2:1;if(ud.uv==='wood'&&b===long){const t=a;a=b;b=t}U.setXY(i,P.getComponent(i,a)*sc[a]*d,P.getComponent(i,b)*sc[b]*d)};
 const dom=(x,y,z)=>{x=Math.abs(x);y=Math.abs(y);z=Math.abs(z);return x>=y&&x>=z?0:y>=z?1:2};
 if(g.index){for(let i=0;i<P.count;i++)set(i,dom(N_.getX(i),N_.getY(i),N_.getZ(i)))}
 else for(let i=0;i<P.count;i+=3){let x=0,y=0,z=0;for(let k=0;k<3;k++){x+=N_.getX(i+k);y+=N_.getY(i+k);z+=N_.getZ(i+k)}const ax=dom(x,y,z);for(let k=0;k<3;k++)set(i+k,ax)}
 return mesh}
/* painted surfaces keep their colour map; relief, roughness variation and occlusion are added on the same grid */
export function textured(map,height,o={}){const rep=map.repeat,mul=o.nr||1,fit=t=>{const c=t.clone();c.repeat.set(rep.x*mul,rep.y*mul);c.needsUpdate=true;return c};
 const p={map,color:o.color||'#ffffff',roughness:Math.min(1,(o.rough??0.8)*1.1),normalMap:fit(normalMap(height,o.k??2)),normalScale:new THREE.Vector2(o.ns??0.5,o.ns??0.5),roughnessMap:fit(grayMap(height==='planks'||height==='brick'?height:'rough',height==='planks'?0.7:0.82)),envMapIntensity:o.env??0.6};
 if(height==='planks'||height==='brick')p.aoMap=fit(grayMap(height,height==='planks'?0.55:0.65));
 return o.cc?new THREE.MeshPhysicalMaterial(Object.assign(p,{clearcoat:o.cc,clearcoatRoughness:o.ccr??0.25})):new THREE.MeshStandardMaterial(p)}
const E={};export const emissive=(c,k=3)=>E[c+k]||(E[c+k]=new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(k)}));
const BC={};export const basic=(c,o={})=>{const key=c+JSON.stringify(o);return BC[key]||(BC[key]=new THREE.MeshBasicMaterial(Object.assign({color:c},o)))};
