/* Calm Cove sensory play: full-screen slime, finger glitter, ripple pond.
   Local canvas/WebGL only. No network, scores, or saved-progress writes. */
(()=>{"use strict";
const reduced=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const TAU=Math.PI*2;

function compile(gl,type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s)||"shader");return s;}
function program(gl,vs,fs){const p=gl.createProgram();gl.attachShader(p,compile(gl,gl.VERTEX_SHADER,vs));gl.attachShader(p,compile(gl,gl.FRAGMENT_SHADER,fs));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p)||"link");return p;}
const VS=`attribute vec2 a;varying vec2 v;void main(){v=a*0.5+0.5;gl_Position=vec4(a,0.0,1.0);}`;
const HEIGHT_FS=`precision mediump float;varying vec2 v;uniform sampler2D uH;uniform vec2 uT;uniform vec3 uDeep;uniform vec3 uLite;uniform vec3 uBg;uniform float uSpec;uniform float uShine;uniform float uSee;
void main(){
 float h=texture2D(uH,v).r;
 float hx=texture2D(uH,v+vec2(uT.x,0.0)).r-texture2D(uH,v-vec2(uT.x,0.0)).r;
 float hy=texture2D(uH,v+vec2(0.0,uT.y)).r-texture2D(uH,v-vec2(0.0,uT.y)).r;
 vec3 n=normalize(vec3(-hx*uShine,-hy*uShine,1.0));
 vec3 L=normalize(vec3(-0.38,0.62,0.78));
 vec3 V=vec3(0.0,0.0,1.0);
 float diff=max(dot(n,L),0.0);
 float spec=pow(max(dot(n,normalize(L+V)),0.0),uSpec);
 float fres=pow(1.0-max(n.z,0.0),2.4);
 float thick=smoothstep(0.08,0.92,h);
 vec3 gel=mix(uDeep,uLite,diff*0.72+h*0.28);
 gel+=vec3(1.0,0.98,0.92)*spec*(0.35+0.65*thick);
 gel+=vec3(0.75,0.95,1.0)*fres*0.28;
 float alpha=mix(0.42,0.96,thick)*uSee+0.04;
 vec3 col=mix(uBg,gel,clamp(alpha,0.0,1.0));
 float shadow=smoothstep(0.0,0.35,h)*0.18;
 col*=1.0-shadow*(1.0-diff);
 gl_FragColor=vec4(col,1.0);
}`;
const WATER_FS=`precision mediump float;varying vec2 v;uniform sampler2D uH;uniform vec2 uT;uniform float uTime;
void main(){
 float h=texture2D(uH,v).r;
 float hx=texture2D(uH,v+vec2(uT.x,0.0)).r-texture2D(uH,v-vec2(uT.x,0.0)).r;
 float hy=texture2D(uH,v+vec2(0.0,uT.y)).r-texture2D(uH,v-vec2(0.0,uT.y)).r;
 vec3 n=normalize(vec3(-hx*9.0,-hy*9.0,1.0));
 vec3 L=normalize(vec3(-0.25,0.7,0.68));
 float diff=max(dot(n,L),0.0);
 float spec=pow(max(dot(n,normalize(L+vec3(0.0,0.0,1.0))),0.0),48.0);
 float fres=pow(1.0-max(n.z,0.0),3.0);
 vec2 refr=v+n.xy*0.035;
 float depth=smoothstep(0.0,1.0,v.y);
 vec3 deep=mix(vec3(0.05,0.22,0.28),vec3(0.10,0.42,0.40),depth);
 vec3 sky=mix(vec3(0.55,0.78,0.82),vec3(0.86,0.93,0.90),v.y);
 vec3 water=mix(deep,sky,0.18+0.22*diff+fres*0.35);
 float caustic=sin((refr.x*38.0+uTime*0.7)+sin(refr.y*26.0-uTime*0.5))*0.5+0.5;
 water+=vec3(0.18,0.28,0.22)*caustic*0.12*(0.4+diff);
 float crest=smoothstep(0.02,0.12,abs(h-0.5));
 water+=vec3(0.95,0.98,1.0)*spec*0.55;
 water+=vec3(0.82,0.95,0.92)*crest*0.42;
 gl_FragColor=vec4(water,1.0);
}`;

