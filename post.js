import {THREE} from './lib.js';
/* HDR scene -> bloom pyramid -> composite: occlusion, depth of field, haze, bloom, filmic grade, vignette */
export function makePost(R,W,H){const hdr=(w,h,extra)=>new THREE.WebGLRenderTarget(w,h,Object.assign({type:THREE.HalfFloatType,depthBuffer:false},extra));
 const rt=new THREE.WebGLRenderTarget(W,H,{type:THREE.HalfFloatType,samples:4});rt.depthTexture=new THREE.DepthTexture(W,H,THREE.UnsignedIntType);
 const q=W>>2,qh=H>>2,a1=hdr(q,qh),b1=hdr(q,qh),a2=hdr(q>>1,qh>>1),b2=hdr(q>>1,qh>>1);
 const qs=new THREE.Scene(),qc=new THREE.OrthographicCamera(-1,1,1,-1,0,1),quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2));qs.add(quad);
 const pass=(m,target)=>{quad.material=m;R.setRenderTarget(target);R.render(qs,qc)};
 const vs='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
 const sm=(uniforms,fragmentShader)=>new THREE.ShaderMaterial({uniforms,vertexShader:vs,fragmentShader,depthTest:false,depthWrite:false});
 const bright=sm({t:{value:rt.texture},px:{value:new THREE.Vector2(1/W,1/H)}},`varying vec2 v;uniform sampler2D t;uniform vec2 px;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(float(i-(i/2)*2)-0.5,float(i/2)-0.5)*2.*px;c+=min(texture2D(t,v+o).rgb,vec3(6.));}c*=0.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(1.4,2.5,l),1.);}`);
 const blur=sm({t:{value:null},d:{value:new THREE.Vector2()}},`varying vec2 v;uniform sampler2D t;uniform vec2 d;void main(){vec3 c=texture2D(t,v).rgb*0.227;c+=(texture2D(t,v+d*1.385).rgb+texture2D(t,v-d*1.385).rgb)*0.316;c+=(texture2D(t,v+d*3.231).rgb+texture2D(t,v-d*3.231).rgb)*0.070;gl_FragColor=vec4(c,1.);}`);
 const U={tColor:{value:rt.texture},tDepth:{value:rt.depthTexture},tB1:{value:a1.texture},tB2:{value:a2.texture},px:{value:new THREE.Vector2(1/W,1/H)},near:{value:0.5},far:{value:220},focus:{value:12},kpx:{value:H},ao:{value:0.6},dof:{value:6},tint:{value:new THREE.Vector3(1,1,1)},sat:{value:1.06},expo:{value:1},vig:{value:0.3},fade:{value:1},bloom:{value:0.55},fogCol:{value:new THREE.Color('#bfe0ff')},fog:{value:new THREE.Vector3(20,60,0)},contrast:{value:0.16}};
 const comp=sm(U,`varying vec2 v;uniform sampler2D tColor,tDepth,tB1,tB2;uniform vec2 px;uniform float near,far,focus,kpx,ao,dof,sat,expo,vig,fade,bloom,contrast;uniform vec3 tint,fogCol,fog;
 float lin(vec2 u){float d=texture2D(tDepth,u).x;return near*far/(far-d*(far-near));}
 vec3 neutral(vec3 c){float x=min(c.r,min(c.g,c.b));float off=x<0.08?x-6.25*x*x:0.04;c-=off;float pk=max(c.r,max(c.g,c.b));if(pk<0.76)return c;float d=0.24;float np=1.-d*d/(pk+d-0.76);c*=np/pk;float g=1.-1./(0.15*(pk-np)+1.);return mix(c,vec3(np),g);}
 vec3 srgb(vec3 c){return mix(c*12.92,1.055*pow(c,vec3(1./2.4))-0.055,step(0.0031308,c));}
 void main(){float z=lin(v);vec3 c=texture2D(tColor,v).rgb;float coc=clamp(abs(z-focus)/max(z,focus)*2.2-0.35,0.,1.)*dof;
  if(coc>0.7){vec3 s=c;float n=1.;for(int i=0;i<12;i++){float a=float(i)*2.39996;float r=sqrt((float(i)+0.7)/12.)*coc;vec2 u=v+vec2(cos(a),sin(a))*r*px;float w=(lin(u)<z-1.&&z>focus)?0.25:1.;s+=texture2D(tColor,u).rgb*w;n+=w;}c=s/n;}
  float rad=clamp(0.42*kpx/z,4.,kpx*0.045);float occ=0.;float h=fract(sin(dot(v,vec2(12.9898,78.233)))*43758.5453);
  for(int i=0;i<8;i++){float a=(float(i)+h*0.6)*0.3927;vec2 o=vec2(cos(a),sin(a))*rad*(0.3+0.7*fract(float(i)*0.618+h*0.3))*px;float p=lin(v+o),q=lin(v-o);float d=z-(p+q)*0.5;occ+=smoothstep(0.015,0.3,d)*(1.-smoothstep(0.9,2.2,max(abs(z-p),abs(z-q))));}
  c*=1.-ao*min(occ/5.5,1.)*(1.-smoothstep(0.,4.,coc))*(1.-smoothstep(0.75,1.5,dot(c,vec3(0.2126,0.7152,0.0722))));
  if(z<far*0.9)c=mix(c,fogCol,fog.z*smoothstep(fog.x,fog.y,z));
  c+=(texture2D(tB1,v).rgb*0.6+texture2D(tB2,v).rgb*0.8)*bloom;
  c=neutral(c*expo*tint*1.04);float l=dot(c,vec3(0.2126,0.7152,0.0722));c=mix(vec3(l),c,sat);
  c*=mix(vec3(0.965,0.985,1.045),vec3(1.025,1.0,0.975),smoothstep(0.03,0.45,l));
  vec2 q=v-0.5;c*=1.-vig*smoothstep(0.08,0.55,dot(q,q));c*=fade;
  vec3 g=srgb(clamp(c,0.,1.));g=mix(g,g*g*(3.-2.*g),contrast);
  gl_FragColor=vec4(g+(h-0.5)/255.,1.);}`);
 return {U,render(scene,cam){U.kpx.value=H/(2*Math.tan(cam.fov*Math.PI/360));R.setRenderTarget(rt);R.render(scene,cam);
   pass(bright,a1);const B=(src,tmp,w,h)=>{blur.uniforms.t.value=src.texture;blur.uniforms.d.value.set(1.3/w,0);pass(blur,tmp);blur.uniforms.t.value=tmp.texture;blur.uniforms.d.value.set(0,1.3/h);pass(blur,src)};
   B(a1,b1,q,qh);blur.uniforms.t.value=a1.texture;blur.uniforms.d.value.set(0,0);pass(blur,a2);B(a2,b2,q>>1,qh>>1);B(a2,b2,q>>1,qh>>1);pass(comp,null)}}}
