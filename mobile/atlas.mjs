// Generate a coarse regional basemap, without requesting or storing online tiles.
import {feature} from 'topojson-client';
import {readFileSync,writeFileSync,copyFileSync} from 'node:fs';
function clip(points,axis,value,sign){
 const result=[];
 let a=points.at(-1);
 for(const b of points){
  const inside=x=>(x[axis]-value)*sign>=0;
  if(inside(a)!==inside(b)){
   const k=(value-a[axis])/(b[axis]-a[axis]);
   result.push(a.map((x,i)=>x+(b[i]-x)*k));
  }
  if(inside(b))result.push(b);
  a=b;
 }
 return result;
}
function ring(points){
 for(const args of [[0,24,1],[0,46,-1],[1,34,1],[1,44,-1]])points=clip(points,...args);
 if(points.length<3)return [];
 points.push(points[0]);
 return points.map(p=>p.map(x=>+x.toFixed(5)));
}
export function atlas(out){
 const data=JSON.parse(readFileSync('node_modules/world-atlas/land-10m.json'));
 const coordinates=[];
 for(const {geometry:g} of feature(data,data.objects.land).features){
  for(const poly of g.type==='Polygon'?[g.coordinates]:g.coordinates){
   const [first,...holes]=poly.map(ring);
   if(first?.length)coordinates.push([first,...holes.filter(h=>h.length)]);
  }
 }
 if(!coordinates.length)throw Error('Regional atlas is empty');
 copyFileSync('node_modules/world-atlas/LICENSE',out+'vendor/world-atlas-LICENSE.txt');
 writeFileSync(out+'coast-rc.json',JSON.stringify({type:'MultiPolygon',coordinates}));
}
