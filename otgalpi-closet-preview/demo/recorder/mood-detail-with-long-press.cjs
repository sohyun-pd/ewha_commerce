const path=require('path'),fs=require('fs');
const {spawnSync}=require('child_process');
const {chromium}=require('./deps.cjs')('playwright');
const ffmpeg=require('./deps.cjs')('ffmpeg-static');
const profile=require('../fixtures/personal-profile.json');
const scenario=require('../scenarios/mood-detail.json'),timing=require('../timelines/mood-detail.json');
const out=path.resolve(__dirname,'../exports');fs.mkdirSync(out,{recursive:true});
const pause=ms=>new Promise(r=>setTimeout(r,ms));
function ff(args){const r=spawnSync(ffmpeg,['-hide_banner','-loglevel','error','-y',...args],{encoding:'utf8'});if(r.status)throw Error(r.stderr);}
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--disable-background-timer-throttling','--disable-renderer-backgrounding']});
 const context=await browser.newContext({viewport:scenario.viewport,deviceScaleFactor:1,hasTouch:true,locale:'ko-KR',reducedMotion:'no-preference',recordVideo:{dir:out,size:scenario.viewport}});
 await context.addInitScript(profile=>{localStorage.setItem('otgalpi.v2.onboarded','done');localStorage.setItem('otgalpi.v2.profile',JSON.stringify(profile));localStorage.setItem('otgalpi.v3.follow',JSON.stringify(['clean']));},profile);
 const page=await context.newPage(),video=page.video(),errors=[],marks=[],clock=Date.now();page.on('pageerror',e=>errors.push(e.message));
 const mark=name=>{const seconds=(Date.now()-clock)/1000;marks.push({name,seconds});console.log(name,seconds.toFixed(2));};
 const swipe=async(from,to,duration=230)=>{const touch=await context.newCDPSession(page);await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[from]});for(let i=1;i<=18;i++){const t=i/18,e=t*t*(3-2*t);await touch.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:from.x+(to.x-from.x)*e,y:from.y+(to.y-from.y)*e}]});await pause(duration/18);}await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await touch.detach();};
 try{
  await page.goto(process.env.OTGALPI_URL || 'http://127.0.0.1:4174/',{waitUntil:'domcontentloaded'});
  await page.addStyleTag({content:'*,*::before,*::after{cursor:none!important}'});
  await page.evaluate(async()=>{await document.fonts.ready;const faces=await document.fonts.load('16px JoseonGulim','옷갈피');if(!faces.length||faces.some(face=>face.status!=='loaded'))throw Error('조선굴림을 불러오지 못했습니다');});
  await page.locator('[data-act="moodOpen"]').click();await page.locator('#gc-clean').click();await page.locator('.core-page').waitFor({state:'visible'});
  await page.evaluate(async()=>{await Promise.all([...document.images].map(i=>i.decode().catch(()=>{})));});await pause(1200);
  mark('start');await pause(timing.opening);
  const sc=page.locator('#view'),before=await sc.evaluate(e=>e.scrollTop),cdp=await context.newCDPSession(page);
  mark('explore');await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:220,y:650}]});
  for(let i=1;i<=16;i++){let t=i/16,e=t*t*(3-2*t);await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:220,y:650-310*e}]});await pause(timing.gesture/16);}
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await cdp.detach();await pause(timing.afterScroll);
  const after=await sc.evaluate(e=>e.scrollTop);if(after<=before+40)throw Error('OOTD grid did not scroll');
  const piece=page.locator('.core-page .pc2[data-id]').first();await swipe({x:220,y:665},{x:220,y:220});await pause(650);mark('long-press');
  const pieceId=await piece.getAttribute('data-id'),box=await piece.boundingBox();if(!box)throw Error('? ??? ??? ????');
  await page.mouse.move(box.x+box.width/2,box.y+box.height/2);await page.mouse.down();await pause(700);await page.locator('#emoji-tip').waitFor({state:'visible'});await page.mouse.up();await pause(1000);const reason=await page.locator('#emoji-tip button').nth(2).getAttribute('data-r');await page.locator('#emoji-tip button').nth(2).click();await pause(1800);
  if(!await page.evaluate(({id,reason})=>Object.values(localStorage).some(v=>v.includes(id)&&v.includes(reason)),{id:pieceId,reason}))throw Error('?? ?? ?? ??');
  const look=page.locator('.core-page [data-act="openLook"]').first();await swipe({x:220,y:220},{x:220,y:680});await pause(650);mark('open-look');await look.click();await page.locator('.lookp .lk-items').waitFor({state:'visible'});if(await page.locator('.lk-it').count()<1)throw Error('No outfit items');await pause(timing.afterLook);
  const dots=page.locator('.lookp .lk-dots button');if(await dots.count()>1){const beforeLook=await page.locator('.lookp .lk-cap').innerText();mark('next-look');const touch=await context.newCDPSession(page);await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:340,y:340}]});for(let i=1;i<=16;i++){const t=i/16,e=t*t*(3-2*t);await touch.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:340-250*e,y:340}]});await pause(20);}await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await touch.detach();await pause(timing.afterNextLook);if(await page.locator('.lookp .lk-cap').innerText()===beforeLook)throw Error('Look swipe did not change the outfit');}
  mark('open-product');await page.locator('.lookp .lk-it').nth(1).click();await page.locator('.receipt-dock').waitFor({state:'visible'});await pause(timing.productHold);
  const facts=await page.locator('.receipt-personal').innerText();if(!facts.includes('여름 쿨')||!facts.includes('균형형')||facts.includes('핏 정보가 부족'))throw Error('Personalized fit is missing: '+facts);
  mark('personal-details');const touch=await context.newCDPSession(page);await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:215,y:640}]});for(let i=1;i<=16;i++){const t=i/16,e=t*t*(3-2*t);await touch.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:215,y:640-350*e}]});await pause(20);}await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await touch.detach();await pause(timing.personalHold);
  mark('price');const price=page.locator('.receipt-price');if(await price.count()){await price.evaluate(e=>e.scrollIntoView({behavior:'smooth',block:'center'}));await pause(2200);}
  if(errors.length)throw Error(errors.join('; '));mark('end');await context.close();await browser.close();
  const raw=await video.path(),probe=spawnSync(ffmpeg,['-hide_banner','-i',raw],{encoding:'utf8'}).stderr,m=/Duration: (\d+):(\d+):(\d+(?:\.\d+)?)/.exec(probe);if(!m)throw Error('Cannot determine video duration');
  const rawDuration=+m[1]*3600+(+m[2])*60+(+m[3]),offset=Math.max(0,marks.at(-1).seconds-rawDuration),start=Math.max(0,marks[0].seconds-offset),end=Math.min(rawDuration,marks.at(-1).seconds-offset);
  const mp4=path.join(out,'mood-detail-with-long-press.mp4');ff(['-ss',String(start),'-t',String(end-start),'-i',raw,'-vf','scale=860:1588:flags=lanczos','-an','-c:v','libx264','-preset','slow','-crf','15','-pix_fmt','yuv420p','-movflags','+faststart',mp4]);
  for(const m of marks.slice(0,-1))ff(['-ss',String(Math.min(end-start-.2,Math.max(0,m.seconds-marks[0].seconds+.8))),'-i',mp4,'-frames:v','1',path.join(out,'mood-longpress-'+m.name+'.png')]);
  fs.writeFileSync(path.join(out,'mood-detail-with-long-press-timing.json'),JSON.stringify({scenario,timing,marks,capture:'430×794, 25fps; scaled to 860×1588'},null,2));console.log('SUCCESS',mp4);
 }catch(e){console.error('FAILED',e.stack);await page.screenshot({path:path.join(out,'mood-detail-failure.png')}).catch(()=>{});await context.close().catch(()=>{});await browser.close().catch(()=>{});process.exitCode=1;}
})();