function makeGL(canvas){
 const gl=canvas.getContext("webgl",{alpha:false,antialias:false,premultipliedAlpha:false,preserveDrawingBuffer:true});
 if(!gl)return null;
 const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
 const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 return {gl,buf,tex};
}

function bindQuad(state,prog){const {gl,buf}=state;gl.useProgram(prog);const loc=gl.getAttribLocation(prog,"a");gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);}

class HeightView{
 constructor(canvas,mode){
  this.canvas=canvas;this.mode=mode;this.state=makeGL(canvas);this.ok=!!this.state;
  if(!this.ok){this.ctx=canvas.getContext("2d");return;}
  const {gl}=this.state;this.prog=program(gl,VS,mode==="water"?WATER_FS:HEIGHT_FS);this.bytes=null;this.tw=0;this.th=0;
 }
 resize(w,h,dpr){this.canvas.width=Math.max(1,Math.round(w*dpr));this.canvas.height=Math.max(1,Math.round(h*dpr));this.canvas.style.width=w+"px";this.canvas.style.height=h+"px";if(this.ok)this.state.gl.viewport(0,0,this.canvas.width,this.canvas.height);}
 upload(field,tw,th){
  if(!this.ok)return;
  const {gl,tex}=this.state;if(!this.bytes||this.tw!==tw||this.th!==th){this.bytes=new Uint8Array(tw*th);this.tw=tw;this.th=th;}
  for(let i=0;i<field.length;i++)this.bytes[i]=clamp(field[i]*255,0,255);
  gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.LUMINANCE,tw,th,0,gl.LUMINANCE,gl.UNSIGNED_BYTE,this.bytes);
 }
 draw(time,palette){
  if(!this.ok)return;
  const {gl}=this.state;bindQuad(this.state,this.prog);
  gl.uniform1i(gl.getUniformLocation(this.prog,"uH"),0);
  gl.uniform2f(gl.getUniformLocation(this.prog,"uT"),1/this.tw,1/this.th);
  if(this.mode==="water")gl.uniform1f(gl.getUniformLocation(this.prog,"uTime"),time);
  else{
   gl.uniform3fv(gl.getUniformLocation(this.prog,"uDeep"),palette.deep);
   gl.uniform3fv(gl.getUniformLocation(this.prog,"uLite"),palette.lite);
   gl.uniform3fv(gl.getUniformLocation(this.prog,"uBg"),palette.bg);
   gl.uniform1f(gl.getUniformLocation(this.prog,"uSpec"),palette.spec);
   gl.uniform1f(gl.getUniformLocation(this.prog,"uShine"),palette.shine);
   gl.uniform1f(gl.getUniformLocation(this.prog,"uSee"),palette.see);
  }
  gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
 }
 fallback2d(field,tw,th,paint){if(this.ok||!this.ctx)return;paint(this.ctx,this.canvas,field,tw,th);}
}

function idx(x,y,w){return y*w+x;}

