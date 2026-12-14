/* Boğazda Olta • all distances in game metres, time in seconds. Fictional game balance. */
(function(root){
'use strict';
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n)),tau=Math.PI*2;
const sites=[
 ['Bebek','Boğaz', 'pier',.46,8, [5,3,3,2], 'bridge'],
 ['Büyükçekmece Albatros','Marmara','rock',.18,4,[5,4,2,2],'coast'],
 ['Kumburgaz','Marmara','sand',.12,3,[3,6,1,4],'beach'],
 ['Galata Köprüsü','Haliç','pier',.26,9,[7,2,4,1],'galata'],
 ['Sarayburnu','Boğaz','rock',.62,10,[3,3,7,2],'palace'],
 ['Üsküdar','Boğaz','pier',-.47,7,[5,2,5,3],'tower'],
 ['Kuleli','Boğaz','rock',-.58,11,[6,3,4,2],'school']
].map(([name,sea,ground,current,depth,weights,style])=>({name,sea,ground,current,depth,weights,style}));
const species=[
 ['İstavrit',12,28,1,.12,.39,1.85,1.0],
 ['Levrek',24,78,2,.48,.67,2.85,1.45],
 ['Çinekop',15,25,1.4,.28,.53,3.4,1.2],
 ['Zargana',32,79,.19,.22,.42,3.9,1.6]
].map(([name,lo,hi,bulk,power,pull,speed,turn],id)=>({id,name,lo,hi,bulk,power,pull,speed,turn}));
const rods=[['LRF · 2–12 g',2,12],['Spin · 10–40 g',10,40],['Surf · 100–200 g',100,200]].map(([name,min,max])=>({name,min,max}));
const lures=[
 ['Baby worm · 2,5 g',2.5,'worm'],['Silikon · 3 g',3,'worm'],['Micro jig · 5 g',5,'jig'],['Kaşık · 7 g',7,'spoon'],['Minnow · 15 g',15,'minnow'],['Metal jig · 20 g',20,'jig'],['Kaşık · 12 g',12,'spoon'],['Yemli dip · 120 g',120,'bait'],['Yemli dip · 150 g',150,'bait']
].map(([name,g,type])=>({name,g,type}));
function bag(items){
 const r=rods.slice(),l=lures.slice(),ok=n=>Number.isFinite(n)&&n>0&&n<=1000;
 for(const a of Array.isArray(items)?items:[]){
  if(!a||a.qty===0||typeof a.name!=='string'||!a.name.trim()||!ok(a.max))continue;
  const name='Çantam · '+a.name.slice(0,72);
  if(a.type==='rod'&&Number.isFinite(a.min)&&a.min>=0&&a.min<=a.max)r.push({name,min:a.min,max:a.max});
  if(a.type==='lure'){
   const t=[a.category,a.name,a.specs].join(' ').toLocaleLowerCase('tr');
   l.push({name:name+' · '+a.max+' g',g:a.max,type:/yemli|bait|dip tak/.test(t)?'bait':/minnow|popper|pencil/.test(t)?'minnow':/microjig|metal jig|mikro jig/.test(t)?'jig':/spoon|kaşık/.test(t)?'spoon':'worm'});
  }
 }
 return {rods:r,lures:l};
}
function create(options={},random=Math.random){
 const s={phase:'ready',dist:0,rain:0,splash:2,t:0,age:0,site:sites[0],rod:rods[0],lure:lures[2],ground:'pier',light:'dusk',weather:'auto',speed:1,drag:.64,
  x:0,z:0,depth:0,yaw:0,player:0,tension:0,spool:0,fish:null,holding:false,jerk:0,charge:0,bed:2,wind:0,drift:0,school:[],...options};
 const phase=(p,msg='')=>{s.phase=p;s.age=0;s.message=msg};
 const distance=()=>Math.hypot(s.x-s.player,s.z);
 function bottom(){return Math.max(1.25,Math.min(s.site.depth,s.z*(s.ground==='sand'?.095:.21)+(s.ground==='pier'?3:1.25))+(s.ground==='rock'?.62*Math.sin(s.x*1.6+s.z):.15*Math.sin(s.z*.45)))}
 function cast(power){
  if(!['ready','done'].includes(s.phase))return;
  const w=s.lure.g, load=clamp(w/Math.max(s.rod.max,.1),.01,1),shape={jig:1.16,spoon:1.07,worm:.93,minnow:.96,bait:1}[s.lure.type];
  s.dist=clamp((13+9.8*Math.log2(1+w))*(.63+.47*Math.sqrt(load))*shape*(.34+.66*clamp(power,0,1))*(1-s.wind*.013),5,115);
  s.flight=.46+Math.sqrt(s.dist)*.12;s.flyX=s.player+Math.sin(s.yaw)*s.dist+s.wind*s.flight*.09;s.flyZ=Math.cos(s.yaw)*s.dist;
  Object.assign(s,{x:s.player,z:0,depth:0,fish:null,holding:false,tension:0,jerk:0,charge:0,bed:2,cool:0,stuck:0,splash:0,follow:0});
  // The school, not a predetermined catch, occupies several water layers.
  s.school=species.map((f,i)=>({id:i,x:s.flyX+random()*12-6,z:Math.max(3,s.flyZ*(.45+random()*.65)),depth:[.9,1.8,1.25,.22][i]*(.65+random()*.75),turn:random()*tau,activity:random()<.54?.4+random()*.8:0}));
  phase('cast');
 }
 function fail(msg){s.holding=false;s.tension=0;phase('done',msg)}
 function hook(){
  if(s.phase!=='bite')return;
  s.energy=1;s.tension=.27;s.strain=0;s.slack=0;s.holding=false;s.run=0;s.splash=0;s.startDist=distance();phase('fight');
 }
 function twitch(){
  if(s.phase==='snag'){s.stuck+=.53;if(s.stuck>=1){s.depth=Math.max(0,s.depth-.9);s.cool=3;s.jerk=1;phase('retrieve')}return}
  if(s.phase==='retrieve'&&s.jerk<.4){s.jerk=1;s.depth=Math.max(.04,s.depth-.42)}
 }
 function encounter(dt){
  const night=s.light==='night',dusk=s.light==='dusk',lift=s.holding?s.speed:0;
  const affinity={worm:[1,.9,.5,.55],jig:[1,.55,1,.48],spoon:[.64,.61,1,.95],minnow:[.26,1,.87,.57],bait:[.8,.8,.42,.19]}[s.lure.type];
  s.follow=0;
  for(const f of s.school){
   if(s.lure.type==='bait'&&f.id!==3)f.depth=Math.min(bottom()-.05,s.depth+.36);
   const dx=s.x-f.x,dz=s.z-f.z,d=Math.hypot(dx,dz),dd=Math.abs(s.depth-f.depth);
   const i=f.id,tempo=[.84,.57,1.38,1.16][i],motion=s.lure.type==='bait'?(lift?.22:1):(.18+.82*Math.exp(-Math.abs(tempo-lift)*1.35)+.4*s.jerk);
   const light=dusk?1.14:night?[1.17,1.35,.68,.22][i]:[.82,.67,1,1.4][i];
   const habitat=s.ground==='rock'&&i===1?1.35:s.ground==='pier'&&i===0?1.2:s.ground==='sand'&&i===3?1.25:1;
   const interest=affinity[i]*motion*light*habitat*f.activity*s.site.weights[i]/5*(1-.22*s.rain);
   f.turn+=dt*(1+i*.21);
   if(d<10&&dd<2.1&&interest>.11&&s.age<19){
    const speed=Math.min(d,dt*(1.5+species[i].speed*.65)*clamp(interest*2,.4,1));
    f.x+=dx*speed/(d||1);f.z+=dz*speed/(d||1);f.depth+=clamp(s.depth-f.depth,-.6*dt,.6*dt);
    if(d<3&&dd<1)s.follow=Math.max(s.follow,interest);
    if(d<1.28&&dd<.58&&s.age>.9&&s.cool<=0&&random()<1-Math.exp(-dt*interest*.235)){
     const kind=species[i],cm=Math.round(kind.lo+(kind.hi-kind.lo)*Math.pow(random(),1.65));
     s.fish={...kind,cm,g:Math.round(.0094*kind.bulk*cm**3),seed:random()*tau};
     s.holding=false;phase('bite');return;
    }
   }else{f.x+=Math.sin(f.turn)*dt;f.z+=Math.cos(f.turn)*dt*.54}
  }
 }
 function step(dt){
  s.bed=bottom();s.age+=dt;s.t+=dt;s.splash+=dt;s.jerk=Math.max(0,s.jerk-1.7*dt);s.cool=Math.max(0,s.cool-dt);
  const weather=s.weather==='auto'?.5+.5*Math.sin(s.t*.022-.74+sites.indexOf(s.site)):s.weather==='rain'?1:s.weather==='wind'?.65:0;
  s.rain=clamp((weather-.78)*4.55,0,1);s.wind=1.1+weather*6.7+.68*Math.sin(s.t*.52);s.drift=s.site.current*(1+.23*Math.sin(s.t*.51));
  if(s.phase==='ready'||s.phase==='done'){s.player=clamp(s.player+(s.walk||0)*dt*3.4,-12,12);return}
  if(s.phase==='cast'){
   const t=clamp(s.age/s.flight,0,1);s.x=s.player+(s.flyX-s.player)*t;s.z=s.flyZ*t;s.depth=-Math.sin(t*Math.PI)*s.dist*.16;
   if(t>=1){s.splash=0;s.depth=0;phase('retrieve')}return
  }
  if(s.phase==='bite'){if(s.age>1.65)fail('Vuruşu kaçırdın.');return}
  if(s.phase==='snag'){if(s.age>7||s.holding&&s.age>1.5)fail('Yem dipte kaldı.');return}
  const reel=s.holding?s.speed*1.62:0;
  s.spool+=dt*reel*6.4;
  if(s.phase==='retrieve'){
   const type=s.lure.type,d=distance()||.1;
   const sink=({jig:.38,spoon:.25,worm:.195,minnow:.055,bait:.2}[type])*Math.sqrt(s.lure.g);
   s.x+=dt*(s.drift*.64-reel*(s.x-s.player)/d);s.z-=dt*reel*s.z/d;
   s.depth=clamp(s.depth+dt*(sink-(type==='minnow'?0:reel*.48)-s.jerk*.85),.025,bottom());
   if(type==='minnow'&&reel)s.depth+=dt*(Math.min(1.25,bottom())-s.depth)*2;
   s.tension=clamp(.04+reel*.056+s.jerk*.2+Math.abs(s.drift)*.064,0,.55);
   if(distance()<1.45||s.z<.9||s.age>48||Math.abs(s.x-s.player)>s.dist+9){fail('Yem döndü. Bu atışta vuruş yok.');return}
   if(s.depth>=bottom()-.01&&s.ground==='rock'&&s.cool<=0&&random()<dt*.15){s.holding=false;s.stuck=0;phase('snag');return}
   encounter(dt);return;
  }
  if(s.phase!=='fight')return;
  const f=s.fish,t=s.age,p=f.seed+t*f.speed;
  const burst=Math.pow(Math.max(0,Math.sin(p*.74)+.23*Math.sin(2*p)),3);
  s.run=clamp((.22+burst*.78)*s.energy,0,1);
  s.energy=Math.max(.045,s.energy-dt*(.048+.05*s.run+.024*reel)/(1+f.power));
  const force=(f.pull*(.39+s.run)+f.cm/160)*(.53+s.energy*.47);
  const slip=Math.max(0,force-s.drag)*3.7;
  s.strain=clamp(s.strain+dt*(reel&&s.run>.48?.72:-.54),0,1);
  const load=s.strain*.22+force*.79+Math.max(0,s.run-.65)*f.power*1.55+reel*(.16+s.drag*.23)+s.drag*.1-.13*slip;
  s.tension=clamp(s.tension+dt*(load-s.tension)*3.9,0,1.1);
  s.slack=!reel&&s.tension<.21?s.slack+dt:0;
  const d=distance(),delta=dt*(slip+.36*s.run-reel*1.28*(1-.34*s.run));
  const a=clamp(Math.atan2(s.x-s.player,s.z)+dt*Math.cos(p*.61)*f.turn*(.2+s.energy)/(d+1),-1.25,1.25);
  s.z=Math.cos(a)*(d+delta);s.x=s.player+Math.sin(a)*(d+delta);
  s.depth=clamp(s.depth+dt*(Math.sin(p)*f.turn-.28*reel),.035,Math.min(bottom(),d*.18));
  if(s.depth<.1&&s.run>.3&&s.splash>.62)s.splash=0;
  if(s.tension>=1||s.slack>3||s.age>68||distance()>s.startDist+14){fail(s.tension>=1?'Misina koptu. Kalamayı gevşet.':'Balık kurtuldu.');return}
  if(distance()<=1.65){s.holding=false;s.tension=0;s.splash=0;phase('landed')}
 }
 return {s,cast,hook,step,twitch,bottom,distance,reset:()=>{s.holding=false;s.fish=null;s.tension=0;s.depth=0;s.school=[];phase('ready')}};
}
const api={sites,species,bag,create,clamp};
if(typeof module!=='undefined')module.exports=api;else root.Bosphorus=api;
})(globalThis);
