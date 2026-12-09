'use strict';
const el=id=>document.getElementById(id);
const canvas=el('scene'), ctx=canvas.getContext('2d'), action=el('action');
let w,h,focal,horizon,player=0,yaw=0,phase='ready',age=0,clock=0,wait=0;
let caught=0,range=0,tension=0,targetX=0,targetZ=20,holding=false,last=0;
const directions=new Set();
let drag=null;
const game=document.querySelector('main');
for(const event of ['contextmenu','selectstart','dragstart']){
 game.addEventListener(event,e=>e.preventDefault());
}
const species=['istavrit','levrek','cinekop','zargana'].map(id=>{
 const row=HP6_FISH.find(f=>f[0]===id);
 const template=document.createElement('template');
 template.innerHTML=HP6Art.fish(id);
 const svg=template.content.firstElementChild;
 for(const child of [...svg.children]){
  if(!['defs','g'].includes(child.localName))child.remove();
 }
 svg.setAttribute('viewBox','0 42 340 130');
 svg.setAttribute('xmlns','http://www.w3.org/2000/svg');
 const name=row[1].split(' (')[0];
 svg.setAttribute('aria-label',name);
 const sprite=new Image();
 sprite.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(svg));
 return {name,svg,sprite};
});
let hooked=species[0];
function resize(){
 const scale=Math.min(devicePixelRatio||1,el('quality').value==='high'?2:1.3);
 w=canvas.clientWidth;h=canvas.clientHeight;canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale);
 ctx.setTransform(scale,0,0,scale,0,0);focal=Math.min(w*1.2,h*.94);horizon=h*.37;
}
function point(x,y,z){
 const dx=x-player,depth=Math.max(.4,z*Math.cos(yaw)+dx*Math.sin(yaw));
 return [w/2+focal*(dx*Math.cos(yaw)-z*Math.sin(yaw))/depth,horizon+focal*(2.4-y)/depth];
}
function path(points,color,width=0){
 ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
 if(width){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke()}else{ctx.closePath();ctx.fillStyle=color;ctx.fill()}
}
function gradient(y1,y2,top,bottom){const g=ctx.createLinearGradient(0,y1,0,y2);g.addColorStop(0,top);g.addColorStop(1,bottom);return g}
function dot(x,y,r,color){ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()}
function draw(){
 const daylight=el('daylight').value,light=daylight==='night'?.15:daylight==='dusk'?.65:1;ctx.fillStyle=gradient(0,horizon,daylight==='night'?'#102536':daylight==='dusk'?'#687f99':'#8fcad3',daylight==='night'?'#46556a':'#ffe4ad');ctx.fillRect(0,0,w,horizon+1);
 const sun=point(66,34,210);dot(...sun,Math.min(w,h)*.048,'#fff1cb');
 for(let band=0;band<2;band++){
  const ridge=[];for(let x=-450;x<=450;x+=5){const y=8+4*Math.sin(x*.05+band)+3*Math.sin(x*.12+band);ridge.push(point(x,y,175-band*28))}
  path([...ridge,[w*8,horizon+20],[-w*8,horizon+20]],band?'#719897':'#9bb0a3');
 }
 ctx.fillStyle=gradient(horizon,h,'#78b3b0','#124955');ctx.fillRect(0,horizon,w,h-horizon);window.HPWater?.draw(ctx,w,h,horizon,clock,yaw,player,el('quality').value,light);
 // Two pylons, catenary and suspenders share the camera projection.
 for(const x of [-48,48])path([point(x,0,105),point(x,22,105)],'#506e74',4);
 const cables=[];for(let x=-48;x<=48;x+=4){const y=8+14*(x/48)**2;cables.push(point(x,y,105));path([point(x,6,105),point(x,y,105)],'#718b89',1)}
 path(cables,'#516f70',2);path([point(-165,6,105),point(165,6,105)],'#596f71',3);
 for(let i=0;i<(el('quality').value==='low'?60:150);i++){
  const z=2+(i*73%106)+Math.sin(clock*.65+i)*.3,x=i*37%151-75;
  path([point(x,0,z),point(x+.35+z*.026,0,z)],i%4?'#a4d3c34d':'#f0dfaa99',Math.max(.7,3/z));
 }
 for(let i=0;i<6;i++){
  const x=9*Math.sin(clock*.24+i*2),z=9+i*3,p=point(x,-.12,z),size=focal*.47/z;
  ctx.save();ctx.translate(...p);ctx.scale(Math.cos(clock*.24+i*2)>0?1:-1,1);ctx.fillStyle='#235f6590';
  ctx.beginPath();ctx.ellipse(0,0,size,size*.26,0,0,7);ctx.fill();path([[-size,0],[-size*1.5,-size*.35],[-size*1.5,size*.35]],'#235f6590');ctx.restore();
 }
 for(let i=-16;i<16;i++)path([point(i,.6,1),point(i+1,.6,1),point(i+1,.6,4),point(i,.6,4)],i%2?'#947661':'#a68968');
 for(let i=-15;i<=15;i+=5){path([point(i,-1,4),point(i,1,4)],'#654f45',7)}
 const tip=[w*.62+Math.sin(clock*2)*(phase==='fight'?8:1),h*(phase==='cast'?.40:.50)];
 path([[w*.90,h*1.03],[w*.77,h*.72],tip],'#2b3738',5);path([[w*.90,h*1.03],[w*.82,h*.84]],'#be9567',12);
 if(!['ready','done'].includes(phase)){
  const fly=phase==='cast'?Math.min(1,age/.6):1;
  const p=point(player+(targetX-player)*fly,Math.sin(fly*Math.PI)*4+.1*Math.sin(clock*5),4+(targetZ-4)*fly);
  if(phase==='fight'){
   const size=Math.min(w*.35,focal*1.7/Math.max(4,targetZ));
   ctx.save();ctx.translate(p[0],p[1]+size*.09);ctx.rotate(.18*Math.sin(clock*7));
   ctx.globalAlpha=.85-.35*Math.min(1,range);
   if(hooked.sprite.naturalWidth)ctx.drawImage(hooked.sprite,-size*.12,-size*.18,size,size*.38);
   ctx.restore();
   ctx.strokeStyle='#e0f3e29c';ctx.lineWidth=1.4;ctx.beginPath();
   ctx.ellipse(p[0],p[1]+3,size*(.34+.08*Math.sin(clock*6)),size*.075,0,0,2*Math.PI);ctx.stroke();
  }
  path([tip,[(tip[0]+p[0])/2,(tip[1]+p[1])/2+8],p],'#f6f3d9bc',1.3);dot(...p,4,'#ff805a');
 }
}
function state(name,text,label){phase=name;age=0;el('message').textContent=text;action.textContent=label;el('meter').hidden=name!=='fight'}
function cast(){
 el('landed').hidden=true;
 el('landed').classList.remove('show');
 hooked=species[Math.floor(Math.random()*species.length)];
 const dist=16+Math.random()*13;targetX=player+Math.sin(yaw)*dist;targetZ=Math.cos(yaw)*dist;wait=1.6+Math.random()*2;
 state('cast','Şamandırayı izle.','Geri çek');
}
function finish(success){
 holding=false;
 if(success){
  caught++;el('count').textContent=caught+' balık';
  const display=el('landed');
  display.replaceChildren(hooked.svg.cloneNode(true));
  display.hidden=false;display.classList.add('show');
 }
 state('done',success?hooked.name+' yakaladın!':'Balık kaçtı. Yeni bir atış dene.','Yeniden at');
}
function press(){
 if(phase==='ready'||phase==='done')cast();
 else if(phase==='bite'){range=1;tension=.22;holding=true;state('fight','Sarmak için basılı tut. Gerilince bırak.','Sar')}
 else if(phase==='fight')holding=true;
 else state('ready','Misina toplandı. Tekrar atabilirsin.','Olta at');
}
function step(dt){
 clock+=dt;age+=dt;
 if(phase==='ready'||phase==='done')player=Math.max(-12,Math.min(12,player+((directions.has('right')?1:0)-(directions.has('left')?1:0))*dt*5));
 if(phase==='cast'&&age>=.6)state('wait','Vuruş bekleniyor…','Geri çek');
 if(phase==='wait'&&age>=wait)state('bite','Vuruş! Şimdi tasmala.','Tasmala');
 if(phase==='bite'&&age>2)finish(false);
 if(phase==='fight'){
  tension=Math.max(0,tension+dt*(holding?.34:-.52));range+=dt*(holding?-.30:.037);targetZ=Math.max(4,4+range*18);el('meter').value=100*tension;
  if(tension>=1||range>1.22)finish(false);else if(range<=0)finish(true);
 }
}
function frame(t){step(Math.min(.05,(t-(last||t))/1000));draw();last=t;requestAnimationFrame(frame)}
for(const dir of ['left','right']){
 const b=el(dir);b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);directions.add(dir)};
 b.onlostpointercapture=()=>directions.delete(dir);
}
canvas.onpointerdown=e=>{drag={x:e.clientX,yaw};canvas.setPointerCapture(e.pointerId)};
canvas.onpointermove=e=>{if(drag&&(phase==='ready'||phase==='done'))yaw=Math.max(-.48,Math.min(.48,drag.yaw+(drag.x-e.clientX)/w))};
canvas.onlostpointercapture=()=>drag=null;
action.onpointerdown=e=>{action.setPointerCapture(e.pointerId);press()};action.onlostpointercapture=()=>holding=false;
action.onclick=e=>{if(e.detail===0)press()};
onkeydown=e=>{const dir={KeyA:'left',KeyD:'right',ArrowLeft:'left',ArrowRight:'right'}[e.code];if(dir){e.preventDefault();directions.add(dir)}if(e.code==='Space'&&e.target.tagName!=='A'){e.preventDefault();if(!e.repeat)press()}};
onkeyup=e=>{directions.delete(({KeyA:'left',KeyD:'right',ArrowLeft:'left',ArrowRight:'right'})[e.code]);if(e.code==='Space')holding=false};
onblur=()=>{holding=false;directions.clear()};onresize=resize;el('quality').onchange=resize;resize();requestAnimationFrame(frame);