class Slime{
 constructor(canvas){
  this.canvas=canvas;this.view=new HeightView(canvas,"slime");this.pointers=new Map();this.t=0;this.hue=158;
  this.palettes={
   158:{deep:[0.07,0.32,0.28],lite:[0.55,0.92,0.72],bg:[0.08,0.16,0.18]},
   205:{deep:[0.08,0.22,0.40],lite:[0.55,0.82,0.98],bg:[0.07,0.12,0.18]},
   280:{deep:[0.22,0.12,0.36],lite:[0.82,0.68,0.98],bg:[0.12,0.09,0.16]},
   28:{deep:[0.38,0.22,0.08],lite:[0.98,0.82,0.42],bg:[0.16,0.12,0.08]}
  };
 }
 setHue(h){this.hue=h;}
 resize(w,h){
  this.W=w;this.H=h;this.dpr=Math.min(devicePixelRatio||1,2);this.view.resize(w,h,this.dpr);
  const long=Math.max(w,h);this.tw=w>=h?96:72;this.th=Math.round(this.tw*h/w);this.th=clamp(this.th,64,140);
  const n=this.tw*this.th;this.h=new Float32Array(n);this.v=new Float32Array(n);this.tmp=new Float32Array(n);
  this.reset();
 }
 reset(){if(!this.h)return;for(let i=0;i<this.h.length;i++){this.h[i]=0.62+0.04*Math.sin(i*0.17);this.v[i]=0;}this.pointers.clear();}
 down(id,x,y){this.pointers.set(id,{x,y,px:x,py:y,down:true});this.poke(x,y,0.22,reduced()?0.55:1);}
 move(id,x,y){const p=this.pointers.get(id);if(!p)return;this.drag(p.x,p.y,x,y);p.px=p.x;p.py=p.y;p.x=x;p.y=y;}
 up(id){this.pointers.delete(id);}
 cell(x,y){return [clamp(x/this.W*(this.tw-1),0,this.tw-1),clamp(y/this.H*(this.th-1),0,this.th-1)];}
 poke(x,y,radius,power){
  const [cx,cy]=this.cell(x,y),rx=radius*this.tw,ry=radius*this.th;
  const x0=Math.max(1,Math.floor(cx-rx*2)),x1=Math.min(this.tw-2,Math.ceil(cx+rx*2));
  const y0=Math.max(1,Math.floor(cy-ry*2)),y1=Math.min(this.th-2,Math.ceil(cy+ry*2));
  for(let yy=y0;yy<=y1;yy++)for(let xx=x0;xx<=x1;xx++){
   const dx=(xx-cx)/rx,dy=(yy-cy)/ry,d=dx*dx+dy*dy;if(d>4)continue;
   const w=Math.exp(-d*1.15)*power;const i=idx(xx,yy,this.tw);
   this.h[i]-=0.34*w;this.v[i]-=0.55*w;
   if(d>0.7){this.h[i]+=0.10*w;}
  }
 }
 drag(x0,y0,x1,y1){
  const dist=Math.hypot(x1-x0,y1-y0),steps=Math.max(1,Math.ceil(dist/8));
  for(let s=1;s<=steps;s++){
   const x=x0+(x1-x0)*s/steps,y=y0+(y1-y0)*s/steps;
   this.poke(x,y,0.16,reduced()?0.35:0.72);
   const [cx,cy]=this.cell(x,y),dx=(x1-x0)/this.W*this.tw,dy=(y1-y0)/this.H*this.th;
   const pull=reduced()?0.12:0.28;
   const xA=Math.max(1,Math.floor(cx-8)),xB=Math.min(this.tw-2,Math.ceil(cx+8));
   const yA=Math.max(1,Math.floor(cy-8)),yB=Math.min(this.th-2,Math.ceil(cy+8));
   for(let yy=yA;yy<=yB;yy++)for(let xx=xA;xx<=xB;xx++){
    const i=idx(xx,yy,this.tw),sx=clamp(Math.round(xx-dx*pull),1,this.tw-2),sy=clamp(Math.round(yy-dy*pull),1,this.th-2);
    this.tmp[i]=this.h[idx(sx,sy,this.tw)];
   }
   for(let yy=yA;yy<=yB;yy++)for(let xx=xA;xx<=xB;xx++){const i=idx(xx,yy,this.tw);this.h[i]=this.h[i]*0.35+this.tmp[i]*0.65;}
   const ahead=idx(clamp(Math.round(cx+dx*0.8),1,this.tw-2),clamp(Math.round(cy+dy*0.8),1,this.th-2),this.tw);
   this.h[ahead]=clamp(this.h[ahead]+0.05,0.05,1.15);
  }
 }
 step(dt){
  const slow=reduced(),stiff=slow?7:13,recover=slow?0.55:1.15,damp=slow?0.86:0.90,ooze=slow?0.18:0.28;
  const w=this.tw,h=this.th,src=this.h,vel=this.v;
  for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
   const i=idx(x,y,w),lap=src[i-1]+src[i+1]+src[i-w]+src[i+w]-4*src[i];
   vel[i]+=lap*stiff*dt;vel[i]+=(0.62-src[i])*recover*dt;vel[i]*=Math.pow(damp,dt*60);
  }
  for(let i=0;i<src.length;i++)src[i]=clamp(src[i]+vel[i]*dt*60*0.18,0.04,1.18);
  for(let x=0;x<w;x++){src[idx(x,0,w)]=src[idx(x,1,w)];src[idx(x,h-1,w)]=src[idx(x,h-2,w)];}
  for(let y=0;y<h;y++){src[idx(0,y,w)]=src[idx(1,y,w)];src[idx(w-1,y,w)]=src[idx(w-2,y,w)];}
  this.tmp.set(src);
  for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
   const i=idx(x,y,w);src[i]=this.tmp[i]*(1-ooze)+((this.tmp[i-1]+this.tmp[i+1]+this.tmp[i-w]+this.tmp[i+w])*0.25)*ooze;
  }
  if(!slow){this.t+=dt;const j=Math.sin(this.t*1.3)*0.004;for(let i=0;i<src.length;i+=11)src[i]=clamp(src[i]+j,0.04,1.18);}
  for(const p of this.pointers.values())this.poke(p.x,p.y,0.13,slow?0.12:0.22);
 }
 draw(){
  this.view.upload(this.h,this.tw,this.th);
  const pal=this.palettes[this.hue]||this.palettes[158];
  if(this.view.ok)this.view.draw(this.t,{...pal,spec:reduced()?36:88,shine:reduced()?9:16,see:0.94});
  else this.view.fallback2d(this.h,this.tw,this.th,(ctx,canvas,field,tw,th)=>{
   const img=ctx.createImageData(tw,th);for(let i=0;i<field.length;i++){const h=field[i],o=i*4;img.data[o]=40+h*90;img.data[o+1]=90+h*130;img.data[o+2]=80+h*90;img.data[o+3]=255;}
   const off=document.createElement("canvas");off.width=tw;off.height=th;off.getContext("2d").putImageData(img,0,0);ctx.imageSmoothingEnabled=true;ctx.drawImage(off,0,0,canvas.width,canvas.height);
  });
 }
}

