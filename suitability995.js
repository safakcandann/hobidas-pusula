/* Experimental planning index. No inferred fish presence or catch probability. */
(function(g){
'use strict';
const A=g.HP94,F=g.HPForecast,num=Number.isFinite;
const local=(k,d)=>typeof read==='function'?read(k,d):d;
const cache=new Map();
function meta(s){
 const key=s.id+'|'+s.lat+'|'+s.lon;
 const old=cache.get(key);
 if(old&&Date.now()-old.at<3000)return old;
 const note=local('shore_'+s.id,{})||{},rows=local('v94_av_results',[]);
 const now=Date.now(),seen=new Set(),hist=[];
 for(const r of Array.isArray(rows)?rows:[]){
 if(!A.validResult(r)||r.spotId!==s.id||seen.has(r.id)||r.at>now||now-r.at>730*864e5)continue;
 seen.add(r.id);hist.push(r)
 }
 const {bearing,bottom,depth995,temp995,measured995}=note;
 const obj={note:{bearing,bottom,depth995,temp995,measured995},hist,at:now};
 if(cache.size>50)cache.clear();cache.set(key,obj);return obj
}
function compass(v){
 const t=String(v??'').toLocaleLowerCase('tr').replace(/\s|°|-/g,'').replace(/(ya|ye|a|e)?bakıyor$/,'');
 if(/^\d{1,3}$/.test(t)&&+t<=360)return +t;
 const i=['kuzey','kuzeydoğu','doğu','güneydoğu','güney','güneybatı','batı','kuzeybatı'].indexOf(t);
 const j=['k','kd','d','gd','g','gb','b','kb'].indexOf(t);
 return Math.max(i,j)<0?null:45*Math.max(i,j)
}
function fit(s,id,x,coast,ctx=meta(s)){
 const rule=A.RULES[id],{note,hist}=ctx;
 const time=A.parseTime(x?.time),month=Number(x?.time?.slice(5,7));
 const none=reason=>({n:null,trust:'Yetersiz',why:[reason]});
 if(!rule||!num(time)||!num(coast))return none('Saatlik model eksik');
 if(F.conditions(x,s)?.hazard)return none('Riskli hava · avı ertele');
 const tags=A.habitats(s,note).tags,match=rule[0].split(' ').some(t=>tags.includes(t));
 const depth=+note.depth995>0?+note.depth995:s.fresh?null:g.hpDepth995?.(s);
 const manual=num(note.measured995)&&Math.abs(time-note.measured995)<=10800000&&Date.now()-note.measured995<=10800000&&note.temp995!=='';
 const water=manual?Number(note.temp995):s.fresh?null:x.sea;
 const all=hist.filter(r=>r.species===id),recent=all.filter(r=>Date.now()-r.at<=90*864e5);
 const prior=s.speciesBonus?.[id]>0;
 if(!all.length&&!prior&&(!tags.length||tags.every(t=>t==='lake'||t==='river')))return none('Yalnız su tipi biliniyor · zemin veya yerel av kaydı gerekli');
 let score=.36*coast+12,why=[],gaps=[];
 if(match){score+=18;why.push('Habitat uyumu')}else if(tags.length)why.push('Habitat eşleşmesi yok');else gaps.push('zemin');
 if(prior){score+=5;why.push('Mera notu')}
 const light=A.light(x),phase=rule[1],hour=F.preference(id,s,x.time).reasons.some(r=>r.endsWith('saatleri'));
 if(phase!=='any'&&light?light===phase:hour){score+=10;why.push('Saat uyumu')}
 if(!light)gaps.push('gün ışığı');
 if(num(depth)){
 if((depth<=5&&rule[0].includes('shallow'))||(depth>=15&&rule[0].includes('deep')))score+=4;
 why.push((+note.depth995>0?'Saha':'Model')+' derinliği '+depth.toFixed(1)+' m')
 }else gaps.push('derinlik');
 // Use recorded failures as well as catches. Small samples shrink toward neutral.
 function history(rs,weight,label){
 if(rs.length<3)return false;
 const wins=rs.filter(r=>r.count>0).length;
 score+=weight*(wins*2-rs.length)/(rs.length+4);why.push(label+' '+wins+'/'+rs.length);return true
 }
 if(!history(recent,10,'Son 90 gün'))gaps.push('3 yerel seans');
 const seasonal=all.filter(r=>{
 const d=Math.abs(new Date(r.at+10800000).getUTCMonth()+1-month);
 return Math.min(d,12-d)<=1&&Date.now()-r.at>90*864e5
 });
 if(!history(seasonal,7,'Benzer mevsim')){
 if(id==='cinekop'&&!s.fresh&&['BOGAZ','AVRUPA','ANADOLU','TEKIRDAG','YALOVA','BURSA','BALIKESIR','KOCAELI'].includes(s.region)&&[3,4,5,9,10,11].includes(month)){score+=5;why.push('Marmara göç dönemi')}
 else gaps.push('mevsim kaydı')
 }
 if(num(water)){
 why.push((manual?'Ölçüm ':'Model ')+water.toFixed(1)+' °C');
 if(!history(all.filter(r=>num(r.model?.sea)&&Math.abs(r.model.sea-water)<=2),6,'Benzer su sıcaklığı'))gaps.push('sıcaklık geçmişi')
 }else gaps.push('su sıcaklığı');
 if(!num(x.trend)||!num(x.trend6))gaps.push('basınç eğilimi');
 if(!s.fresh&&!num(x.current))gaps.push('akıntı');
 if(!num(compass(note.bearing)))gaps.push('kıyı yönü');
 if(gaps.length)why.push('Eksik · '+gaps.join(', '));
 const trust=recent.length>=10&&gaps.length<=1&&match?'Yüksek':(match||recent.length>=3)&&gaps.length<=5?'Orta':'Düşük';
 return {n:Math.min(100,Math.max(0,Math.round(score))),trust,why}
}
function pair(s,k,a,b,value){
 const first=fit(s,k,a,value),last=fit(s,k,b,value);
 return first.n==null?first:last.n==null?last:{...first,n:Math.round((first.n+last.n)/2)}
}
g.HP995={fit,pair,compass,bearing:s=>compass(meta(s).note.bearing),reset:()=>cache.clear()};
})(globalThis);
