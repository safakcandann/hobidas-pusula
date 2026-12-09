/* Original layered panoramas. Canvas is a texture source, never a remote asset. */
window.Coast=(()=>{
const PI=Math.PI,sin=Math.sin,cos=Math.cos;
function panorama(site,light){
 const c=document.createElement('canvas');c.width=2400;c.height=800;
 const g=c.getContext('2d'),n=light==='night',d=light==='dusk',kind=site.style;
 let seed=(Bosphorus.sites.indexOf(site)+1)*15313;
 const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const box=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};
 const dot=(x,y,r,col)=>{g.beginPath();g.arc(x,y,r,0,2*PI);g.fillStyle=col;g.fill()};
 function path(p,col,w=0){g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));if(w){g.strokeStyle=col;g.lineWidth=w;g.stroke()}else{g.fillStyle=col;g.fill()}}
 const grad=g.createLinearGradient(0,0,0,800);
 (n?['#061126','#102442','#1c3854','#657088']:d?['#1c465f','#5a8294','#e6ac92','#ffdb9f']:['#2267a1','#5cadd5','#97d0e8','#e3ebe5']).forEach((v,i)=>grad.addColorStop([0,.38,.81,1][i],v));
 box(0,0,c.width,800,grad);
 if(n)for(let i=0;i<1250;i++){g.globalAlpha=.3+rnd()*.64;dot(rnd()*2400,rnd()*710,rnd()*1.28,'#fffae5')}g.globalAlpha=1;
 const sx=1064,sy=n?529:d?673:527;
 const glow=g.createRadialGradient(sx,sy,12,sx,sy,n?104:340);
 glow.addColorStop(0,n?'#fffadc70':'#fff3c1ff');glow.addColorStop(.25,n?'#b5d3fc20':d?'#ffbc6d84':'#f5fbff54');glow.addColorStop(1,'#ffd79f00');
 box(sx-345,sy-345,690,690,glow);dot(sx,sy,n?21:26,n?'#eceee2':'#ffffdf');
 // Wind-sheared cloud banks, layered to avoid a uniform horizon.
 for(let i=0;i<116;i++){
  const x=rnd()*2400,y=175+rnd()*553,r=22+rnd()*149;
  for(let j=0;j<21;j++){
   const u=rnd()-.5;g.globalAlpha=(1-Math.abs(u))*(.018+rnd()*.054);
   g.fillStyle=n?'#93afc5':d?(i%4?'#ffe3bf':'#665d71'):'#ffffff';
   g.beginPath();g.ellipse(x+r*u*1.95,y+u*5+rnd()*7,r*(.1+rnd()*.48),r*(.014+rnd()*.066),-.046,0,PI*2);g.fill()
  }
 }g.globalAlpha=1;
 const hills=kind==='beach'?.14:kind==='coast'?.39:kind==='galata'?.61:1;
 const tones=n?['#25354b','#192c43','#102335']:d?['#9a797c','#705f6b','#40495a']:['#91adbb','#647f8b','#365864'];
 for(let j=0;j<3;j++){
  const off=seed;const h=x=>798-hills*(84-j*20+26*sin(x*.009+j*2+off*.000000001)+18*cos(x*.021+j)+5*sin(x*.068));
  for(let x=0;x<2400;x+=2){const y=h(x);box(x,y,2.5,810-y,tones[j])}
  for(let i=0;i<1000;i++){
   const x=rnd()*2400,y=h(x)+rnd()*42,w=4+rnd()*14,bh=(5+rnd()*21)*(.35+hills*.65);
   if(y>803)continue;
   const color=n?'#172739':d?['#b58678','#745f64','#957270','#554e59','#b28674'][i%5]:['#c8bdbc','#a5acaf','#e5d8c8','#6a818d','#b89c8c'][i%5];
   box(x,y-bh,w,bh+1,color);box(x+w*.7,y-bh,w*.3,bh,tones[j]);box(x-1,y-bh-1,w+2,2,tones[j]);
   for(let k=0;k<bh-4;k+=4)for(let a=1;a<w-1;a+=3.4)box(x+a,y-bh+2+k,1.5,1.8,(n||d)&&rnd()<.27?'#ffd58e':tones[j]);
   if(rnd()<.43)dot(x,y,3+rnd()*6,tones[j])
  }
 }
 const ink=n?'#0b1b2c':d?'#353e50':'#405963';
 function minaret(x,y,h){
  box(x-2,y-h,4,h,ink);path([[x-3,y-h],[x,y-h-23],[x+3,y-h]],ink);
  for(let j=0;j<2;j++)box(x-4,y-h+9+j*10,8,2,ink);
  if(n||d)dot(x,y-h-22,1,'#ffcf88')
 }
 function mosque(x,y,r){
  for(const k of [-1.45,1.45])minaret(x+k*r,y,r*2.45);
  dot(x,y-r*.57,r*.78,ink);box(x-r,y-r*.6,r*2,r*.7,ink);box(x-1,y-r*1.35-9,2,12,ink);
  for(let k=-3;k<=3;k++){dot(x+k*r*.31,y-r*.4,r*.23,ink);box(x+k*r*.29,y-r*.36,2,5,n||d?'#ffcd7a':'#d4c7ac')}
 }
 if(kind==='bridge'||kind==='school'){
  const a=961,b=1450,y=735,top=kind==='bridge'?537:565;
  function cable(x){const t=(x-a)/(b-a);return x<a?top+(a-x)*.55:x>b?top+(x-b)*.55:top+(y-24-top)*4*t*(1-t)}
  const pts=[];
  for(let x=550;x<=1870;x+=2){
   const yy=Math.min(y,cable(x));pts.push([x,yy]);if(x%12===0)box(x,yy,1,y-yy,ink+'bf');
   if((n||d)&&x%8===0)dot(x,yy,1.15,'#ffdcad')
  }
  path(pts,ink,2.7);
  for(const x of [a,b]){
   for(const k of [-1,1]){path([[x+k*6,top-5],[x+k*10,794]],ink,6);path([[x+k*6-2,top-5],[x+k*10-2,794]],n?'#5677bd':'#9b8580',1)}
   for(const yy of [top,top+14,y-24,y+12])box(x-9,yy,18,4,ink);
   dot(x,top-5,2,'#fc815a')
  }
  box(535,y,1326,7,ink);box(535,y-2,1326,1.5,n?'#7eb0ff':'#d19978');
  for(let x=570;x<1800;x+=17){box(x,y-8,1,8,ink);if(n||d)dot(x,y-8,1.8,'#ffdc93')}
  if(kind==='school'){box(1075,761,230,35,'#dbb998');for(let x=1081;x<1300;x+=9)box(x,768,4,23,ink);for(const x of [1088,1293]){box(x,739,10,60,'#b48b6c');path([[x-3,739],[x+5,708],[x+13,739]],ink)}}
 }else if(kind==='tower'){
  box(1294,774,135,20,ink);box(1326,727,31,60,ink);box(1321,720,41,12,ink);dot(1341,712,13,ink);box(1340,676,2,34,ink);box(1342,676,18,10,'#b3453e');box(1333,709,16,7,'#ffdc86');mosque(986,779,21);
 }else if(kind==='galata'||kind==='palace'){
  mosque(1300,781,kind==='galata'?49:27);mosque(955,789,23);
  if(kind==='galata'){box(1085,668,25,88,ink);box(1080,668,35,8,ink);path([[1078,668],[1098,622],[1117,668]],ink)}
  else{for(let x=907;x<1130;x+=12)dot(x,754+rnd()*12,12+rnd()*12,ink);box(990,723,76,20,ink);dot(1024,723,16,ink)}
 }else if(kind==='coast'){for(let x=895;x<1150;x+=22){const t=24+rnd()*48;box(x,795-t,17,t,ink);for(let y=0;y<t-3;y+=5)box(x+2,795-t+y+1,11,1.5,'#d49b72')}}
 if(kind==='bridge')mosque(1355,787,15);
 box(0,793,2400,7,ink);for(let i=0;i<520;i++){const x=rnd()*2400;dot(x,791+rnd()*6,rnd()*1.7+.2,n||d?'#ffe5a1':'#dae3da')}
 return c
}
function ferry(g,x,y,k,t){
 g.save();g.translate(x,y);g.scale(k,k);g.rotate(.009*sin(t*2));
 g.fillStyle='#fffdeaa3';for(let j=0;j<20;j++)g.fillRect(-79-j*4,1+sin(t*2+j)*1.8,16+j*2,.8);
 g.beginPath();g.moveTo(-73,-11);g.lineTo(72,-11);g.lineTo(57,0);g.lineTo(-66,0);g.fillStyle='#172f39';g.fill();
 g.fillStyle='#ece2c9';g.fillRect(-61,-24,118,13);g.fillRect(-46,-32,88,9);
 g.fillStyle='#293c43';for(let i=-57;i<55;i+=6){g.fillRect(i,-21,4,6);if(Math.abs(i)<41)g.fillRect(i,-30,4,5)}
 g.fillRect(-14,-45,11,14);g.fillRect(27,-55,1,25);g.fillStyle='#d49b4d';g.fillRect(-14,-42,11,8);g.fillStyle='#c44533';g.fillRect(-70,-30,1,20);g.fillRect(-78,-30,8,5);g.restore()
}
function foreground(g,w,h,s,v){
 const {H,k,cx}=v,t=s.t;
 if(!s.under){
 ferry(g,cx+(((t*10+346)%1270)-635)*k,H+10*k,k*.68,t);
 for(let i=0;i<7;i++){const x=cx+k*(sin(i*73)*282+sin(t*.16+i)*72),y=H-k*(113+(i*73)%125+sin(i+t*.48)*9),r=k*(4+2*sin(i));g.beginPath();g.moveTo(x-r*1.6,y+sin(t*3+i)*r*.45);g.quadraticCurveTo(x-r*.6,y-r*.42,x,y+1);g.quadraticCurveTo(x+r*.6,y-r*.42,x+r*1.6,y+sin(t*3+i)*r*.45);g.strokeStyle='#273644ce';g.lineWidth=1.45*k;g.stroke()}
 if(s.splash<1.4&&!['ready','done','cast','landed'].includes(s.phase)){
  const p=v.point(s.x,0,s.z),r=(.15+s.splash*1.6)*p[2];
  g.save();g.globalAlpha=1-s.splash/1.4;g.strokeStyle='#f5ffffc7';g.lineWidth=1.4;for(let i=1;i<=3;i++){g.beginPath();g.ellipse(p[0],p[1],r*i*.45,r*i*.072,0,0,PI*2);g.stroke()}
  for(let i=0;i<19;i++){const u=s.splash*1.8;if(u<1){g.fillStyle='#f7fff2';g.fillRect(p[0]+sin(i*7)*r,p[1]-4*u*(1-u)*(8+i),1.55,2)}}g.restore()
 }
 if(['bridge','school'].includes(s.site.style)){
  for(let j=0;j<16;j++){const u=(j*137+t*(j%2?14:-19)+14000)%1150-575;g.fillStyle=j%2?'#ffe5a6':'#fb795e';g.fillRect(cx+u*k,H-k*(j%2?66:69),5*k,2*k)}
 }
 const lead=h*.714;
 g.save();g.translate(0,lead);
 if(s.ground==='pier'){
  g.fillStyle='#493b36';g.fillRect(0,0,w,h-lead);for(let j=0;j<8;j++){let y=j*(12+j*2);g.fillStyle=['#82644e','#705041','#75594c'][j%3];g.fillRect(0,y,w,11+j*4);g.fillStyle='#332e2d45';for(let i=0;i<38;i++)g.fillRect((i*121+j*37-s.player*47+2300)%(w+200)-100,y+2+i%8,21+i*2,.65)}
  for(let i=-3;i<=3;i++){const x=w*.5+i*155-(s.player*50%155)-s.yaw*60;g.fillStyle='#362e2b';g.fillRect(x,-26,21,45);g.fillStyle='#967963';g.beginPath();g.ellipse(x+10.5,-26,10.5,3.5,0,0,PI*2);g.fill()}
 }else if(s.ground==='rock'){
  for(let i=0;i<w/34+6;i++){const x=i*42-70-s.player*14%42,y=sin(i*113)*21;g.fillStyle=i%2?'#485359':'#39454c';g.beginPath();g.moveTo(x-44,65);g.lineTo(x-25,y);g.lineTo(x+5,y-13);g.lineTo(x+38,y+7);g.lineTo(x+51,h*.3);g.lineTo(x-44,h*.3);g.fill();g.fillStyle='#6a7272';g.beginPath();g.moveTo(x-25,y);g.lineTo(x+5,y-13);g.lineTo(x+34,y+6);g.fill()}
 }else{g.fillStyle='#be996d';g.strokeStyle='#dfecd7bd';g.lineWidth=5;g.beginPath();for(let x=0;x<w+11;x+=9)g.lineTo(x,7*sin(x*.03+t)+3*cos(x*.066+t));g.stroke();g.lineTo(w,h);g.lineTo(0,h);g.fill()}
 g.restore();
 if(s.rain>0){g.strokeStyle='rgba(220,237,244,'+s.rain*.26+')';g.lineWidth=1;g.beginPath();for(let i=0;i<140;i++){const x=(i*107.74+sin(i*7.35)*173+t*154)%w,y=(i*79+t*760)%h;g.moveTo(x,y);g.lineTo(x+3,y+14)}g.stroke()}
 }else{
 g.fillStyle='#d0ffff73';for(let i=0;i<78;i++){const x=(i*157.327+sin(i*2.71)*127+t*11)%w,y=h-((i*87+t*(4+i%22))%h);g.beginPath();g.arc(x,y,.6+i%3*.34,0,PI*2);g.fill()}
 }
}
return {panorama,foreground}
})();
