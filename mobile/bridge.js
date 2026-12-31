import "./release3.mjs";
import {bindBars} from './bars.mjs';
import {SystemBars} from '@capacitor/core';
if(typeof AbortSignal.timeout!=='function'){
  AbortSignal.timeout=ms=>{
    const controller=new AbortController();
    setTimeout(()=>controller.abort(new DOMException('Timed out','TimeoutError')),ms);
    return controller.signal;
  };
}
import {registerPlugin} from '@capacitor/core';
import {diagnostics} from './diagnostics2.mjs';
import {notifications,closePanel} from './services2.mjs';
import {tracks} from './tracks.mjs';
import { CapacitorHttp } from '@capacitor/core';
import { attachMap, stats, publicFeed, outlook } from './rc.mjs';
import { Network } from '@capacitor/network';
import { LocalNotifications } from '@capacitor/local-notifications';
import { PushNotifications } from '@capacitor/push-notifications';
import { beta, reminderTarget } from './beta.mjs';
import { Camera, MediaTypeSelection } from '@capacitor/camera';
import { Geolocation } from '@capacitor/geolocation';
import { CapacitorBarcodeScanner, CapacitorBarcodeScannerTypeHint } from '@capacitor/barcode-scanner';
import { device03 } from './device03.mjs';
import { Capacitor } from '@capacitor/core';
import { Browser } from '@capacitor/browser';
import { App } from '@capacitor/app';
import { Haptics, ImpactStyle } from '@capacitor/haptics';

window.hpRC={attachMap,stats,outlook};
if (Capacitor.isNativePlatform()) {
  const platform=Capacitor.getPlatform();
  const health=diagnostics(registerPlugin('FieldHealth'),platform);
  const alerts=(platform==='ios'?IOS_REMOTE:ANDROID_REMOTE)?notifications(PushNotifications,platform):null;
  if(EMAIL_CLOSE)window.hpClose2=closePanel;
  window.hpRC.track=tracks(registerPlugin('BackgroundGeolocation'),LocalNotifications,platform,health.track);
  window.hpRC.feed=publicFeed(CapacitorHttp);
  const shortcut=({url}={})=>{
    const dest={'hobidas-launch://map':'PUSULA','hobidas-launch://gear':'GEAR'}[url];
    if(dest&&typeof dest==='string'&&!document.querySelector('dialog[open]'))window.hpOpen17?.(dest);
  };
  window.addEventListener('load',()=>{
    LocalNotifications.addListener('localNotificationActionPerformed',event=>{
      const target=reminderTarget(event.notification?.id);
      if(target)shortcut({url:'hobidas-launch://'+target});
    }).catch(()=>{});
    App.addListener('appUrlOpen',shortcut);
    App.getLaunchUrl().then(link=>{if(link)setTimeout(()=>shortcut(link),450)}).catch(()=>{});
  },{once:true});
  window.hpBeta04=beta({alerts,health,network:Network,local:LocalNotifications,push:PushNotifications,
    configured:Capacitor.getPlatform()==='ios'?IOS_PUSH_TEST:ANDROID_PUSH_TEST});
  // The shared PKCE flow validates the callback before consuming a code.
  window.hpOAuth02 = {
    callback: 'com.hobidas.pusula://auth/callback',
    open: url => Browser.open({url}),
    close: () => Browser.close().catch(()=>{}),
    async listen(receive){
      await App.addListener('appUrlOpen',event=>receive(event.url));
      const launch=await App.getLaunchUrl();
      if(launch?.url)receive(launch.url);
    }
  };
  document.documentElement.dataset.native = Capacitor.getPlatform();
  const root=document.documentElement;
  try{
    const mode=localStorage.getItem('hp999theme');
    root.classList.toggle('night999',mode==='dark'||(mode==='system'&&matchMedia('(prefers-color-scheme: dark)').matches));
  }catch{}
  bindBars(root,document.querySelector('meta[name=theme-color]'),SystemBars,
    Capacitor.getPlatform()==='android'?registerPlugin('BarSurface'):null,window);
  window.hpPermissions23 = async () => {
    // Read current states only. Opening settings never requests access.
    const [camera, geo, notifications] = await Promise.all(
      [Camera, Geolocation, LocalNotifications].map(async plugin => {
        try { return await plugin.checkPermissions() } catch { return {} }
      })
    );
    return { camera:camera.camera, location:geo.location, display:notifications.display };
  };
  window.hpTouchMobile = () => Haptics.impact({style:ImpactStyle.Light}).catch(()=>{});
  window.hpDevice03=device03({
    camera:Camera,gps:Geolocation,scanner:CapacitorBarcodeScanner,
    photoType:MediaTypeSelection.Photo,allFormats:CapacitorBarcodeScannerTypeHint.ALL,
    convert:path=>Capacitor.convertFileSrc(path),impact:window.hpTouchMobile
  });
  App.addListener('pause',()=>{
    if(!window.hpRC.track.running)window.HP22?.stop();
    window.hpDevice03.geo.stop();
    window.dispatchEvent(new Event('hp-pause03'));
  });
  App.addListener('resume',()=>{
    window.dispatchEvent(new Event('hp-resume03'));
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
