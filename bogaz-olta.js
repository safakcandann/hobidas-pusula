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
const gameLures={lrf:[['worm','Silikon + jighead · 3 g',3],['jig','Micro jig · 5 g',5],['spoon','Kaşık · 7 g',7]],spin:[['minnow','Minnow · 15 g',15],['jig','Metal jig · 20 g',20],['spoon','Kaşık · 12 g',12]],surf:[['bait','Yemli dip takımı · 120 g',120],['bait2','Yemli dip takımı · 150 g',150]]};
function gameOptions(){el('gameLure').replaceChildren(...gameLures[el('gameRod').value].map(([k,n,g])=>{const o=document.createElement('option');o.value=k;o.textContent=n;o.dataset.weight=g;return o}))}el('gameRod').onchange=gameOptions;gameOptions();
function lureWeight(){return Number(el('gameLure').selectedOptions[0]?.dataset.weight)||5}
let castPower=0,charging=false;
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
 for(let i=0;i<9;i++){const x=((clock*(3+i%3)+i*24)%220)-110, a=point(x,6.15,105), b=point(x+(i%3===0?4:2),6.15,105);ctx.fillStyle=['#b97856','#d4d0bc','#4b7d92'][i%3];ctx.fillRect(a[0],a[1]-(i%3===0?4:2),Math.max(2,b[0]-a[0]),i%3===0?4:2);if(daylight==='night')dot(b[0],a[1]-1,1.3,'#ffe5a5')}
 if(daylight==='night'||daylight==='dusk')for(let x=-100;x<=100;x+=8){dot(...point(x,6.4,105),1.4,'#fbc981')}
 
 for(let i=0;i<(el('quality').value==='low'?60:150);i++){
  const z=2+(i*73%106)+Math.sin(clock*.65+i)*.3,x=i*37%151-75;
  path([point(x,0,z),point(x+.35+z*.026,0,z)],i%4?'#a4d3c34d':'#f0dfaa99',Math.max(.7,3/z));
 }
 for(let i=0;i<6;i++){
  const x=9*Math.sin(clock*.24+i*2),z=9+i*3,p=point(x,-.12,z),size=focal*.47/z;
  ctx.save();ctx.translate(...p);ctx.scale(Math.cos(clock*.24+i*2)>0?1:-1,1);ctx.fillStyle='#235f6590';
  ctx.beginPath();ctx.ellipse(0,0,size,size*.26,0,0,7);ctx.fill();path([[-size,0],[-size*1.5,-size*.35],[-size*1.5,size*.35]],'#235f6590');ctx.restore();
 }
 const ground=el('gameGround').value;const palette=ground==='sand'?['#c4af86','#d4c09a']:ground==='rock'?['#777c73','#91948b']:['#947661','#a68968'];for(let i=-18;i<18;i++)for(let z=1;z<5;z+=.5)path([point(i,.6,z),point(i+1,.6,z),point(i+1,.6,z+.5),point(i,.6,z+.5)],palette[Math.abs(i+z*2)%2]);for(let i=0;i<160;i++){const x=(i*17%91-45)/3,z=1+(i*19%38)/10,p=point(x,.61,z),r=Math.max(.5,4/z);if(ground==='sand')dot(...p,r*.28,i%2?'#aa976f':'#e7d2ad');if(ground==='rock'){path([[p[0]-r,p[1]],[p[0]-r*.5,p[1]-r],[p[0]+r*.65,p[1]-r*.6],[p[0]+r,p[1]]],i%2?'#5b665f':'#a6ada0')}}
 for(let i=-15;i<=15;i+=5){path([point(i,-1,4),point(i,1,4)],'#654f45',7)}
 for(let x=-16;x<=16;x+=8){const a=point(x,.6,4),b=point(x,3.8,4),c=point(x,3.8,4.5);path([a,b,c],'#43534e',Math.max(2,w/190));if(daylight!=='day'){ctx.save();ctx.shadowColor='#ffe3a0';ctx.shadowBlur=12;dot(...c,3,'#ffe3a0');ctx.restore()}}
 
 const bend=phase==='fight'?tension*35:0,tip=[w*.62+Math.sin(clock*5)*(phase==='fight'?8:1),h*(phase==='cast'?.40:.50)+bend];
 ctx.lineCap='round';path([[w*.99,h*1.04],[w*.85,h*.86]],'#30483e',Math.max(24,w*.09));path([[w*.85,h*.86],[w*.81,h*.82]],'#bd906e',Math.max(16,w*.06));path([[w*.90,h*1.03],[w*.77,h*.72],[(w*.77+tip[0])/2,(h*.72+tip[1])/2-bend*.15],tip],'#263a36',4);path([[w*.90,h*1.03],[w*.82,h*.84]],'#be9567',12);ctx.save();ctx.translate(w*.82,h*.88);ctx.fillStyle='#263c3e';ctx.beginPath();ctx.ellipse(0,0,16,23,-.4,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#c0c6b9';ctx.lineWidth=4;ctx.beginPath();ctx.ellipse(-8,-8,12,10,-.4,0,Math.PI*2);ctx.stroke();const spin=holding?clock*13:0;path([[0,0],[Math.cos(spin)*18,Math.sin(spin)*18]],'#c0c6b9',3);ctx.restore();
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
function setup(open){el('gameSetup').hidden=!open;el('setupToggle').setAttribute('aria-expanded',String(open));}el('setupToggle').onclick=()=>setup(el('gameSetup').hidden);el('setupClose').onclick=el('setupApply').onclick=()=>setup(false);function state(name,text,label){phase=name;age=0;setup(false);el('setupToggle').disabled=!['ready','done'].includes(name);el('message').textContent=text;action.textContent=label;el('meter').hidden=name!=='fight'}
function cast(){
 el('landed').hidden=true;
 el('landed').classList.remove('show');
 hooked=species[Math.floor(Math.random()*species.length)];
 const dist=(12+castPower*20)*(el('gameRod').value==='surf'?1.6:el('gameRod').value==='spin'?1.25:1);castPower=0;targetX=player+Math.sin(yaw)*dist;targetZ=Math.cos(yaw)*dist;wait=2.4+Math.random()*4+Math.max(0,4-lureWeight()/3)*.25;
 state('cast','Yem suya doğru gidiyor.','Geri çek');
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
 clock+=dt;age+=dt;if(charging){castPower=Math.min(1,castPower+dt*.85);el('message').textContent='Atış gücü: %'+Math.round(castPower*100)+' · bırakınca atar';}
 if(phase==='ready'||phase==='done')player=Math.max(-12,Math.min(12,player+((directions.has('right')?1:0)-(directions.has('left')?1:0))*dt*5));
 if(phase==='cast'&&age>=.6)state('wait','Vuruş bekleniyor…','Geri çek');
 if(phase==='wait'&&age>=wait)state('bite','Vuruş! Şimdi tasmala.','Tasmala');
 if(phase==='bite'&&age>2)finish(false);
 if(phase==='fight'){
  const pull=.09+.07*Math.sin(clock*4)+.05*Math.sin(clock*7);tension=Math.max(0,tension+dt*(holding?.27+pull:-.48+pull));range+=dt*(holding?-.28:.037+pull*.13);targetZ=Math.max(4,4+range*18);el('meter').value=100*tension;
  if(tension>=1||range>1.22)finish(false);else if(range<=0)finish(true);
 }
}
let scene3d=null,failed3d=false;const canvas3d=el('scene3d');canvas3d.addEventListener('webglcontextlost',e=>{e.preventDefault();failed3d=true;canvas3d.hidden=true});
function frame(t){step(Math.min(.05,(t-(last||t))/1000));if(el('quality').value!=='low'&&!failed3d){try{canvas3d.hidden=false;if(!scene3d)scene3d=window.HPGame3D?.create(canvas3d);if(!scene3d)throw Error('WebGL yok');scene3d.draw({player,yaw,phase,age,clock,targetX,targetZ,tension,holding,quality:el('quality').value,light:el('daylight').value,ground:el('gameGround').value,lure:el('gameLure').value})}catch{failed3d=true;canvas3d.hidden=true;draw()}}else{canvas3d.hidden=true;draw()}last=t;requestAnimationFrame(frame)}
for(const dir of ['left','right']){
 const b=el(dir);b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);directions.add(dir)};
 b.onlostpointercapture=()=>directions.delete(dir);
}
canvas.onpointerdown=e=>{drag={x:e.clientX,yaw};canvas.setPointerCapture(e.pointerId)};
canvas.onpointermove=e=>{if(drag&&(phase==='ready'||phase==='done'))yaw=Math.max(-.48,Math.min(.48,drag.yaw+(drag.x-e.clientX)/w))};
canvas.onlostpointercapture=()=>drag=null;
action.onpointerdown=e=>{action.setPointerCapture(e.pointerId);if(phase==='ready'||phase==='done'){charging=true;castPower=.15}else press()};action.onpointerup=()=>{if(charging){charging=false;cast()}holding=false};action.onlostpointercapture=()=>{holding=false;charging=false};
action.onclick=e=>{if(e.detail===0){castPower=.65;press()}};
onkeydown=e=>{if(!el('gameSetup').hidden||['SELECT','INPUT','BUTTON'].includes(e.target.tagName))return;const dir={KeyA:'left',KeyD:'right',ArrowLeft:'left',ArrowRight:'right'}[e.code];if(dir){e.preventDefault();directions.add(dir)}if(e.code==='Space'&&e.target.tagName!=='A'){e.preventDefault();if(!e.repeat)press()}};
onkeyup=e=>{directions.delete(({KeyA:'left',KeyD:'right',ArrowLeft:'left',ArrowRight:'right'})[e.code]);if(e.code==='Space')holding=false};
onblur=()=>{holding=false;directions.clear()};onresize=resize;el('quality').onchange=resize;resize();requestAnimationFrame(frame);