class Glitter{
 constructor(canvas){this.canvas=canvas;this.ctx=canvas.getContext("2d",{alpha:false});this.pointers=new Map();this.t=0;}
 resize(w,h){
  this.W=w;this.H=h;this.dpr=Math.min(devicePixelRatio||1,1.75);this.canvas.width=Math.round(w*this.dpr);this.canvas.height=Math.round(h*this.dpr);this.canvas.style.width=w+"px";this.canvas.style.height=h+"px";this.ctx.setTransform(this.dpr,0,0,this.dpr,0,0);
  const count=reduced()?1400:Math.min(4200,Math.round(w*h/90));
  this.n=count;this.x=new Float32Array(count);this.y=new Float32Array(count);this.vx=new Float32Array(count);this.vy=new Float32Array(count);this.s=new Float32Array(count);this.a=new Float32Array(count);this.p=new Float32Array(count);this.k=new Uint8Array(count);
  this.reset();
 }
 reset(){
  for(let i=0;i<this.n;i++){this.x[i]=Math.random()*this.W;this.y[i]=Math.random()*this.H;this.vx[i]=0;this.vy[i]=0;this.s[i]=0.7+Math.random()*2.4;this.a[i]=Math.random()*TAU;this.p[i]=Math.random()*TAU;this.k[i]=Math.random()*4|0;}
  this.pointers.clear();
 }
 down(id,x,y){this.pointers.set(id,{x,y});this.push(x,y,x,y,true);}
 move(id,x,y){const p=this.pointers.get(id);if(!p)return;this.push(p.x,p.y,x,y,false);p.x=x;p.y=y;}
 up(id){this.pointers.delete(id);}
 push(x0,y0,x1,y1,tap){
  const dx=x1-x0,dy=y1-y0,dist=Math.hypot(dx,dy)||1,ux=dx/dist,uy=dy/dist,rad=tap?46:38,rad2=rad*rad;
  const force=reduced()?0.55:1;
  for(let i=0;i<this.n;i++){
   const px=this.x[i],py=this.y[i];
   const vx=px-x1,vy=py-y1;let d2=vx*vx+vy*vy;
   if(!tap){
    const t=clamp(((px-x0)*dx+(py-y0)*dy)/(dist*dist),0,1),qx=x0+dx*t,qy=y0+dy*t,wx=px-qx,wy=py-qy;d2=Math.min(d2,wx*wx+wy*wy);
   }
   if(d2>rad2)continue;
   const d=Math.sqrt(d2)||0.001,w=(1-d/rad)*force;
   const nx=vx/d,ny=vy/d;
   this.vx[i]+= (ux*1.8+nx*2.4-uy*1.1)*w*18;
   this.vy[i]+= (uy*1.8+ny*2.4+ux*1.1)*w*18;
   this.x[i]+=nx*w*7;this.y[i]+=ny*w*7;
   this.a[i]+=w*1.8;
  }
 }
 step(dt){
  const slow=reduced(),g=slow?18:42,damp=Math.pow(slow?0.90:0.94,dt*60),settle=slow?0.4:1;
  this.t+=dt;
  for(let i=0;i<this.n;i++){
   this.vy[i]+=g*dt*settle;this.vx[i]*=damp;this.vy[i]*=damp;
   this.x[i]+=this.vx[i]*dt;this.y[i]+=this.vy[i]*dt;
   if(this.x[i]<2){this.x[i]=2;this.vx[i]*=-0.3;}if(this.x[i]>this.W-2){this.x[i]=this.W-2;this.vx[i]*=-0.3;}
   if(this.y[i]<2){this.y[i]=2;this.vy[i]*=-0.2;}if(this.y[i]>this.H-2){this.y[i]=this.H-2;this.vy[i]*=-0.18;this.vx[i]*=0.86;}
   this.a[i]+= (this.vx[i]+this.vy[i])*0.002;
  }
 }
 draw(){
  const ctx=this.ctx,W=this.W,H=this.H;ctx.fillStyle="#120e18";ctx.fillRect(0,0,W,H);
  const g=ctx.createRadialGradient(W*0.5,H*0.2,10,W*0.5,H*0.55,Math.max(W,H)*0.7);g.addColorStop(0,"#2a2238");g.addColorStop(1,"#0c0a12");ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  const colors=["#ffe7a3","#f4f7ff","#ffd1f0","#bfe9ff"];
  const slow=reduced();
  for(let i=0;i<this.n;i++){
   const spark=slow?0.75:0.45+0.55*Math.max(0,Math.sin(this.t*3.1+this.p[i]+this.a[i]*2.0));
   const s=this.s[i]*(0.75+spark*0.7);ctx.save();ctx.translate(this.x[i],this.y[i]);ctx.rotate(this.a[i]);
   ctx.globalAlpha=0.35+spark*0.65;ctx.fillStyle=colors[this.k[i]];
   if(this.s[i]>1.7){ctx.beginPath();ctx.moveTo(0,-s*1.5);ctx.lineTo(s*0.45,0);ctx.lineTo(0,s*1.5);ctx.lineTo(-s*0.45,0);ctx.closePath();ctx.fill();if(spark>0.82){ctx.globalAlpha=spark;ctx.fillStyle="#fff";ctx.fillRect(-0.6,-s*1.8,1.2,s*3.6);ctx.fillRect(-s*1.8,-0.6,s*3.6,1.2);}}
   else ctx.fillRect(-s*0.5,-s*0.5,s,s);
   ctx.restore();
  }
  ctx.globalAlpha=1;
 }
}

