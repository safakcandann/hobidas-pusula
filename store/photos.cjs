// Generate a review list without downloading product images.
const fs=require('fs'),vm=require('vm'),path=require('path');
const test=fs.readFileSync('tests/v10-data.cjs','utf8').split('assert(pics.every')[0];
const rows=vm.runInNewContext(test+'\npics',{require,__dirname:path.resolve('tests'),console});
const csv=['source,image,rights'].concat(rows.map(([source,image])=>[source,image,'unverified'].map(v=>JSON.stringify(v||'')).join(',')));
fs.writeFileSync('store/photo-review.csv',csv.join('\n'));
console.log('Images by host',Object.entries(Object.groupBy(rows,r=>new URL(r[1]).hostname)).map(([k,v])=>[k,v.length]));
