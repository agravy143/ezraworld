/* Original Meshy rig; one local GLB with walk and run, shared by both game scenes.
   Legacy explorer is retained as a loading/error fallback and for special riding poses. */
(() => {
 "use strict";
 const T=window.THREE, old=window.EzraRigs?.explorer;
 if(!old||!window.EzraGLTFLoader)return;
 const ASSET="assets/ezra-explorer-v13.glb";
 const status=window.EzraAvatarStatus={state:"idle",animations:[],error:null};
 const clamp=T.MathUtils.clamp;
 function stationary(clip){
   const c=clip.clone();
   for(const track of c.tracks){
     if(!/hips\.position$/i.test(track.name))continue;
     const a=track.values, n=track.getValueSize();
     for(let i=0;i<a.length;i+=n){a[i]=a[0];a[i+2]=a[2];}
   }
   return c;
 }
 function idleClip(walk){
   let tracks=[];
   for(const tr of walk.tracks){
     const fn=tr.createInterpolant(), a=Array.from(fn.evaluate(walk.duration*.12)), b=Array.from(fn.evaluate(walk.duration*.62));
     let result;
     if(tr.name.endsWith(".quaternion")){
       result=new T.Quaternion(...a).slerp(new T.Quaternion(...b),.5).toArray();
       tracks.push(new T.QuaternionKeyframeTrack(tr.name,[0,2],[...result,...result]));
     }else{
       result=a.map((v,i)=>(v+b[i])*.5);
       if(tr.name.endsWith(".position")){tracks.push(new T.VectorKeyframeTrack(tr.name,[0,2],[...result,...result]));}
       else tracks.push(new T.NumberKeyframeTrack(tr.name,[0,2],[...result,...result]));
     }
   }
   return new T.AnimationClip("Rest",2,tracks);
 }
 function recolor(texture,skin){
   if(!texture?.image||!["sunny","ocean"].includes(skin))return texture;
   const im=texture.image,c=document.createElement("canvas");c.width=im.width;c.height=im.height;
   const ctx=c.getContext("2d",{willReadFrequently:true});ctx.drawImage(im,0,0);
   const data=ctx.getImageData(0,0,c.width,c.height),p=data.data;
   for(let i=0;i<p.length;i+=4){const r=p[i],g=p[i+1],b=p[i+2];if(g>r*1.12&&g>b*1.15&&g>45){
     const lum=.24*r+.65*g+.11*b;
     if(skin==="sunny"){p[i]=Math.min(255,lum*1.25);p[i+1]=Math.min(255,lum*1.07);p[i+2]=lum*.55;}
     else{p[i]=lum*.63;p[i+1]=Math.min(255,lum*1.12);p[i+2]=Math.min(255,lum*1.27);}
   }}
   ctx.putImageData(data,0,0);
   const m=new T.CanvasTexture(c);m.flipY=texture.flipY;m.colorSpace=texture.colorSpace;m.anisotropy=4;return m;
 }
 window.EzraRigs.explorer=function(){
   const legacy=old(T), root=legacy.root, shell=new T.Group();root.add(shell);
   shell.visible=false;
   let model,mixer,actions={},current,loaded=false,equipped={},hand,materials=[],colors=new Map(),elapsed=0,act="",actTime=0,attached=false;
   // Preserve the original interactive equipment and the backpack even after swapping the body.
   const held=legacy.held,pack=legacy.pack,heldParent=held.parent,packParent=pack.parent,heldPos=held.position.clone(),packPos=pack.position.clone();
   function gearToNew(){
     if(attached)return;attached=true;root.add(held,pack);held.position.set(.27,.83,-.11);pack.position.set(0,1.13,.10);pack.rotation.set(0,0,0);pack.scale.setScalar(.88);
   }
   function gearToOld(){
     if(!attached)return;attached=false;heldParent.add(held);held.position.copy(heldPos);held.rotation.set(0,0,0);packParent.add(pack);pack.position.copy(packPos);pack.scale.setScalar(1);
   }
   function applySkin(){
     if(!loaded)return;const key=equipped.skin||"default";
     for(const entry of materials){const {mat,tex}=entry;let map=colors.get(key);if(!map){map=recolor(tex,key);colors.set(key,map);}mat.map=map;mat.needsUpdate=true;}
   }
   function outfit(eq){equipped=eq||{};legacy.outfit(equipped);applySkin();}
   function switchAction(next){if(next===current)return;const a=actions[next];if(!a)return;if(current)actions[current]?.fadeOut(.18);a.reset().setEffectiveWeight(1).fadeIn(.18).play();current=next;}
   status.state="loading";
   new window.EzraGLTFLoader().load(ASSET,gltf=>{
     model=gltf.scene;const size=new T.Box3().setFromObject(model).getSize(new T.Vector3());
     if(!size.y||!gltf.animations.length)throw Error("Missing model or animation");
     model.scale.setScalar(1.82/size.y);model.rotation.y=Math.PI;shell.add(model);
     model.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;o.frustumCulled=false;
       if(o.material){o.material.roughness=.83;o.material.metalness=0;if(o.material.map){o.material.map.anisotropy=4;materials.push({mat:o.material,tex:o.material.map});}}
     }if(o.isBone&&/RightHand$/i.test(o.name))hand=o;});
     const walk=stationary(gltf.animations.find(a=>/walk/i.test(a.name))||gltf.animations[0]);
     const run=stationary(gltf.animations.find(a=>/run/i.test(a.name))||walk);
     mixer=new T.AnimationMixer(model);actions={idle:mixer.clipAction(idleClip(walk)),walk:mixer.clipAction(walk),run:mixer.clipAction(run)};
     actions.idle.play();current="idle";mixer.update(0);
     loaded=true;status.state="ready";status.animations=gltf.animations.map(a=>a.name);status.mesh="skinned";applySkin();
     gearToNew();legacy.body.visible=false;shell.visible=true;
   },undefined,e=>{status.state="fallback";status.error=String(e?.message||e);console.warn("Ezra animated model unavailable; retaining local fallback.",e);});
   function animate(dt,opt={}){
     elapsed+=dt;actTime+=dt;
     // Special rides have bespoke poses in the old rig; do not break those interactions.
     const useNew=loaded&&!opt.ride&&!opt.mounted;
     shell.visible=useNew;legacy.body.visible=!useNew;
     if(!useNew){gearToOld();legacy.animate(dt,opt);return;}
     gearToNew();
     switchAction(opt.moving?(opt.running?"run":"walk"):"idle");
     mixer.update(Math.min(dt,.06));
     if(act&&actTime>2.1)act="";
     if(act&&hand){const arm=model.getObjectByName("mixamorigRightForeArm");if(arm)arm.rotateZ(Math.sin(actTime*5)*.22*Math.sin(Math.PI*clamp(actTime/2.1,0,1)));}
     root.updateMatrixWorld(true);
     if(hand){const p=hand.getWorldPosition(new T.Vector3());root.worldToLocal(p);held.position.copy(p);held.position.y-=.025;held.position.z-=.04;}
     pack.position.y=1.13+(opt.moving?Math.sin(elapsed*8)*.02:0);
   }
   function trigger(name){act=name;actTime=0;legacy.trigger(name);}
   return {...legacy,root,held,pack,outfit,animate,trigger};
 };
})();
