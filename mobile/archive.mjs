// Build locally with credentials already provisioned by the owner. No upload.
import {spawnSync} from 'node:child_process';
import {existsSync,mkdirSync} from 'node:fs';
import {isAbsolute,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL('.',import.meta.url)));
const env=process.env;
const platform=process.argv[2],num=env.HP_BUILD;
function check(ok,message){if(!ok){console.error(message);process.exit(1)}}
check(['ios','android'].includes(platform),'Specify ios or android');
check(/^[1-9]\d{0,8}$/.test(num),'Set HP_BUILD to a positive build number');
check(!env.HP_PUSH_TEST,'Disable HP_PUSH_TEST before archiving');
const ios=platform==='ios';
const signing=['HP_KEYSTORE','HP_STORE_PASSWORD','HP_KEY_ALIAS','HP_KEY_PASSWORD'];
const run=(command,args,cwd='.',useKeys=false)=>{
  const vars={...env};
  if(!useKeys)for(const k of signing)delete vars[k];
  const result=spawnSync(command,args,{stdio:'inherit',cwd,env:vars});
  check(result.status===0,command+' failed');
};
const output=resolve('archives','Hobidas-'+num+'.xcarchive');
if(ios){
  check(process.platform==='darwin','macOS and Xcode required');
  check(/^[A-Z0-9]{10}$/.test(env.HP_TEAM_ID),'Set HP_TEAM_ID');
  check(!existsSync(output),'Archive exists. Choose another HP_BUILD');
}else{
  for(const k of signing)check(env[k],'Missing '+k);
  check(isAbsolute(env.HP_KEYSTORE)&&existsSync(env.HP_KEYSTORE),'Set an absolute keystore path');
  check(env.ANDROID_HOME||env.ANDROID_SDK_ROOT||existsSync('android/local.properties'),'Android SDK required');
}
run('npm',['run','sync']);
run('npm',['test']);
if(ios){
  mkdirSync('archives',{recursive:true});
  run('xcodebuild',['-project','ios/App/App.xcodeproj','-scheme','App','-configuration','Release',
    '-destination','generic/platform=iOS','-archivePath',output,'DEVELOPMENT_TEAM='+env.HP_TEAM_ID,
    'CURRENT_PROJECT_VERSION='+num,'archive']);
  check(existsSync(output+'/Products/Applications/App.app'),'App archive missing');
  console.log(output);
}else{
  run('sh',['gradlew','--no-daemon','-PhpSignedBeta=true','bundleRelease'],'android',true);
  const bundle=resolve('android/app/build/outputs/bundle/release/app-release.aab');
  check(existsSync(bundle),'Bundle missing');
  const result=spawnSync('jarsigner',['-J-Duser.language=en','-verify',bundle],{encoding:'utf8'});
  check(result.status===0&&result.stdout.includes('jar verified.'),'AAB signature not confirmed');
  console.log(bundle);
}