class Pond{
 constructor(canvas){this.canvas=canvas;this.view=new HeightView(canvas,"water");this.pointers=new Map();this.t=0;this.last=0;}
 resize(w,h){
  this.W=w;this.H=h;this.dpr=Math.min(devicePixelRatio||1,2);this.view.resize(w,h,this.dpr);
  this.tw=w>=h?160:120;this.th=clamp(Math.round(this.tw*h/w),96,220);
  const n=this.tw*this.th;this.cur=new Float32Array(n);this.prev=new Float32Array(n);this.next=new Float32Array(n);this.field=new Float32Array(n);
  this.reset();
 }
 reset(){if(!this.cur)return;this.cur.fill(0);this.prev.fill(0);this.next.fill(0);this.pointers.clear();}
 down(id,x,y){this.pointers.set(id,{x,y});this.drop(x,y,reduced()?0.22:0.42);}
 move(id,x,y){const p=this.pointers.get(id);if(!p)return;if(Math.hypot(x-p.x,y-p.y)>7){this.drop(x,y,reduced()?0.10:0.18);p.x=x;p.y=y;}}
 up(id){this.pointers.delete(id);}
 drop(x,y,power){
  const cx=x/this.W*(this.tw-1),cy=y/this.H*(this.th-1),r=reduced()?2.4:3.1;
  const x0=Math.max(1,Math.floor(cx-r*2)),x1=Math.min(this.tw-2,Math.ceil(cx+r*2));
  const y0=Math.max(1,Math.floor(cy-r*2)),y1=Math.min(this.th-2,Math.ceil(cy+r*2));
  for(let yy=y0;yy<=y1;yy++)for(let xx=x0;xx<=x1;xx++){
   const dx=xx-cx,dy=yy-cy,d=Math.hypot(dx,dy);if(d>r*2)continue;this.cur[idx(xx,yy,this.tw)]+=Math.exp(-(d*d)/(r*r))*power;
  }
 }
 step(dt){
  const c2=reduced()?0.16:0.32,damp=reduced()?0.982:0.991,w=this.tw,h=this.th;
  const steps=dt>0.03?2:1;
  for(let s=0;s<steps;s++){
   for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
    const i=idx(x,y,w),lap=this.cur[i-1]+this.cur[i+1]+this.cur[i-w]+this.cur[i+w]-4*this.cur[i];
    this.next[i]=(2*this.cur[i]-this.prev[i]+c2*lap)*damp;
   }
   const tmp=this.prev;this.prev=this.cur;this.cur=this.next;this.next=tmp;
  }
  this.t+=dt;
  for(let i=0;i<this.cur.length;i++)this.field[i]=clamp(0.5+this.cur[i]*0.45,0,1);
 }
 draw(){
  this.view.upload(this.field,this.tw,this.th);
  if(this.view.ok)this.view.draw(this.t);
  else this.view.fallback2d(this.field,this.tw,this.th,(ctx,canvas,field,tw,th)=>{
   ctx.fillStyle="#1d5c62";ctx.fillRect(0,0,canvas.width,canvas.height);
   const img=ctx.createImageData(tw,th);for(let i=0;i<field.length;i++){const h=field[i],o=i*4;img.data[o]=40+h*80;img.data[o+1]=110+h*90;img.data[o+2]=120+h*80;img.data[o+3]=255;}
   const off=document.createElement("canvas");off.width=tw;off.height=th;off.getContext("2d").putImageData(img,0,0);ctx.drawImage(off,0,0,canvas.width,canvas.height);
  });
 }
}

