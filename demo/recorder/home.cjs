const path = require('path');
const fs = require('fs');
const {spawnSync} = require('child_process');
const {chromium} = require('./deps.cjs')('playwright');
const ffmpeg = require('./deps.cjs')('ffmpeg-static');
const profile = require('../fixtures/personal-profile.json');
const timeline = require('../timelines/home.json');
const scenario = require('../scenarios/home.json');
const {startCapture}=require('./native-capture.cjs');
const out = path.resolve(__dirname,'../exports'); fs.mkdirSync(out,{recursive:true});
const pause = ms => new Promise(r => setTimeout(r,ms));
const ff = args => { const r=spawnSync(ffmpeg,['-hide_banner','-loglevel','error','-y',...args],{encoding:'utf8'}); if(r.status) throw Error(r.stderr); };
(async()=>{
  const smooth = process.argv.includes('--smooth');
  const browser=await chromium.launch({headless:true,args:['--disable-background-timer-throttling','--disable-renderer-backgrounding']});
  const viewport=scenario.viewport;
  const context=await browser.newContext({viewport,deviceScaleFactor:smooth?1:2,hasTouch:true,locale:'ko-KR',reducedMotion:'no-preference',...(smooth?{recordVideo:{dir:out,size:viewport}}:{})});
  await context.addInitScript(profile=>{
    localStorage.setItem('otgalpi.v2.onboarded','done'); localStorage.setItem('otgalpi.v2.profile',JSON.stringify(profile)); localStorage.setItem('otgalpi.v3.follow',JSON.stringify(['clean']));
  },profile);
  const page=await context.newPage(), video=page.video(), errors=[], marks=[], began=Date.now();
  let capture=null;
  page.on('pageerror',e=>errors.push(e.message));
  const mark=name=>{const seconds=(Date.now()-began)/1000;marks.push({name,seconds});console.log(name,seconds.toFixed(2));};
  const visible=async selector=>{const el=page.locator(selector).first();await el.waitFor({state:'visible',timeout:10000});return el;};
  const click=async(name,selector,hold=timeline.action)=>{const el=await visible(selector);mark(name);await pause(hold);await el.click({timeout:5000});};
  async function drag(selector,from,to,duration=timeline.dragDuration){
    const el=await visible(selector), b=await el.boundingBox();if(!b)throw Error('드래그 대상 없음: '+selector);
    const x=b.x+b.width*from[0],y=b.y+b.height*from[1],dx=b.width*(to[0]-from[0]),dy=b.height*(to[1]-from[1]);
    await capture.exclusive(async grab=>{await page.mouse.move(x,y);await page.mouse.down();const n=16;
      for(let i=1;i<=n;i++){const start=Date.now(),t=i/n,e=t*t*(3-2*t);await page.mouse.move(x+dx*e,y+dy*e);await grab();await pause(Math.max(0,duration/n-(Date.now()-start)));}await page.mouse.up();});
  }
  async function swipeMoodRail(distance){
    const rail=await visible('#gcards'),box=await rail.boundingBox();if(!box)throw Error('무드 시트가 없습니다');
    await capture.exclusive(async grab=>{const cdp=await context.newCDPSession(page),x=box.x+box.width*(distance>0?.70:.30),y=box.y+box.height*.5;
      await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
      for(let i=1;i<=16;i++){const t=i/16,e=t*t*(3-2*t);await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x-distance*e,y}]});await grab();if(smooth)await pause(16);}
      await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await cdp.detach();});
  }
  try{
    await page.goto(process.env.OTGALPI_URL || 'http://127.0.0.1:4174/',{waitUntil:'domcontentloaded'});
    await page.addStyleTag({content:'*,*::before,*::after{cursor:none!important}'});
    await page.evaluate(()=>{const style=document.createElement('style');style.textContent='.demo-touch{position:fixed;z-index:99999;width:22px;height:22px;border:1px solid rgba(0,0,0,.22);border-radius:50%;background:rgba(255,255,255,.55);box-shadow:0 1px 5px rgba(0,0,0,.12);pointer-events:none;transform:translate(-50%,-50%);animation:demoTouch .48s ease-out forwards}@keyframes demoTouch{0%{opacity:0;scale:.6}20%{opacity:.8}100%{opacity:0;scale:1.25}}';document.head.appendChild(style);document.addEventListener('pointerdown',e=>{const dot=document.createElement('i');dot.className='demo-touch';dot.style.left=e.clientX+'px';dot.style.top=e.clientY+'px';document.body.appendChild(dot);dot.addEventListener('animationend',()=>dot.remove());},true);});
    await visible('[data-act="globeOpen"]');
    await page.evaluate(async()=>{await document.fonts.ready;const urls=(window.OTG_LOOKS||[]).flatMap(l=>[l.photo?.src,l.fav?.src]).filter(Boolean);await Promise.all(urls.map(src=>new Promise(resolve=>{const i=new Image();i.onload=i.onerror=resolve;i.src=src;setTimeout(resolve,1500);})));});
    await pause(2000);mark('record-start');capture=smooth?{exclusive:async fn=>fn(async()=>{})}:await startCapture(page,out,'home-native');await pause(timeline.opening);
    await click('open-globe','[data-act="globeOpen"]',300);await visible('#gl-stage');await pause(timeline.globeSettle);
    mark('rotate-globe');await drag('#gl-stage',[.66,.38],[.43,.40],timeline.globeDrag);await pause(timeline.globeSettle);
    await drag('#gl-stage',[.40,.38],[.61,.35],timeline.globeDrag);await pause(timeline.globeSettle);
    mark('select-clean');const clean=await visible('#gl-stage [data-id="c-clean"]');await clean.click({force:true,timeout:5000});
    await page.locator('#gl-card[data-id="c-clean"]').waitFor({state:'visible',timeout:5000});await pause(1800);
    await click('return-home','[data-act="globeClose"]',300);await page.locator('#globe').waitFor({state:'detached'});
    await visible('#field');if(!(await page.locator('#desk-title').innerText()).includes('Clean Girl'))throw Error('홈에 클린걸 제목이 없습니다');await pause(1000);
    async function panWorld(from,to){
      const selected=page.locator('#field .pl.on');
      const before=await selected.getAttribute('data-i');
      await drag('#field',from,to,timeline.mapDrag);
      await pause(timeline.mapSettle);
      const after=await selected.getAttribute('data-i');
      if(before===after)throw new Error(`World swipe did not change focus: ${before}`);
    }
    mark('pan-map');await panWorld([.78,.68],[.22,.45]);
    await panWorld([.63,.32],[.63,.74]);
    await panWorld([.24,.68],[.76,.43]);
    await click('open-moods','[data-act="moodOpen"]',500);await page.locator('.stage.sheet-open').waitFor({state:'visible'});await pause(timeline.sheetHold);
    const beforeScroll=await page.locator('#gcards').evaluate(e=>e.scrollLeft),beforeMap=await page.locator('#field .pl').first().getAttribute('style');
    mark('swipe-moods');await swipeMoodRail(260);await pause(1200);
    const afterScroll=await page.locator('#gcards').evaluate(e=>e.scrollLeft),afterMap=await page.locator('#field .pl').first().getAttribute('style');
    if(Math.abs(afterScroll-beforeScroll)<10 || beforeMap===afterMap)throw Error(`무드 시트와 대지가 함께 움직이지 않았습니다 (scroll ${beforeScroll} → ${afterScroll}, map ${beforeMap!==afterMap})`);
    await swipeMoodRail(-260);await pause(1200);
    await click('enter-clean','#gc-clean',300);await visible('.core-page');await pause(timeline.detailHold);
    await click('back-home','[data-act="back"]',300);await visible('#field');await pause(800);
    await click('open-search','[data-act="searchOpen"]',300);await visible('#q');await pause(500);
    mark('search');await page.locator('#q').pressSequentially('데님',{delay:180});
    await page.locator('#results [data-act="goResult"]').first().waitFor({state:'visible',timeout:5000});await pause(timeline.searchHold);
    if(errors.length)throw Error('브라우저 오류: '+errors.join('; '));mark('record-end');
    const mp4=path.join(out,smooth?'home-exploration-smooth.mp4':'home-exploration.mp4');let captureInfo;
    if(smooth){await context.close();await browser.close();const raw=await video.path(),probe=spawnSync(ffmpeg,['-hide_banner','-i',raw],{encoding:'utf8'}).stderr,m=/Duration: (\d+):(\d+):(\d+(?:\.\d+)?)/.exec(probe);if(!m)throw Error('영상 길이를 읽을 수 없습니다');const rawDuration=Number(m[1])*3600+Number(m[2])*60+Number(m[3]),offset=Math.max(0,marks.at(-1).seconds-rawDuration),start=Math.max(0,marks[0].seconds-offset),end=Math.min(rawDuration,marks.at(-1).seconds-offset);ff(['-ss',String(start),'-t',String(end-start),'-i',raw,'-vf','scale=860:1588:flags=lanczos','-an','-c:v','libx264','-preset','slow','-crf','15','-pix_fmt','yuv420p','-movflags','+faststart',mp4]);captureInfo={duration:end-start,capture:'430x794 Playwright video, scaled 2x for output; original frame rate preserved'};}else{captureInfo=await capture.stop(mp4);await context.close();await browser.close();}capture=null;
    const start=marks[0].seconds, duration=captureInfo.duration;
    for(const name of ['record-start','rotate-globe','select-clean','pan-map','open-moods','enter-clean','search']){const m=marks.find(x=>x.name===name);const t=Math.max(0,Math.min(duration-.2,m.seconds-start+1));ff(['-ss',String(t),'-i',mp4,'-frames:v','1',path.join(out,'home-'+name+'.png')]);}
    fs.writeFileSync(path.join(out,'home-timing.json'),JSON.stringify({scenario,timeline,marks,captureInfo},null,2));console.log('SUCCESS',mp4,JSON.stringify(captureInfo));
  }catch(e){console.error('FAILED:',e.stack);await page.screenshot({path:path.join(out,'home-failure.png')}).catch(()=>{});await context.close().catch(()=>{});await browser.close().catch(()=>{});process.exitCode=1;}
})();
