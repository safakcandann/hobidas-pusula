import { Network } from '@capacitor/network';
import { LocalNotifications } from '@capacitor/local-notifications';
import { PushNotifications } from '@capacitor/push-notifications';
import { beta } from './beta.mjs';
import { Camera, MediaTypeSelection } from '@capacitor/camera';
import { Geolocation } from '@capacitor/geolocation';
import { CapacitorBarcodeScanner, CapacitorBarcodeScannerTypeHint } from '@capacitor/barcode-scanner';
import { device03 } from './device03.mjs';
import { Capacitor } from '@capacitor/core';
import { Browser } from '@capacitor/browser';
import { App } from '@capacitor/app';
import { Haptics, ImpactStyle } from '@capacitor/haptics';

if (Capacitor.isNativePlatform()) {
  window.hpBeta04=beta({network:Network,local:LocalNotifications,push:PushNotifications,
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
  window.hpTouchMobile = () => Haptics.impact({style:ImpactStyle.Light}).catch(()=>{});
  window.hpDevice03=device03({
    camera:Camera,gps:Geolocation,scanner:CapacitorBarcodeScanner,
    photoType:MediaTypeSelection.Photo,allFormats:CapacitorBarcodeScannerTypeHint.ALL,
    convert:path=>Capacitor.convertFileSrc(path),impact:window.hpTouchMobile
  });
  App.addListener('pause',()=>{
    window.HP22?.stop();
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
