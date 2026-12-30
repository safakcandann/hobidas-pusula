export function apply3(name,source){
 function swap(before,after){
  if(!source.includes(before))throw Error('Missing Beta 3 integration point in '+name+' '+before);
  source=source.replace(before,()=>after)
 }
 if(name==='index.html')swap('>Pusula</span></h1>','>Pusulam</span></h1>');
 if(name==='studio222.js'){
  swap("add(document.body,'div',null,'offline222')","add(document.querySelector('body > header')||document.body,'div',null,'offline222')");
  swap('Çevrimdışısın · Tahminler eski olabilir. Paylaşım için bağlan.','Çevrimdışı · Tahminler eski olabilir');
  source=source.replace(/Offline · Forecasts may be stale\.[^']*/,'Offline · Forecasts may be outdated')
 }
 if(name==='today-card.js')swap('window.HP222?.home(box);','window.HP222?.home(box);window.hp3.home(box,r);');
 if(name==='gear-simple.js'){
  swap('window.Calm14?.stock(host,records);','window.hp3.inventory(host,gear,records);window.Calm14?.stock(host,records);');
  swap('function renderCard(item){',`const compare3=window.hp3.comparison(results,{title:productTitle,range:productRange,photo:photoUrl10,picture:product10,pick,spec:specs,sample:sample12});
  function renderCard(item){`);
  swap('row.append(b,f);return row','row.append(b,f);compare3.add(item,row);return row');
  swap('more.hidden=matches.length<=limit;', 'compare3.paint();more.hidden=matches.length<=limit;');
  swap('function pick(x){selected=x;', 'function pick(x){category.value=x.category;selected=x;')
 }
 if(name==='services10.js'){
  const start=source.indexOf('  const bio=(Array.isArray(f?.biology)'),end=source.indexOf("\n}",start);
  if(start<0||end<0||!source.slice(start,end).includes('return {stations:'))throw Error('Marine feed changed');
  source=source.slice(0,start)+' }\n return {stations:[...stations.values()],...window.hp3.marine(feeds,now)}'+source.slice(end);
  swap('if(km<=limit&&(!best||km<best.km))','if(km<=limit&&(!best||km<best.km||km===best.km&&r.at>best.at))')
 }
 return source
}
