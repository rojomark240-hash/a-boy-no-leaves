/* instanced detail with seeded variation, plus the floor mirror */
import * as THREE from 'three';
import {Reflector} from 'three/examples/jsm/objects/Reflector.js';
import {surface} from './mats.js';
const rnd=i=>{const s=Math.sin(i*127.1+311.7)*43758.5453;return s-Math.floor(s)};
const D=new THREE.Object3D(),C=new THREE.Color();
export function inst(p,geo,mat,list,cast=false){const m=new THREE.InstancedMesh(geo,mat,list.length);list.forEach((o,i)=>{D.position.set(...o.p);D.rotation.set(...(o.r||[0,0,0]));D.scale.set(...(o.s||[1,1,1]));D.updateMatrix();m.setMatrixAt(i,D.matrix);m.setColorAt(i,C.set(o.c||'#ffffff'))});m.castShadow=cast;m.receiveShadow=true;p.add(m);return m}
function tris(v,up){const pos=[],nor=[],uv=[];for(let i=0;i<v.length;i+=3){for(const order of[[0,1,2],[0,2,1]])for(const k of order){pos.push(...v[i+k]);nor.push(...up);uv.push(v[i+k][1]+0.5,v[i+k][0]+0.5)}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));return g}
/* one shared material per instanced family; instance colours tint them */
const shared={};const family=(k,extra={})=>shared[k]||(shared[k]=(()=>{const m=surface('#ffffff',k).clone();m.userData={};m.color.set('#ffffff');Object.assign(m,extra);return m})());
const shade=(g,lo)=>{const P=g.attributes.position,c=[];g.computeBoundingBox();const {min,max}=g.boundingBox;for(let i=0;i<P.count;i++){const v=lo+(1-lo)*(P.getY(i)-min.y)/(max.y-min.y||1);c.push(v*1.12,v*1.12,v*1.12)}g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));return g};
const BLADE=shade(tris([[-0.09,0,0],[0.02,0,0],[-0.14,0.85,0.05],[-0.03,0,0.02],[0.07,0,0.02],[0.03,1,0],[0.02,0,-0.02],[0.11,0,-0.02],[0.19,0.72,-0.08]],[0,1,0]),0.55);
const LEAF=tris([[0,-0.5,0],[0.3,0,0.06],[0,0.55,0],[0,-0.5,0],[0,0.55,0],[-0.3,0,0.06]],[0,0.35,0.94]);
const GREEN=['#6fb844','#7fc850','#5ea63a','#8ace58','#69b040'];
export function grassField(p,n,x0,x1,z0,z1,skip,seed){const l=[];for(let i=0;l.length<n&&i<n*2;i++){const x=x0+rnd(i+seed)*(x1-x0),z=z0+rnd(i*3+seed+1)*(z1-z0);if(skip(x,z))continue;const clump=rnd(Math.floor(x*0.8)*31+Math.floor(z*0.8)*7+seed),h=(0.14+0.26*rnd(i*5+seed))*(0.6+clump);
  l.push({p:[x,-0.06,z],r:[(rnd(i+9)-.5)*0.4,rnd(i+2)*6.3,(rnd(i+4)-.5)*0.4],s:[0.8+rnd(i+6)*0.6,h,0.8],c:GREEN[Math.floor((clump*3+rnd(i+8)*2))%5]})}return inst(p,BLADE,shared.blade||(shared.blade=new THREE.MeshStandardMaterial({vertexColors:true,roughness:0.66,envMapIntensity:0.5})),l)}
export function flowers(p,n,x0,x1,z0,z1,skip,seed){const heads=[],cores=[],stems=[];for(let i=0;heads.length<n*5&&i<n*3;i++){const x=x0+rnd(i+seed)*(x1-x0),z=z0+rnd(i*7+seed)*(z1-z0);if(skip(x,z))continue;const y=0.28+rnd(i+3)*0.2,c=['#ffffff','#ffd23f','#ff8fb3','#b79bff'][Math.floor(rnd(Math.floor(x/3)*13+Math.floor(z/3)+seed)*4)],s=0.8+rnd(i+5)*0.5;
  stems.push({p:[x,y/2,z],s:[1,y,1],c:'#4d9a35'});for(let k=0;k<5;k++){const a=k*1.2566+i;heads.push({p:[x+Math.cos(a)*0.1*s,y,z+Math.sin(a)*0.1*s],r:[0,-a,0],s:[0.11*s,0.035,0.075*s],c})}cores.push({p:[x,y+0.025,z],s:[0.06*s,0.05,0.06*s],c:'#ffb000'})}
 const ball=new THREE.SphereGeometry(1,7,5);inst(p,ball,family('petal'),heads);inst(p,ball,family('sponge'),cores);inst(p,new THREE.CylinderGeometry(0.02,0.025,1,4),family('foliage'),stems)}
