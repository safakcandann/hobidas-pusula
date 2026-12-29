// SystemBars styles refer to the surface behind the icons.
export function bindBars(root,meta,system,native,events){
 let previous;
 const paint=(force=false)=>{
  const dark=root.classList.contains('night999');
  const color=dark?'#000000':'#ffffff';
  for(const item of root.querySelectorAll('body > header,nav.hp53-nav')){
   item.style.setProperty('background',color,'important');
  }
  if(!force&&dark===previous)return;
  previous=dark;
  root.style.setProperty('--hp-bars',color);
  if(meta)meta.content=color;
  system.setStyle({style:dark?'DARK':'LIGHT'}).catch(()=>{previous=undefined});
  native?.paint({dark}).catch(()=>{previous=undefined});
 };
 const observer=new MutationObserver(()=>paint());
 observer.observe(root,{attributes:true,attributeFilter:['class']});
 events.addEventListener('hp-resume03',()=>paint(true));
 events.addEventListener('DOMContentLoaded',()=>paint(true),{once:true});
 events.addEventListener('pageshow',()=>paint(true));
 paint();
}
