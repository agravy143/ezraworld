/* BuiltForMe — shared renderer, simulation clock and model catalog.
 * Gameplay/state stays in the scene controllers. No remote dependencies. */
(() => {
"use strict";
const T = window.THREE;
if (!T || !window.EzraGLTFLoader) throw new Error("Full Three.js engine required");
const catalog = Object.freeze({
  "explorer": Object.freeze({url:"assets/ezra-explorer-v13.glb",height:1.82,heading:Math.PI,kind:"character",sockets:{hand:"mixamorigRightHand",back:"mixamorigSpine2",head:"mixamorigHead"}})
,
  "stuffy-bear": Object.freeze({url:"assets/stuffy-bear-v16.glb",height:1.04,heading:Math.PI,kind:"companion"}),
  "stuffy-elafee": Object.freeze({url:"assets/stuffy-elafee-v15.glb",height:1.12,heading:Math.PI,kind:"companion"}),
  "stuffy-chomper": Object.freeze({url:"assets/stuffy-chomper-v15.glb",height:1.12,heading:Math.PI,kind:"companion"}),
  "stuffy-spiney": Object.freeze({url:"assets/stuffy-spiney-v16.glb",height:1.08,heading:Math.PI,kind:"companion"}),
  "stuffy-toot": Object.freeze({url:"assets/stuffy-toot-v15.glb",height:1.12,heading:Math.PI,kind:"companion"}),
  "stuffy-toottoot": Object.freeze({url:"assets/stuffy-toottoot-v15.glb",height:0.65,heading:Math.PI,kind:"companion"})
});
const pending=new Map(), state={engine:T.REVISION,assets:{},scenes:{},legacyGeometry:true};
const profiles={
  clubhouse:{maxRatio:1.5,exposure:1,shadows:true},
  island:{maxRatio:1.35,exposure:1.03,shadows:false},
  sanctuary:{maxRatio:1.5,exposure:1,shadows:true}
};
function renderer(name,options={}){
  const profile=profiles[name];if(!profile)throw new Error("Unknown scene "+name);
  const r=new T.WebGLRenderer({alpha:false,antialias:true,powerPreference:"high-performance",...options});
  const max=Math.min(window.devicePixelRatio||1,profile.maxRatio),min=Math.min(max,.65);
  r.setPixelRatio(max);r.outputColorSpace=T.SRGBColorSpace;r.toneMapping=T.ACESFilmicToneMapping;
  r.toneMappingExposure=profile.exposure;r.shadowMap.enabled=profile.shadows;r.shadowMap.type=T.PCFSoftShadowMap;
  const stat=state.scenes[name]={pixelRatio:max,frames:0,drawCalls:0,triangles:0,contextLost:false};
  const nativeRender=r.render.bind(r);let ratio=max,elapsed=0,samples=0,previous=0,fast=0;
  r.domElement.addEventListener("webglcontextlost",e=>{e.preventDefault();stat.contextLost=true;});
  r.domElement.addEventListener("webglcontextrestored",()=>{stat.contextLost=false;previous=0;});
  r.render=(scene,camera)=>{
    if(stat.contextLost)return;
    const now=performance.now(),delta=previous?now-previous:0;previous=now;
    if(delta>0&&delta<1500&&!document.hidden){elapsed+=delta;samples++;}
    nativeRender(scene,camera);stat.frames++;stat.drawCalls=r.info.render.calls;stat.triangles=r.info.render.triangles;
    if(samples>=24){
      const ms=elapsed/samples;stat.frameMs=Math.round(ms);
      let next=ratio;
      if(ms>40){next=Math.max(min,ratio-.15);fast=0;}
      else if(ms<21&&++fast>=4){next=Math.min(max,ratio+.10);fast=0;}
      else if(ms>=21)fast=0;
      if(Math.abs(next-ratio)>.01){ratio=next;r.setPixelRatio(ratio);stat.pixelRatio=ratio;}
      elapsed=0;samples=0;
    }
  };
  return r;
}
// Subdivide elapsed real time instead of discarding movement time on slower devices.
// A long pause (background tab, suspend) is deliberately not simulated.
function advance(now,previous,step){
  if(!previous||document.hidden)return;
  const elapsed=(now-previous)/1000;
  if(!Number.isFinite(elapsed)||elapsed<=0||elapsed>3)return;
  const budget=Math.min(elapsed,.75);
  const n=Math.max(1,Math.ceil(budget/.033));const dt=budget/n;
  for(let i=0;i<n;i++)step(dt);
}
function surface(options={}){
  return new T.MeshStandardMaterial({roughness:.86,metalness:0,...options});
}
function shadowSun(light,{radius=10,mapSize=1024,far=45}={}){
  light.castShadow=true;light.shadow.mapSize.set(mapSize,mapSize);
  Object.assign(light.shadow.camera,{left:-radius,right:radius,top:radius,bottom:-radius,near:.5,far});
  light.shadow.normalBias=.035;light.shadow.bias=-.00015;
  light.shadow.camera.updateProjectionMatrix();
}
function load(id){
  const entry=catalog[id];if(!entry)return Promise.reject(new Error("Unknown model "+id));
  if(!pending.has(id)){
    state.assets[id]={state:"loading",url:entry.url};
    const task=new T.LoadingManager();
    const promise=new window.EzraGLTFLoader(task).loadAsync(entry.url).then(gltf=>{
      const box=new T.Box3().setFromObject(gltf.scene),height=box.max.y-box.min.y;
      if(!Number.isFinite(height)||height<=0)throw new Error("Invalid model bounds: "+id);
      state.assets[id]={state:"ready",url:entry.url,animations:gltf.animations.map(a=>a.name)};
      return gltf;
    }).catch(e=>{pending.delete(id);state.assets[id]={state:"error",url:entry.url,error:String(e.message||e)};throw e;});
    pending.set(id,promise);
  }
  return pending.get(id).then(gltf=>{
    // SkeletonUtils clones bones and binding; material instances are owned by the caller.
    const scene=window.EzraCloneSkeleton(gltf.scene);
    scene.traverse(o=>{if(o.isMesh){o.material=Array.isArray(o.material)?o.material.map(m=>m.clone()):o.material.clone();o.castShadow=true;o.receiveShadow=true;}});
    const size=new T.Box3().setFromObject(scene).getSize(new T.Vector3());
    scene.scale.setScalar(entry.height/size.y);scene.rotation.y=entry.heading||0;
    return {scene,animations:gltf.animations,entry,socket(name){const bone=entry.sockets?.[name];return bone?scene.getObjectByName(bone):undefined;}};
  });
}
window.EzraFoundation=Object.freeze({renderer,advance,surface,shadowSun,load,catalog,state});
})();