let active=null,kind=null,frame=0,last=0,canvas=null,host=null;
function loop(now){frame=0;if(!active)return;const dt=last?Math.min(0.033,(now-last)/1000):0.016;last=now;if(!document.hidden){active.step(dt);active.draw();}frame=requestAnimationFrame(loop);}
function stopLoop(){if(frame)cancelAnimationFrame(frame);frame=0;last=0;}
function point(e){const r=canvas.getBoundingClientRect();return {x:e.clientX-r.left,y:e.clientY-r.top};}
function onDown(e){if(!active)return;e.preventDefault();const p=point(e);try{canvas.setPointerCapture(e.pointerId);}catch(_){}active.down(e.pointerId,p.x,p.y);}
function onMove(e){if(!active)return;const p=point(e);active.move(e.pointerId,p.x,p.y);}
function onUp(e){if(!active)return;active.up(e.pointerId);}
function bind(c){
 canvas=c;
 c.addEventListener("pointerdown",onDown,{passive:false});
 c.addEventListener("pointermove",onMove);
 for(const ev of ["pointerup","pointercancel","lostpointercapture"])c.addEventListener(ev,onUp);
}
function unbind(){if(!canvas)return;canvas.removeEventListener("pointerdown",onDown);canvas.removeEventListener("pointermove",onMove);for(const ev of ["pointerup","pointercancel","lostpointercapture"])canvas.removeEventListener(ev,onUp);}
function resize(){if(!active||!host)return;const r=host.getBoundingClientRect();active.resize(Math.max(1,r.width),Math.max(1,r.height));active.draw();}
function freshCanvas(stage){
 const prev=stage.querySelector("canvas");
 const next=document.createElement("canvas");
 next.id="sensoryPlay";
 next.setAttribute("aria-label",prev?.getAttribute("aria-label")||"Interactive calm activity");
 if(prev)prev.replaceWith(next);else stage.prepend(next);
 return next;
}
function start(name,stage){
 stop();kind=name;host=stage;canvas=freshCanvas(stage);
 if(name==="slime")active=new Slime(canvas);else if(name==="glitter")active=new Glitter(canvas);else active=new Pond(canvas);
 bind(canvas);resize();stopLoop();frame=requestAnimationFrame(loop);
}
function stop(){stopLoop();unbind();active=null;kind=null;}
function setHue(h){if(active&&active.setHue)active.setHue(h);}
window.addEventListener("resize",resize);
document.addEventListener("visibilitychange",()=>{if(document.hidden)stopLoop();else if(active&&!frame)frame=requestAnimationFrame(loop);});
window.EzraCalmSensory={start,stop,resize,setHue,reset(){active?.reset();},get kind(){return kind},get active(){return !!active}};
})();
