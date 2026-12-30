/* parametric face: every expression is a set of numbers, so moods blend smoothly */
const BASE={eo:1,es:1,pu:1,happy:0,lid:0,by:0,ba:0,as:0,c:0.25,mo:0,mw:1,rd:0,wv:0,sm:0,bl:0,tr:0,sw:0};
const D={neutral:{},smile:{c:0.8,by:0.1},happy:{happy:1,c:1,mo:0.55,mw:1.15,by:0.5,bl:0.6},grin:{c:1,mo:0.35,mw:1.2,by:0.35,eo:0.85,bl:0.4},
smug:{lid:0.45,c:0.55,sm:1,by:0.1,as:0.8,ba:0.2},shock:{es:1.32,pu:0.6,by:1,mo:0.85,rd:1,c:0},surprise:{es:1.18,pu:0.8,by:0.8,mo:0.45,rd:0.7},
sad:{ba:-0.85,by:-0.1,c:-0.6,lid:0.22,es:0.95},hurt:{ba:-1,by:0.2,c:-0.45,mo:0.1,es:1.08,pu:1.08},cry:{eo:0.08,ba:-1.2,c:-0.9,mo:0.6,mw:1.05,tr:1},
teary:{ba:-1,c:-0.5,es:1.1,pu:1.14,tr:0.7,wv:0.45},angry:{ba:1.1,by:-0.45,c:-0.45,lid:0.25,mw:0.9},flat:{c:0,lid:0.28,by:-0.15},
nervous:{es:1.12,pu:0.75,ba:-0.5,by:0.3,wv:1,sw:1,c:-0.1},calm:{eo:0,c:0.6,bl:0.6,by:0.25},confused:{as:1.2,by:0.15,c:-0.15,sm:-0.6,mw:0.7},
tired:{lid:0.5,ba:-0.45,c:-0.05,by:-0.2},suspicious:{lid:0.52,as:1,ba:0.35,c:-0.15,sm:0.5},hope:{es:1.14,pu:1.15,by:0.6,ba:-0.35,c:0.55}};
export const mood=n=>Object.assign({},BASE,D[n]||{});
export const mix=(a,b,k)=>{const o={};for(const x in BASE)o[x]=a[x]+(b[x]-a[x])*k;return o};
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
export function drawFace(g,p,gx,gy,tt){g.clearRect(0,0,256,256);g.lineCap='round';g.lineJoin='round';const INK='#231815';
 const oval=(x,y,rx,ry,f)=>{g.fillStyle=f;g.beginPath();g.ellipse(x,y,Math.max(0.1,rx),Math.max(0.1,ry),0,0,7);g.fill()};
 if(p.bl>0.02){oval(46,152,23,12,`rgba(255,105,105,${0.45*p.bl})`);oval(210,152,23,12,`rgba(255,105,105,${0.45*p.bl})`)}
 for(const s of[-1,1]){const cx=128+s*48,cy=114;g.strokeStyle=INK;g.lineWidth=10;
  if(p.happy>0.5){g.beginPath();g.moveTo(cx-20,cy+7);g.quadraticCurveTo(cx,cy-24,cx+20,cy+7);g.stroke()}
  else if(p.eo<0.2){g.beginPath();g.moveTo(cx-19,cy);g.quadraticCurveTo(cx,cy+15,cx+19,cy);g.stroke()}
  else{const o=cl(p.eo,0,1),wide=cl((p.es-1.12)*7);
   if(wide>0){const k=0.56+0.44*wide;oval(cx,cy,23*p.es*k,27*p.es*o*k,'#fff');g.lineWidth=6;g.stroke()}
   const rx=13.5*p.es*p.pu,ry=19*p.es*p.pu*o,px=cx+gx*10,py=cy+gy*8,lidY=cy-21*p.es+p.lid*31;
   g.save();if(p.lid>0.05){g.beginPath();g.rect(cx-40,lidY,80,90);g.clip()}oval(px,py,rx,ry,INK);if(o>0.5){oval(px+4.5*p.pu,py-7*p.pu,4.8*p.pu,4.8*p.pu,'#fff');oval(px-4,py+7,2.2,2.2,'#fff')}g.restore();
   if(p.lid>0.05){g.strokeStyle=INK;g.lineWidth=8;g.beginPath();g.moveTo(cx-21,lidY+1);g.lineTo(cx+21,lidY+1);g.stroke()}}
  const by=72-p.by*17-(p.es-1)*34-(s>0?p.as*13:-p.as*3),inner=p.ba*13,outer=-p.ba*6;g.strokeStyle='#3a261c';g.lineWidth=8.5;
  g.beginPath();g.moveTo(cx-s*22,by+inner);g.quadraticCurveTo(cx,by-6+(inner+outer)*0.3,cx+s*23,by+outer+3);g.stroke()}
 const mx=128+p.sm*7,my=180,w=30*p.mw;g.strokeStyle=INK;g.lineWidth=9.5;
 if(p.mo<0.07){g.beginPath();if(p.wv>0.5){for(let i=0;i<=6;i++){const x=mx-w+i*w/3,y=my+(i%2?-7:5)*p.wv;i?g.lineTo(x,y):g.moveTo(x,y)}}
   else{g.moveTo(mx-w,my-p.c*9+p.sm*7);g.quadraticCurveTo(mx,my+p.c*25,mx+w,my-p.c*9-p.sm*11)}g.stroke()}
 else{const ww=w*(1-0.42*p.rd),h=5+34*p.mo,lift=p.c*9*(1-p.rd);g.beginPath();
   if(p.rd>0.6){g.ellipse(mx,my+h*0.2,ww*0.85,h*0.72,0,0,7)}else{g.moveTo(mx-ww,my-lift);g.quadraticCurveTo(mx,my-h*0.35*(p.c<0?1.8:0.5)+lift,mx+ww,my-lift);g.quadraticCurveTo(mx,my+h*1.5+lift,mx-ww,my-lift)}
   g.closePath();g.fillStyle='#4a1418';g.fill();g.lineWidth=6;g.stroke();g.save();g.clip();if(p.mo>0.25)oval(mx,my+h*0.82,ww*0.65,h*0.36,'#e2737b');if(p.c>0.4&&p.mo>0.18){g.fillStyle='#fff';g.fillRect(mx-ww,my-lift-12,ww*2,13+lift*0.4)}g.restore()}
 if(p.tr>0.05)for(const s of[-1,1]){const ph=(tt*0.8+(s>0?0.45:0))%1,x=128+s*(54+ph*6),y=134+ph*62;g.globalAlpha=cl(p.tr*1.4)*(1-ph*ph*0.7);g.fillStyle='#63c3ff';g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+15,y+30,x,y+33);g.quadraticCurveTo(x-15,y+30,x,y);g.fill();oval(x-3,y+24,3,4,'#fff');
   oval(128+s*48,133,19,5,'rgba(120,200,255,.8)');g.globalAlpha=1}
 if(p.sw>0.4){g.fillStyle='#8fd3ff';const y=44+((tt*0.7)%1)*22;g.beginPath();g.moveTo(226,y);g.quadraticCurveTo(246,y+38,226,y+42);g.quadraticCurveTo(206,y+38,226,y);g.fill()}}
/* rough mouth shapes from the letters of a spoken line */
export function viseme(ch){const c=ch.toLowerCase();if('a'===c)return[0.8,0.95,0];if('ei'.includes(c))return[0.42,1.15,0];if('oq'.includes(c))return[0.65,0.7,0.85];if('uw'.includes(c))return[0.36,0.6,0.9];
 if('mbp'.includes(c))return[0,0.8,0];if('fv'.includes(c))return[0.12,0.95,0];if(/[^a-z]/.test(c))return[0.03,0.85,0];return[0.24,0.9,0]}