export function canopyLeaves(p,per,seed){const l=[];(p.userData.canopy||[]).forEach(([x,y,z,r],k)=>{for(let i=0;i<per;i++){const n=i*11+k*977+seed,u=rnd(n)*2-1,a=rnd(n+1)*6.283,q=Math.sqrt(1-u*u),R=r*(0.96+rnd(n+2)*0.16);const s=0.3+rnd(n+3)*0.22;
  l.push({p:[x+Math.cos(a)*q*R,y+u*R,z+Math.sin(a)*q*R],r:[rnd(n+4)-.5,Math.atan2(Math.cos(a),Math.sin(a))+(rnd(n+5)-.5),rnd(n+6)*6.3],s:[s,s,s],c:['#4fb553','#46a64b','#62c25c','#3c9d45','#74cc5c'][Math.floor(rnd(n+7)*5)]})}});if(l.length)inst(p,LEAF,family('leaf'),l,true)}
export function scatter(p,n,x0,x1,z0,z1,y,seed){const l=[];for(let i=0;i<n;i++){const x=x0+rnd(i+seed)*(x1-x0),z=z0+rnd(i*3+seed)*(z1-z0),s=0.05+rnd(i+2)*0.07;l.push({p:[x,y,z],r:[0,rnd(i+4)*6.3,0],s:[s*1.4,s*0.45,s],c:['#b8b0a0','#cfc8b8','#9b9486','#8fae5a','#c99a55'][Math.floor(rnd(i+6)*5)]})}inst(p,new THREE.DodecahedronGeometry(1,0),family('stone'),l)}
export function shingles(p,x,y,z,w,seed){const l=[];for(let row=0;row<3;row++)for(let k=0;k<13;k++){const n=row*13+k+seed*101;l.push({p:[x-w/2+0.27+k*0.54+(row%2)*0.13-0.06,y+0.3-row*0.29,z+row*0.035],r:[-0.22+(rnd(n)-.5)*0.08,0,(rnd(n+1)-.5)*0.06],s:[1,1+rnd(n+2)*0.12,1],c:['#9a634b','#8a5a45','#7b4f3d','#a56d52'][Math.floor(rnd(n+3)*4)]})}
 inst(p,new THREE.BoxGeometry(0.5,0.36,0.09),family('tile'),l,true)}
/* floor mirror: the real scene re-rendered from below, blurred and weighted by viewing angle */
const SHADER={uniforms:{color:{value:null},tDiffuse:{value:null},textureMatrix:{value:null},amt:{value:0.2}},
 vertexShader:'uniform mat4 textureMatrix;varying vec4 vU;varying vec3 vW;void main(){vU=textureMatrix*vec4(position,1.);vW=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}',
 fragmentShader:'uniform sampler2D tDiffuse;uniform float amt;uniform vec3 color;varying vec4 vU;varying vec3 vW;void main(){vec2 u=vU.xy/vU.w;vec3 c=vec3(0.);for(int i=0;i<9;i++){vec2 o=vec2(float(i-(i/3)*3-1),float(i/3-1))*0.0045;c+=texture2D(tDiffuse,u+o).rgb;}c/=9.;vec3 V=normalize(cameraPosition-vW);float f=pow(1.-clamp(V.y,0.,1.),2.5);gl_FragColor=vec4(c*color,amt*(0.35+0.9*f));}'};
export function mirror(g,depth,amt){const m=new Reflector(new THREE.PlaneGeometry(44,depth+16),{textureWidth:432,textureHeight:768,clipBias:0.003,shader:SHADER,multisample:0,color:0xffffff});
 m.material.uniforms.amt.value=amt;m.material.transparent=true;m.material.depthWrite=false;m.rotation.x=-Math.PI/2;m.position.set(0,0.014,(depth+16)/2-8);g.add(m);return g}
