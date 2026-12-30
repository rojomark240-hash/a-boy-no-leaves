/* small image-based lighting environments: sky or room gradient plus bright window panels for highlights */
import * as THREE from 'three';
export function makeEnv(R){const P=new THREE.PMREMGenerator(R);
 const make=(top,mid,low,panels)=>{const s=new THREE.Scene();s.add(new THREE.Mesh(new THREE.SphereGeometry(50,32,24),new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:{a:{value:new THREE.Color(top)},b:{value:new THREE.Color(mid)},c:{value:new THREE.Color(low)}},
   vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 a,b,c;varying vec3 p;void main(){float h=normalize(p).y;gl_FragColor=vec4(h>0.?mix(b,a,h):mix(b,c,-h),1.);}'})));
  for(const [x,y,z,w,h,col,k] of panels){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(col).multiplyScalar(k),side:THREE.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)}
  return P.fromScene(s,0.02).texture};
 return {out:make('#6fb4ff','#e8f4ff','#7a8a55',[[20,30,25,12,12,'#fff2d0',5]]),
  in:make('#d8cfc4','#b9a593','#4a3428',[[14,16,28,16,12,'#fff0d8',3],[-28,10,6,10,14,'#cfe0ff',2],[0,34,0,14,14,'#ffd9a8',1.6]])}}
