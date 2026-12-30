/* Articulated 2.5D humpback mesh: body flex, fluke beat, pectoral sweep, rolls and turns.
   Uses the existing whale artwork. Breathing cycle stays on the 15s Calm Cove clock. */
(()=>{"use strict";
const TAU=Math.PI*2;
const reduced=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;
let canvas=null,gl=null,ctx2d=null,img=null,ready=false,W=0,H=0,dpr=1,bounds=null,spout=[];
let prog=null,tex=null,posBuf=null,uvBuf=null,idxBuf=null,indexCount=0,cols=28,rows=12;

function compile(type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s)||"shader");return s;}
function load(){
 if(img)return Promise.resolve(img);
 img=new Image();
 return new Promise((resolve,reject)=>{img.onload=()=>{measure();buildMesh();ready=true;resolve(img);};img.onerror=reject;img.src="assets/calm-nature-whale.png";});
}
function measure(){
 const c=document.createElement("canvas");c.width=img.naturalWidth;c.height=img.naturalHeight;const g=c.getContext("2d",{willReadFrequently:true});g.drawImage(img,0,0);
 const data=g.getImageData(0,0,c.width,c.height).data;let x0=c.width,y0=c.height,x1=0,y1=0;
 for(let y=0;y<c.height;y+=2)for(let x=0;x<c.width;x+=2){if(data[(y*c.width+x)*4+3]>24){if(x<x0)x0=x;if(y<y0)y0=y;if(x>x1)x1=x;if(y>y1)y1=y;}}
 bounds={x0,y0,x1,y1,w:x1-x0+1,h:y1-y0+1};
}
function resize(){
 if(!canvas)return;const r=canvas.getBoundingClientRect();W=Math.max(1,r.width);H=Math.max(1,r.height);dpr=Math.min(devicePixelRatio||1,2);
 canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr);
 if(gl)gl.viewport(0,0,canvas.width,canvas.height);
 else if(ctx2d)ctx2d.setTransform(dpr,0,0,dpr,0,0);
}
function cycle(time){
 const q=(Math.cos(time/15*TAU)+1)/2;
 const travel=Math.sin(time/15*TAU);
 return {q,travel,x:0.18+travel*0.16,y:0.22+q*0.42,dir:travel>=0?1:-1,turn:0.55+0.45*Math.min(1,Math.abs(Math.cos(time/15*TAU))*2.2)};
}
function posePrompt(q){
 if(q<0.27)return "The whale is near the surface. Take a comfortable breath.";
 if(q<0.7)return "Breathe out gently.";
 return "Breathe normally while the whale swims.";
}
function buildMesh(){
 if(!gl||!bounds)return;
 const vs=`attribute vec2 aPos;attribute vec2 aUv;varying vec2 vUv;uniform vec2 uRes;void main(){vUv=aUv;vec2 p=aPos/uRes*2.0-1.0;gl_Position=vec4(p.x,-p.y,0.0,1.0);}`;
 const fs=`precision mediump float;varying vec2 vUv;uniform sampler2D uTex;void main(){vec4 c=texture2D(uTex,vUv);if(c.a<0.04)discard;gl_FragColor=c;}`;
 prog=gl.createProgram();gl.attachShader(prog,compile(gl.VERTEX_SHADER,vs));gl.attachShader(prog,compile(gl.FRAGMENT_SHADER,fs));gl.linkProgram(prog);
 tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);
 const uvs=[],idx=[];
 for(let y=0;y<=rows;y++)for(let x=0;x<=cols;x++){
  uvs.push((bounds.x0+bounds.w*x/cols)/img.naturalWidth,(bounds.y0+bounds.h*y/rows)/img.naturalHeight);
 }
 for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
  const i=y*(cols+1)+x;idx.push(i,i+1,i+cols+1,i+1,i+cols+2,i+cols+1);
 }
 indexCount=idx.length;posBuf=gl.createBuffer();uvBuf=gl.createBuffer();idxBuf=gl.createBuffer();
 gl.bindBuffer(gl.ARRAY_BUFFER,uvBuf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(uvs),gl.STATIC_DRAW);
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,idxBuf);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(idx),gl.STATIC_DRAW);
}
function deform(time){
 const slow=reduced(),c=cycle(time),amp=slow?0.4:1,beat=time*(slow?1.15:2.05);
 const whaleW=Math.min(W*(W<520?0.86:0.72),H*1.25),whaleH=whaleW*(bounds.h/bounds.w);
 const cx=Math.max(whaleW*0.52,Math.min(W-whaleW*0.52,W*(0.50+c.travel*0.12)));
 const cy=Math.max(whaleH*0.58,Math.min(H-whaleH*0.58,H*c.y));
 const roll=Math.sin(time/15*TAU)*0.08*amp+Math.sin(beat*0.5)*0.03*amp;
 const cos=Math.cos(roll),sin=Math.sin(roll);
 const pos=new Float32Array((cols+1)*(rows+1)*2);
 let n=0;
 for(let y=0;y<=rows;y++)for(let x=0;x<=cols;x++){
  const u=x/cols,v=y/rows;
  const tail=Math.pow(1-u,1.25),head=Math.pow(u,2.1);
  const flex=Math.sin(beat-u*4.4)*tail*whaleH*0.10*amp;
  const nod=Math.sin(beat*0.5+0.4)*head*whaleH*0.02*amp;
  const fluke=u<0.18?(v-0.5)*Math.sin(beat)*whaleH*0.22*amp*(1-u/0.18):0;
  const fin=(u>0.40&&u<0.70&&v>0.52)?Math.sin(beat*0.85+0.6)*(v-0.52)*whaleH*0.55*amp:0;
  let lx=(-0.5+u)*whaleW*c.dir*c.turn;
  let ly=(-0.5+v)*whaleH+flex+nod+fluke+fin;
  const rx=lx*cos-ly*sin, ry=lx*sin+ly*cos;
  pos[n++]=cx+rx;pos[n++]=cy+ry;
 }
 return {pos,c,whaleW,whaleH,cx,cy};
}
function drawSpout2d(target,x,y,q){
 if(q>0.3){spout.length=0;return;}
 if(!reduced()&&spout.length<18&&Math.random()<0.45)spout.push({x:x+(Math.random()-0.5)*10,y:y,vx:(Math.random()-0.5)*18,vy:-40-Math.random()*50,life:0.7+Math.random()*0.4,age:0});
 for(const p of spout){p.age+=0.016;p.x+=p.vx*0.016;p.y+=p.vy*0.016;p.vy+=28*0.016;const a=Math.max(0,1-p.age/p.life);target.fillStyle="rgba(230,244,255,"+(a*0.55)+")";target.beginPath();target.ellipse(p.x,p.y,3+p.age*10,5+p.age*14,0,0,TAU);target.fill();}
 spout=spout.filter(p=>p.age<p.life);
}
function draw(time){
 if(!canvas)return;if(!gl&&!ctx2d)resize();
 if(!ready||!bounds){if(gl){gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);}else ctx2d?.clearRect(0,0,W,H);return;}
 const mesh=deform(time);
 if(gl&&prog){
  gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
  gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
  gl.useProgram(prog);
  gl.uniform2f(gl.getUniformLocation(prog,"uRes"),W,H);
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex);gl.uniform1i(gl.getUniformLocation(prog,"uTex"),0);
  gl.bindBuffer(gl.ARRAY_BUFFER,posBuf);gl.bufferData(gl.ARRAY_BUFFER,mesh.pos,gl.DYNAMIC_DRAW);
  const aPos=gl.getAttribLocation(prog,"aPos"),aUv=gl.getAttribLocation(prog,"aUv");
  gl.enableVertexAttribArray(aPos);gl.vertexAttribPointer(aPos,2,gl.FLOAT,false,0,0);
  gl.bindBuffer(gl.ARRAY_BUFFER,uvBuf);gl.enableVertexAttribArray(aUv);gl.vertexAttribPointer(aUv,2,gl.FLOAT,false,0,0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,idxBuf);gl.drawElements(gl.TRIANGLES,indexCount,gl.UNSIGNED_SHORT,0);
 }else if(ctx2d){
  ctx2d.clearRect(0,0,W,H);
  ctx2d.drawImage(img,bounds.x0,bounds.y0,bounds.w,bounds.h,mesh.cx-mesh.whaleW/2,mesh.cy-mesh.whaleH/2,mesh.whaleW,mesh.whaleH);
 }
}
function attach(el){
 canvas=el;
 gl=canvas.getContext("webgl",{alpha:true,premultipliedAlpha:false,antialias:true});
 if(!gl)ctx2d=canvas.getContext("2d");
 resize();
 load().then(()=>{resize();draw(0);}).catch(()=>{});
}
window.EzraCalmWhale={attach,resize,draw,cycle,posePrompt,load,get ready(){return ready}};
window.addEventListener("resize",()=>{if(canvas)resize();});
})();
