/* Perspective mesh renderer, water shader and low-power Canvas fallback. */
window.HPGame3D=(()=>{
'use strict';
const {sin,cos,PI,hypot}=Math,tau=2*PI,clamp=Bosphorus.clamp;
function program(gl,vertex,fragment){
 const obj=gl.createProgram();
 for(const [kind,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
  const shader=gl.createShader(kind);gl.shaderSource(shader,src);gl.compileShader(shader);
  if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));gl.attachShader(obj,shader);gl.deleteShader(shader)
 }
 gl.linkProgram(obj);if(!gl.getProgramParameter(obj,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(obj));gl.useProgram(obj);return obj
}
function water(gl){
 const p=program(gl,'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}',`precision highp float;
 uniform float bed;uniform vec4 frame;uniform vec4 air;uniform vec4 sea;uniform sampler2D land;
 float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
 float n(vec2 p){vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);
 return mix(mix(hash(i),hash(i+vec2(1.,0.)),u.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),u.x),u.y);}
 vec3 sky(vec2 pt){return texture2D(land,clamp(vec2(.5,1.)+pt/vec2(2400.,800.),0.,1.)).rgb;}
 void main(){
 vec2 px=vec2(gl_FragCoord.x,frame.y-gl_FragCoord.y);
 vec2 q=(px-vec2(frame.x,frame.z))/frame.w;
 float time=air.x,night=air.y,wind=air.z,rain=air.w;
 if(sea.x>0.5){
  vec2 uv=px/vec2(sea.y,frame.y);
  float beam=pow(n(vec2(uv.x*18.+uv.y*3.+time*.13,time*.23)),3.);
  vec3 c=mix(vec3(.19,.63,.64),vec3(.013,.119,.165),pow(uv.y,.74));
  c+=vec3(.25,.34,.29)*beam*(1.-uv.y);
  float floorLine=.53+.25*bed+.035*sin(uv.x*9.+time*.11)+.019*n(uv*16.);
  if(uv.y>floorLine){
   vec2 p=vec2(uv.x*8.,uv.y*31.);float a=n(p+time*.13),b=n(p*1.9-time*.21);
   c=mix(vec3(.05,.19,.18),vec3(.34,.44,.31),.34*a+.27*b+.34*pow(1.-abs(a-b),9.));
  }
  gl_FragColor=vec4(c*(1.-night*.47),1.);return;
 }
 vec3 c;
 if(q.y<0.) c=sky(q);
 else{
  float d=q.y/520.,f=1./(.045+d);
  vec2 a=vec2(q.x*.009*f+time*sea.z*.3,f*15.+time*1.13);
  float t=time*(.67+wind*.08);
  float s=n(a+vec2(.35*t,t))-.5;
  float b=n(a*2.46+vec2(-t,t*.7)+s*1.7)-.5;
  float h=n(a*5.35+vec2(.4*t,-t)+b*1.8)-.5;
  float wave=(s*.58+b*.32+h*.20)*(1.+wind*.065);
  vec2 reflectUv=vec2(q.x+wave*(10.+160.*d),-q.y*(.84+wave*.68)-abs(wave)*(8.+q.y*.91));
  vec3 reflection=sky(reflectUv);
  float fresnel=.18+.73*exp(-d*3.2);
  vec3 base=mix(vec3(.105,.383,.424),vec3(.016,.17,.214),smoothstep(.0,.95,d));
  base*=mix(1.,.27,night);
  c=mix(base,reflection,clamp(fresnel+wave*.48,.04,.97));
  c+=vec3(.27,.36,.37)*wave*(1.-night*.64);
  float sun=abs(q.x+136.+wave*(26.+d*290.));
  float glint=exp(-sun/(12.+d*70.))*pow(max(.0,.6+wave*1.8),4.);
  c+=mix(vec3(1.,.72,.38),vec3(.62,.79,.95),max(night,sea.w))*min(glint*1.7,1.3)*(1.-d*.62);
  c+=vec3(.6,.77,.8)*smoothstep(.41,.56,wave)*(1.-night*.68);
 }
 c=mix(c,vec3(dot(c,vec3(.25,.55,.2)))*vec3(.71,.85,.93),rain*.67);
 gl_FragColor=vec4(c,1.);}`);
 const pos=gl.getAttribLocation(p,'p');gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.vertexAttribPointer(pos,2,gl.FLOAT,false,0,0);gl.enableVertexAttribArray(pos);
 const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);
 for(const a of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,a,gl.CLAMP_TO_EDGE);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
 const [frame,air,sea,bed]=['frame','air','sea','bed'].map(x=>gl.getUniformLocation(p,x));let source;
 return (s,v,img)=>{
  const r=gl.canvas.width/v.w;
  if(source!==img){gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);source=img}
  gl.viewport(0,0,gl.canvas.width,gl.canvas.height);gl.uniform1f(bed,clamp((s.bed-s.depth)/3,0,1));gl.uniform4f(frame,v.cx*r,v.h*r,v.H*r,v.k*r);gl.uniform4f(air,s.t,s.light==='night'?1:0,s.wind,s.rain);gl.uniform4f(sea,+s.under,v.w*r,s.drift,s.light==='day'?1:0);gl.drawArrays(gl.TRIANGLES,0,3)
 }
}
function modelRenderer(gl){
 const p=program(gl,`attribute vec3 pt;attribute vec3 c;uniform vec2 size;varying vec3 tint;
 void main(){tint=c;gl_Position=vec4(pt.x*2./size.x-1.,1.-pt.y*2./size.y,pt.z*.00065,1.);}`,
 'precision mediump float;varying vec3 tint;void main(){gl_FragColor=vec4(tint,1.);}');
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
 const size=gl.getUniformLocation(p,'size');for(const [i,key] of ['pt','c'].entries()){const a=gl.getAttribLocation(p,key);gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,3,gl.FLOAT,false,24,i*12)}
 const buf=new Float32Array(420000);let at=0;
 function tri(a,b,c,col,shade=1){
  const r=(col>>16)*shade/255,g=((col>>8)&255)*shade/255,z=(col&255)*shade/255;
  for(const v of [a,b,c]){buf[at++]=v[0];buf[at++]=v[1];buf[at++]=v[2];buf[at++]=r;buf[at++]=g;buf[at++]=z}
 }
 function clear(v){at=0;gl.viewport(0,0,gl.canvas.width,gl.canvas.height);gl.uniform2f(size,v.w,v.h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)}
 function flush(){gl.bufferData(gl.ARRAY_BUFFER,buf.subarray(0,at),gl.DYNAMIC_DRAW);gl.drawArrays(gl.TRIANGLES,0,at/6);at=0}
 function tube(a,b,r,q,col,num=9){
  const x=b[0]-a[0],y=b[1]-a[1],l=hypot(x,y)||1,nx=-y/l,ny=x/l;
  let u,v;
  for(let i=0;i<=num;i++){
   const t=i*PI/num,j=cos(t),z=-sin(t),m=[a[0]+r*nx*j,a[1]+r*ny*j,a[2]+r*z],k=[b[0]+q*nx*j,b[1]+q*ny*j,b[2]+q*z];
   const light=.47+.43*sin(t)+.21*j+.45*Math.pow(Math.max(0,cos(t-1.17)),22);
   if(i){tri(u,v,m,col,light);tri(v,m,k,col,light)}u=m;v=k
  }
 }
 function ring(x,y,z,w,h,th,col,angle=0){
  const pts=(a,r)=>[x+cos(a)*(w+r)*cos(angle)-sin(a)*(h+r)*sin(angle),y+sin(a)*(h+r)*cos(angle)+cos(a)*(w+r)*sin(angle),z+sin(a)*w*.29];
  let a=pts(0,0),b=pts(0,th);
  for(let i=1;i<=30;i++){const t=i*tau/30,c=pts(t,0),d=pts(t,th),light=.77+.37*cos(t+2);tri(a,b,c,col,light);tri(c,b,d,col,light);a=c;b=d}
 }
 function ball(x,y,z,w,h,col,rot=0){
  const point=(t,p)=>{const u=cos(t)*cos(p)*w,v=sin(p)*h;return [x+u*cos(rot)-v*sin(rot),y+v*cos(rot)+u*sin(rot),z+sin(t)*cos(p)*Math.min(w,h)]};
  let prev;
  for(let i=0;i<=9;i++){const p=(i/9-.5)*PI,row=[];for(let j=0;j<=13;j++){
   const t=PI+j/13*PI;row.push(point(t,p));
   if(i&&j){const l=.44+.5*Math.max(0,-sin(t)*cos(p)-sin(p)*.47-cos(t)*.34);tri(row[j],row[j-1],prev[j],col,l);tri(row[j-1],prev[j-1],prev[j],col,l)}
  }prev=row}
 }
 function fish(x,y,L,id,t,dir=1,z=0,yaw=0){
  const slim=id===3,bulk=[.12,.155,.13,.055][id],height=L*bulk;
  const pal=[[0x144a56,0x669793,0xb6d9db,0xdde6db,0xe7e9dc],[0x344940,0x6b8173,0xb1c1b6,0xd4d8c7,0xf1e3c6],[0x1e5260,0x48828a,0x9bced0,0xcadbd7,0xe8e8dd],[0x14433e,0x278a85,0x86c0ad,0xc2ddcf,0xdcedd3]][id];
  const fin=id===0?0xb8a560:id===2?0x6b978d:0x59746e;
  function P(u,v,d=0){
   const body=L*(u-.50),sway=sin(t*4.1-u*6)*L*(.006+.104*u**4);
   return [x+dir*(body*cos(yaw)-d*height*sin(yaw)),y+v*height+sway*.31,z+body*sin(yaw)+d*height*cos(yaw)+sway];
  }
  function sail(points,col){
   const [a,b,c]=points.map(q=>P(...q));tri(a,b,c,col,.94);
   for(let j=1;j<8;j++){const m=b.map((v,i)=>v+(c[i]-v)*j/8);tube(a,m,L*.0013,.17,0xa1b6a2,3)}
  }
  sail([[.81,0],[.997,-1.02],[.93,0]],fin);sail([[.81,0],[.997,.94],[.93,0]],fin);
  sail([[.28,-.7],[.37,-1.45],[.53,-.85]],fin);sail([[.51,-.77],[.59,-1.15],[.75,-.34]],fin);
  sail([[.57,.54],[.67,.96],[.76,.33]],fin);
  const steps=L>165?44:24,sides=L>165?32:18;let prev;
  for(let i=0;i<=steps;i++){
   const u=.87*i/steps,f=Math.max(0,sin(PI*u/.94)),r=(.105+Math.pow(f,.79)*(.99-.38*u))*(1-.48*u**5);
   const row=[];for(let j=0;j<=sides;j++){
    const a=j*tau/sides,v=-cos(a),d=sin(a),pt=P(u,r*v,d*r*.68);row.push(pt);
    if(i&&j){
     const shine=Math.pow(Math.max(0,-d*.87-v*.46),14);
     const light=(.83+shine*.46+.09*cos(i*.75+t)+.055*sin(i*7+j*4))*(i<7?.9:1);
     const band=clamp((1+v)*2,0,3.999),a0=Math.floor(band),blend=band-a0;
     const component=shift=>Math.floor(((pal[a0]>>shift)&255)*(1-blend)+((pal[a0+1]>>shift)&255)*blend);
     const color=(component(16)<<16)|(component(8)<<8)|component(0);
     tri(prev[j-1],prev[j],pt,color,light);tri(prev[j-1],row[j-1],pt,color,light*.97)
    }
   }prev=row
  }
  for(const side of [-1,1]){
   const at=(u,v,d)=>P(u,v,side*d);
   const eye=at(.113,-.135,.38);ball(...eye,.032*L,.032*L,0xe4c175);ball(eye[0],eye[1],eye[2]-L*.018,L*.022,L*.022,0x0a1922);ball(eye[0]-L*.006,eye[1]-L*.01,eye[2]-L*.038,L*.006,L*.006,0xffffff);
   for(let i=0;i<12;i++){const t=i/12,gill=u=>at(.196+.033*sin(u*PI),-.54+u*1.15,.41+.20*sin(u*PI));tube(gill(t),gill(t+1/12),.8,.75,0x45564c,4)}
   tube(at(.012,.05,.13),at(.13,.20,.38),.94,.55,0x203632);
   sail([[.23,.04,.61*side],[.42,.56,.75*side],[.30,.39,.76*side]],fin);
   for(let i=0;i<24;i++){const u=.265+i*.023,r=.62*sin(PI*u/.94)**.72;tube(at(u,.035,r),at(u+.018,.035,r),.72,.56,0xe1d594,3)}
  }
  if(slim){tube(P(0,-.04),P(-.13,-.07),L*.009,.55,0x7ab1a4);tube(P(0,.06),P(-.15,.08),L*.008,.54,0x948950)}
 }
 return {clear,flush,tube,ball,ring,fish}
}
function create(){
 const el=id=>document.getElementById(id),sea=el('landscape'),scene=el('scene'),obj=el('scene3d'),g=scene.getContext('2d');
 let sky,tag,w,h,quality,drawWater,model,unavailable=false,reason='';
 function init(){
  try{
   const a=sea.getContext('webgl',{alpha:false,antialias:false}),b=obj.getContext('webgl',{alpha:true,antialias:true});
   if(!a||!b)throw Error('WebGL açılamadı');drawWater=water(a);model=modelRenderer(b);
  }catch(e){unavailable=true;reason=e.message;console.warn('2D görünüm',reason)}
 }
 for(const c of [sea,obj]){c.addEventListener('webglcontextlost',e=>{e.preventDefault();unavailable=true;reason='Grafik bağlantısı kesildi'});c.addEventListener('webglcontextrestored',()=>{unavailable=false;drawWater=model=null;quality=null})}
 function draw(s){
  const W=scene.clientWidth,Ht=scene.clientHeight;if(!W||!Ht)return;
  if(!drawWater&&!unavailable&&s.quality!=='low')init();
  const low=unavailable||s.quality==='low';
  if(w!==W||h!==Ht||quality!==s.quality){
   w=W;h=Ht;quality=s.quality;
   const rr=Math.min(devicePixelRatio||1,quality==='high'?2:1.4,1800/Math.max(w,h));
   for(const c of [scene,obj,sea]){const ratio=c===sea&&quality==='medium'?Math.min(1,rr):rr;c.width=Math.round(w*ratio);c.height=Math.round(h*ratio)}
   g.setTransform(scene.width/w,0,0,scene.height/h,0,0)
  }
  sea.hidden=obj.hidden=low;s.renderMode=low?'2D':'3D';s.renderReason=reason;
  const key=s.site.style+s.light;if(tag!==key){sky=Coast.panorama(s.site,s.light);tag=key}
  const H=h*.415,k=Math.max(w/1430,Math.min(h*1.11,w*1.86)/1000),F=Math.min(h*.89,w*.95),cx=w/2-s.yaw*F-s.player*k*2.4;
  const point=(x,y,z)=>{const dx=x-s.player,d=Math.max(.45,z*cos(s.yaw)+dx*sin(s.yaw)),scale=F/d;return [w/2+(dx*cos(s.yaw)-z*sin(s.yaw))*scale,H+(2.4-y)*scale,scale]};
  const v={w,h,H,k,cx,point};
  g.clearRect(0,0,w,h);
  if(!low){drawWater(s,v,sky);model.clear(v)}
  else{
   const a=g.createLinearGradient(0,H,0,h);a.addColorStop(0,s.under?'#478d91':'#588890');a.addColorStop(1,'#082b37');g.fillStyle=a;g.fillRect(0,0,w,h);
   if(!s.under){
    g.drawImage(sky,cx-1200*k,H-800*k,2400*k,800*k);
    for(let j=0;j<h-H;j+=3){const offset=(sin(j*.64+s.t*2)+cos(j*.3+s.t))*j*.08;g.globalAlpha=.68*Math.exp(-j/122);g.drawImage(sky,0,Math.max(0,796-j/k),2400,3/k,cx-1200*k+offset,H+j,k*2400,3.5)}
    g.globalAlpha=1;for(let i=0;i<560;i++){const y=(i*73.71)%(h-H);g.fillStyle=i%2?'#ffe4b746':'#07283947';g.fillRect((i*113.13+sin(s.t+i)*9)%w,H+y,3+(i%21)*y/h,1)}
   }
  }
  Coast.foreground(g,w,h,s,v);
  function stroke(a,b,r,q,col,z=0){
   if(!low){model.tube([a[0],a[1],a[2]??z],[b[0],b[1],b[2]??z],r,q,col,r<1.5?3:9);return}
   g.lineWidth=r+q;g.strokeStyle='#'+col.toString(16).padStart(6,'0');g.beginPath();g.moveTo(...a.slice(0,2));g.lineTo(...b.slice(0,2));g.stroke()
  }
  function oval(x,y,z,a,b,col,rot=0){
   if(!low)return model.ball(x,y,z,a,b,col,rot);
   g.fillStyle='#'+col.toString(16).padStart(6,'0');g.beginPath();g.ellipse(x,y,a,b,rot,0,tau);g.fill()
  }
  function ring(x,y,z,a,b,r,col,rot=0){
   if(!low)return model.ring(x,y,z,a,b,r,col,rot);
   g.strokeStyle='#'+col.toString(16).padStart(6,'0');g.lineWidth=r;g.beginPath();g.ellipse(x,y,a,b,rot,0,tau);g.stroke()
  }
  function fish(x,y,L,id,t,dir,z,angle=0){
   if(!low)return model.fish(x,y,L,id,t,dir,z,angle);
   const b=L*(id===3?.047:.115);g.save();g.translate(x,y);g.scale(dir,1);
   const grad=g.createLinearGradient(0,-b,0,b);grad.addColorStop(0,['#264756','#414e45','#236376','#187165'][id]);grad.addColorStop(.55,'#9ec7bd');grad.addColorStop(1,'#fff1c5');
   g.fillStyle=grad;g.beginPath();g.moveTo(-L*.5,0);g.quadraticCurveTo(-L*.21,-b*2,L*.32,-b*.16);g.lineTo(L*.49,-b);g.lineTo(L*.45,0);g.lineTo(L*.49,b);g.lineTo(L*.32,b*.16);g.quadraticCurveTo(-L*.22,2*b,-L*.5,0);g.fill();oval(-L*.38,-b*.14,0,L*.028,L*.028,0x143039);g.restore()
  }
  const t=s.t,landed=s.phase==='landed',fight=s.phase==='fight',active=!['ready','done','landed'].includes(s.phase);
  if(landed){
   g.fillStyle='#08233472';g.fillRect(0,0,w,h);
   fish(w*(w/h>1.2?.29:.52),h*(w/h>1.2?.63:.48),Math.min(w*(w/h>1.2?.41:.81),h*.94),s.fish.id,t*.5,1,-200,.22*sin(t*.86));
  }else if(s.under){
   const ax=w*.52,ay=h*.46+sin(t*6)*3-s.jerk*55;
   for(const f of s.school){
    if(!f.activity||s.fish&&s.fish.id!==f.id)continue;
    const dx=f.x-s.x,dz=f.z-s.z,dist=hypot(dx,dz),dir=dx>0?1:-1;
    const L=clamp(w*.35/(1+.31*dist),23,163)*(f.id===1?1.24:1);
    const x=s.fish?ax+L*.48:ax+dir*(L*.52+dist*27),y=s.fish?ay:ay+(f.depth-s.depth)*58+sin(f.turn)*5;
    if(x>-L&&x<w+L)fish(x,y,L,f.id,t*(s.fish?2:1),s.fish?1:dir,0,.24*sin(t+f.id));
   }
   stroke([ax-130,-10],[ax,ay],.62,.45,0xc7dcd6,-60);
   const lc={jig:0xc4dbe1,worm:0xf8bb72,spoon:0xf2c55b,minnow:0x87bfc9,bait:0xd58e7d}[s.lure.type];
   oval(ax-12,ay,-80,16,4,lc,sin(t*4)*.3);ring(ax-23,ay+5,-82,4,5,1.2,0x353f42);
  }else{
   const m=Math.min(w,h*.56,575),u=m/390,walk=sin(s.player*4)*.007*m;
   const hand=[w*(w/h>1.2?.455:.844)+walk,(w/h>1.2?h*.81:Math.min(h*.657,Math.max(h*.55,h-287)))+sin(t*2)*1.8,0],cast=s.phase==='cast'?sin(Math.min(1,s.age/s.flight)*PI):0;
   const tip=[w*(w/h>1.2?.295:.363)+sin(t*1.38)*2+cast*.06*m,h*.315+sin(t*1.9)*2+s.tension*m*.122-s.jerk*m*.088-cast*m*.12+s.charge*m*.08,92];
   const A=p=>[hand[0]+(tip[0]-hand[0])*p+sin(p*PI)*m*(.016+s.tension*.048),hand[1]+(tip[1]-hand[1])*p-sin(p*PI)*m*(.018+s.tension*.148),p*92];
   if(active){
    const pt=point(s.x,-s.depth,s.z);const impact=point(s.x,0,s.z);
    const end=s.phase==='cast'?pt:impact;
    if(s.phase==='cast'){const f=s.age/s.flight;end[0]=tip[0]+(impact[0]-tip[0])*f;end[1]=tip[1]+(impact[1]-tip[1])*f-sin(f*PI)*m*.18}
    let prev=tip;for(let j=1;j<=22;j++){const p=j/22,slack=sin(PI*p)*(1-s.tension),next=[tip[0]+p*(end[0]-tip[0])+slack*s.wind*1.2,tip[1]+p*(end[1]-tip[1])+slack*m*.045,92+p*46];stroke(prev,next,.96,.79,0xfff9e2);prev=next}
    if(fight&&s.depth<.19)fish(end[0],end[1]+3,clamp(pt[2]*s.fish.cm/100,9,104),s.fish.id,t*2,1,115);
    if(s.phase==='cast'||s.depth<.15)oval(end[0],end[1],98,2.9,2.5,0xffbd61);
    if(s.phase!=='cast'){g.strokeStyle='#fff9dbaf';g.lineWidth=1.35;g.beginPath();g.ellipse(end[0],end[1],10+sin(t*3)*2,3.5,0,0,tau);g.stroke()}
   }
   for(let i=0;i<30;i++)stroke(A(i/30),A((i+1)/30),(4.1-i*.112)*u,(4-.112*i)*u,0x202c32);
   for(const j of [.18,.38,.57,.72,.84,.93,.995]){
    const p=A(j),r=(7.5-j*5.9)*u;
    stroke(A(j-.014),A(j),r*.63+1,r*.63+1,0xbd8e49);
    ring(p[0]-r,p[1],p[2]-3,r*.72,r,1.15,0xbec8c2,-.3)
   }
   stroke(A(-.32),A(.165),12*u,8*u,0x242f32);stroke(A(.11),A(.15),10*u,9*u,0x947951);
   for(const j of [.025,.076,.105,.143,.161])stroke(A(j),A(j+.009),10*u,10*u,0xe8b25c);
   const X=hand[0],Y=hand[1],rx=X-u*47,ry=Y+u*2;
   stroke([X,Y,-10],[rx,ry+14*u,-12],5*u,8*u,0x68767c);
   oval(rx,ry+9*u,-15,15*u,19*u,0x242f37,-.3);
   stroke([rx-2*u,ry,-30],[rx-10*u,ry-29*u,-26],15*u,13*u,0xafbac1);
   for(let i=0;i<12;i++){const a=i*1.56;stroke([rx-(4+a*.28)*u,ry-(8+a)*u,-41],[rx-(4.2+a*.28)*u,ry-(9+a)*u,-41],(i===0||i===11?16:13)*u,13*u,i%11===0?0xd49b4f:0x59746c)}
   ring(rx-4*u,ry-11*u,-49,20*u,26*u,1.85*u,0xb8c1c6,sin(s.spool)*.65-.33);
   const kn=[rx+cos(s.spool+2)*24*u-14*u,ry+10*u+sin(s.spool+2)*19*u,-62];stroke([rx,ry+10*u,-55],kn,3.3*u,2.4*u,0xc4b58e);
   oval(...kn,6*u,11*u,0x162529,.62);oval(rx,ry+10*u,-65,6*u,6*u,0xc18c46);
   // Gloved palm, articulated fingers and jacket cuff.
   stroke([X+19*u,Y+29*u,-71],[X+110*u,Y+168*u,-135],28*u,53*u,0x244345);
   stroke([X+11*u,Y+19*u,-85],[X+32*u,Y+52*u,-100],27*u,31*u,0x152a31);
   oval(X+10*u,Y-1*u,-99,24*u,36*u,0x273538,-.43);
   for(let j=0;j<4;j++)oval(X+(j*4-6)*u,Y+(j*11-17)*u,-124,(15-j)*u,6.5*u,0x49524c,-.39);
   oval(X+18*u,Y-15*u,-139,9*u,23*u,0x465553,-.57);
   stroke([X+19*u,Y+20*u,-137],[X+21*u,Y+24*u,-137],20*u,21*u,0xb58d52)
  }
  if(!low)model.flush();
 }
 return {draw}
}
return {create};
})();
