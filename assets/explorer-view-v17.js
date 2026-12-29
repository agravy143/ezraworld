/* Shared camera-only touch drag, camera-relative movement, and mobile-friendly 3D materials. */
(()=>{"use strict";const T=window.THREE;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),smooth=(dt,k=15)=>1-Math.exp(-dt*k);
function drag(canvas,enabled){
 let pointer=null,dx=0,dy=0;
 canvas.style.touchAction="none";
 canvas.addEventListener("pointerdown",e=>{if(!enabled()||pointer||e.button>0)return;e.preventDefault();pointer={id:e.pointerId,x:e.clientX,y:e.clientY};try{canvas.setPointerCapture(e.pointerId)}catch(_){}});
 canvas.addEventListener("pointermove",e=>{if(!pointer||pointer.id!==e.pointerId)return;if(!enabled()){pointer=null;dx=dy=0;return;}e.preventDefault();let scale=Math.PI*2/Math.max(480,Math.min(innerWidth,innerHeight)*1.48);dx-=(e.clientX-pointer.x)*scale;dy+=(e.clientY-pointer.y)*scale*.65;pointer.x=e.clientX;pointer.y=e.clientY;});
 const release=e=>{if(pointer?.id===e.pointerId)pointer=null;};
 for(const n of ["pointerup","pointercancel","lostpointercapture"])canvas.addEventListener(n,release);
 function reset(){pointer=null;dx=dy=0;}window.addEventListener("blur",reset);document.addEventListener("visibilitychange",()=>{if(document.hidden)reset();});
 return {reset,get active(){return !!pointer;},step(dt,yaw,pitch){let f=smooth(dt,20),x=dx*f,y=dy*f;dx-=x;dy-=y;return [yaw+x,clamp(pitch+y,-1.20,1.06)];}};
}
function vector(yaw,side,forward){let n=Math.max(1,Math.hypot(side,forward));return {x:(Math.cos(yaw)*side-Math.sin(yaw)*forward)/n,z:(-Math.sin(yaw)*side-Math.cos(yaw)*forward)/n};}
const forward=(yaw,pitch)=>new T.Vector3(-Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch));
function camera(camera,dt,{x,y,z,yaw,pitch,first,eye=1.7,distance=4.6,force=false,ground=null,clear=null,ceiling=null}){
 const pivot=new T.Vector3(x,y+eye,z),dir=forward(yaw,pitch);
 if(first){camera.position.copy(pivot);camera.lookAt(pivot.clone().add(dir));}
 else{
  // Keep a fixed orbit radius whenever the terrain and room permit it. Retract immediately at obstructions.
  let safe=distance;for(let d=.2;d<=distance;d+=.18){let p=pivot.clone().addScaledVector(dir,-d);
   if((ground&&p.y<ground(p.x,p.z)+.26)||(clear&&!clear(p.x,p.z))||(ceiling&&p.y>ceiling(p.x,p.z)-.2)){safe=Math.max(.15,d-.23);break;}}
  let desired=pivot.clone().addScaledVector(dir,-safe);
  if(force||dt<=0||camera.position.distanceTo(pivot)>distance+1.3||safe<distance-.1)camera.position.copy(desired);
  else camera.position.lerp(desired,smooth(dt,12));
  if(ground)camera.position.y=Math.max(camera.position.y,ground(camera.position.x,camera.position.z)+.28);
  if(clear&&!clear(camera.position.x,camera.position.z))camera.position.copy(desired);
  // Look exactly along the orbit line toward the pivot; pitch is preserved even while stopped.
  camera.lookAt(pivot);
 }camera.updateMatrixWorld();
}
const textures=new Map();function texture(type){
 if(textures.has(type))return textures.get(type);
 const c=document.createElement("canvas");c.width=c.height=256;const ctx=c.getContext("2d"),im=ctx.createImageData(256,256);let seed=9762;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 for(let y=0;y<256;y++)for(let x=0;x<256;x++){let i=(y*256+x)*4;let value=type==="wood"?208+17*Math.sin(y*.31+Math.sin(x*.035)*1.7)+12*Math.sin(y*1.2+Math.sin(x*.018)*2)-((y%64)<2?45:0)+rand()*19:type==="stone"?203+20*Math.sin(x*.11+y*.035)+17*Math.sin(y*.39+Math.sin(x*.05)*2.1)+rand()*32:228+Math.sin(x*.13+y*.23)*8+rand()*20;value=clamp(value,75,255);im.data[i]=im.data[i+1]=im.data[i+2]=value;im.data[i+3]=255;}
 ctx.putImageData(im,0,0);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;textures.set(type,t);return t;
}
function material(color,type){const map=texture(type);return window.EzraFoundation.surface({color,map,bumpMap:map,bumpScale:type==="stone"?.10:type==="sand"?.035:.045});}
function sky(scene,radius=145){
 const material=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{sun:{value:new T.Vector3(-.76,.32,.55).normalize()},top:{value:new T.Color("#4388bf")},horizon:{value:new T.Color("#f9c997")}},vertexShader:`varying vec3 vDir;void main(){vDir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec3 vDir;uniform vec3 sun;uniform vec3 top;uniform vec3 horizon;
 float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
 void main(){vec3 d=normalize(vDir);float h=max(0.,d.y),s=max(0.,dot(d,sun));vec3 col=mix(horizon,top,pow(h,.55));float cloud=noise(d.xz/(.22+h)*5.)*.66+noise(d.xz/(.22+h)*14.)*.27;col=mix(col,vec3(1.,.86,.69),smoothstep(.55,.77,cloud)*smoothstep(.01,.14,h)*.48);col+=vec3(1.,.59,.28)*pow(s,8.)*.18+vec3(1.,.79,.42)*pow(s,110.)*.8+vec3(1.,.95,.74)*smoothstep(.9994,.9998,s)*1.4;gl_FragColor=vec4(col,1.);#include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`.replace(";}#include",";}\n#include").replace(";#include",";\n#include")});
 const dome=new T.Mesh(new T.SphereGeometry(radius,40,24),material);dome.frustumCulled=false;dome.renderOrder=-1000;scene.add(dome);return dome;
}
function shadowProxy(parent,x,y,z,height){const mat=new T.MeshStandardMaterial({color:0xffffff,colorWrite:false,depthWrite:false});const trunk=new T.Mesh(new T.CylinderGeometry(.16,.27,Math.max(.4,height*.65),5),mat),crown=new T.Mesh(new T.IcosahedronGeometry(1,1),mat);trunk.position.set(x,y+height*.32,z);crown.position.set(x,y+height*.69,z);crown.scale.set(height*.27,height*.35,height*.27);for(const o of [trunk,crown]){o.castShadow=true;o.userData.shadowProxy=true;parent.add(o);}}
window.EzraViewV17={drag,vector,camera,texture,material,sky,shadowProxy,clamp};
})();
