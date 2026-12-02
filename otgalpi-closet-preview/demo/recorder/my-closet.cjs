const path=require('path'),fs=require('fs'),{spawnSync}=require('child_process');
const {chromium}=require('./deps.cjs')('playwright'),ffmpeg=require('./deps.cjs')('ffmpeg-static'),profile=require('../fixtures/personal-profile.json');
const {startCapture}=require('./closet-capture.cjs');
const out=path.resolve(__dirname,'../exports'),pause=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--disable-background-timer-throttling','--disable-renderer-backgrounding']});
 const viewport={width:430,height:794};
 const context=await browser.newContext({viewport,deviceScaleFactor:2,hasTouch:true,locale:'ko-KR',reducedMotion:'no-preference'});
 await context.addInitScript(p=>{localStorage.setItem('otgalpi.v2.onboarded','done');localStorage.setItem('otgalpi.v2.profile',JSON.stringify(p));localStorage.setItem('otgalpi.v3.follow',JSON.stringify(['clean']));localStorage.setItem('otgalpi.v3.askSnooze',new Date().toISOString().slice(0,10));const now=Date.now();localStorage.setItem('otgalpi.v2.look',JSON.stringify([['knit','지켜보는 중이에요'],['denim','지켜보는 중이에요'],['bag','지켜보는 중이에요'],['midi-skirt','코디 참고용이에요'],['blazer','코디 참고용이에요'],['loafers','곧 살 거예요'],['tote','그냥 예뻐서요']].map(([id,reason],i)=>({id,folder:null,savedAt:now-i*60000,reason}))));},profile);
 const p=await context.newPage(),clock=Date.now(),marks=[],errors=[];p.on('pageerror',e=>errors.push(e.message));const mark=name=>{marks.push({name,time:(Date.now()-clock)/1000});console.log(name)};
 try{
  await p.goto(process.env.OTGALPI_URL||'http://127.0.0.1:4188/',{waitUntil:'domcontentloaded'});await p.addStyleTag({content:'*,*::before,*::after{cursor:none!important}'});await p.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(i=>i.decode().catch(()=>{})))});await pause(1200);
  const capture=await startCapture(p,out,'my-closet');mark('start');await pause(1000);await p.locator('[data-act="tab"][data-view="my"]').click();await pause(2000);await p.screenshot({path:path.join(out,'my-closet-entry-check.png')});
  mark('mine');await p.locator('[data-act="wView"][data-v="mine"]').click();await pause(1700);
  mark('wish');await p.locator('[data-act="wView"][data-v="wish"]').click();await pause(1700);
  mark('folder');await p.locator('[data-act="wFolder"][data-v="👀"]').click();await pause(2000);const saved=p.locator('.fx-grid [data-id="knit"]');if(!await saved.isVisible())throw Error('앞에서 담은 니트가 폴더에 보이지 않습니다');if(await p.locator('.fx-grid [data-id]').count()<3)throw Error('폴더 아이템 부족');await p.screenshot({path:path.join(out,'my-closet-folder-check.png')});
  mark('reference');await p.locator('[data-act="wFolder"][data-v="👕"]').click();await pause(1500);
  mark('all');await p.locator('[data-act="wView"][data-v="all"]').click();await pause(1400);
  mark('select');await p.locator('[data-act="wSelect"]').click();await pause(1100);await p.locator('[data-act="wSelMix"]').click();await p.locator('.imc').waitFor({state:'visible'});await p.locator('[data-act="fitMine"][data-v="one"]').waitFor({state:'visible'});await pause(2000);await p.screenshot({path:path.join(out,'my-closet-styling-check.png')});
  mark('one-owned');await p.locator('[data-act="fitMine"][data-v="one"]').click();await pause(1900);
  mark('save');await p.locator('[data-act="fitSave"]').click();await pause(800);
  await p.locator('[data-act="closeSheet"]').first().click();await pause(800);mark('saved-folder');await p.locator('[data-act="wView"][data-v="fits"]').click();await pause(2000);if(!await p.locator('[data-act="fitOpen"]').count())throw Error('저장한 코디를 확인하지 못했습니다');await p.screenshot({path:path.join(out,'my-closet-saved-folder-check.png')});
  mark('end');const info=await capture.stop(path.join(out,'my-closet.mp4'));await context.close();await browser.close();if(errors.length)throw Error(errors.join('; '));console.log('SUCCESS',JSON.stringify(info));
 }catch(e){console.error(e.stack);await p.screenshot({path:path.join(out,'my-closet-failure.png')}).catch(()=>{});await context.close().catch(()=>{});await browser.close().catch(()=>{});process.exitCode=1;}
})();
