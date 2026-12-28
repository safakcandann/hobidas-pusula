import { Capacitor } from '@capacitor/core';
import { App } from '@capacitor/app';
import { Haptics, ImpactStyle } from '@capacitor/haptics';

if (Capacitor.isNativePlatform()) {
  document.documentElement.dataset.native = Capacitor.getPlatform();
  window.hpTouchMobile = () => Haptics.impact({style:ImpactStyle.Light}).catch(()=>{});
  App.addListener('appStateChange',({isActive})=>{
    if(!isActive){
      window.HP22?.stop();
      return;
    }
    window.hpTodayRefresh?.();
    window.HP22?.refresh();
  });
  if(Capacitor.getPlatform()==='android'){
    App.addListener('backButton',({canGoBack})=>{
      const current=Array.from(document.querySelectorAll('dialog[open]')).at(-1);
      if(current){
        if(current.classList.contains('compose223')){
          const edit=current.querySelector('.studio222:not([hidden])');
          if(edit && !edit.querySelector('.dock223').hidden){
            edit.querySelector('.dockTop223 button').click();return
          }
          if(!current.querySelector('.share223').hidden){
            current.querySelector('.share223 button').click();return
          }
          current.querySelector(edit?'.top223 button':'.exit223').click();return
        }
        if(current.dispatchEvent(new Event('cancel',{cancelable:true})))current.close();
      }else if(canGoBack)history.back();
      else if(document.body.dataset.hp54page!=='HOME'&&window.hpOpen17)window.hpOpen17('HOME');
      else App.minimizeApp();
    });
  }
}
