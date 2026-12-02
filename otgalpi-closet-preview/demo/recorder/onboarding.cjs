const path = require('path');
const fs = require('fs');
const {spawnSync} = require('child_process');
const {chromium} = require('./deps.cjs')('playwright');
const ffmpeg = require('./deps.cjs')('ffmpeg-static');
const root = path.resolve(__dirname, '../..');
const out = path.join(root, 'demo/exports');
const timeline = require('../timelines/onboarding.json');
const scenario = require('../scenarios/onboarding.json');
fs.mkdirSync(out, {recursive: true});
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
function ff(args) {
  const p = spawnSync(ffmpeg, ['-hide_banner', '-loglevel', 'error', '-y', ...args], {encoding:'utf8'});
  if (p.status !== 0) throw new Error(p.stderr || 'ffmpeg failed');
}
(async () => {
  const browser = await chromium.launch({headless: true, args: ['--disable-background-timer-throttling', '--disable-renderer-backgrounding']});
  const captureViewport = {width:scenario.viewport.width*2, height:scenario.viewport.height*2};
  const context = await browser.newContext({viewport: captureViewport, deviceScaleFactor: 1, locale: scenario.locale, reducedMotion:'no-preference', recordVideo:{dir:out, size:captureViewport}});
  const page = await context.newPage();
  const video = page.video(), errors = [], marks = [];
  const began = Date.now();
  page.on('pageerror', e => errors.push(e.message));
  const mark = name => { const seconds = (Date.now() - began) / 1000; marks.push({name, seconds}); console.log(name, seconds.toFixed(2)); };
  const visible = async selector => { const loc = page.locator(selector).first(); await loc.waitFor({state:'visible', timeout:10000}); return loc; };
  const step = async (name, selector, hold = timeline.beforeAction) => {
    const loc = await visible(selector);
    await loc.evaluate(async el => {
      const active = el.getAnimations().filter(a => a.playState === 'running' && Number.isFinite(a.effect?.getComputedTiming().endTime));
      await Promise.race([Promise.all(active.map(a => a.finished.catch(() => {}))), new Promise(r => setTimeout(r, 1300))]);
    });
    mark(name); await pause(hold); await loc.click({timeout:5000});
  };
  const next = () => step('next', '[data-act="stepNext"]');
  const swipeLook = async () => {
    const grid = await visible('#bk-grid'), box = await grid.boundingBox();
    if (!box) throw new Error('Look swiper has no bounding box');
    const unit = await grid.evaluate(el => el.querySelector('.bx-photo').clientWidth);
    const x = box.x + box.width * .78, y = box.y + box.height * .32, dx = -unit * .72;
    await page.mouse.move(x,y); await page.mouse.down();
    for (let i=1; i<=24; i++) { const t=i/24, eased=t*t*(3-2*t); await page.mouse.move(x+dx*eased,y+3*Math.sin(Math.PI*t)); await pause(20); }
    await page.mouse.up();
  };
  try {
    await page.goto(process.env.OTGALPI_URL || 'http://127.0.0.1:4174/', {waitUntil:'domcontentloaded'});
    await page.addStyleTag({content:'html{zoom:2}.app{height:50dvh}.bk-step{min-height:calc(50dvh - 215px)}*,*::before,*::after{cursor:none!important}'});
    await page.evaluate(() => {
      const style = document.createElement('style');
      style.textContent = '.demo-touch{position:fixed;z-index:99999;width:22px;height:22px;border:1px solid rgba(0,0,0,.22);border-radius:50%;background:rgba(255,255,255,.55);box-shadow:0 1px 5px rgba(0,0,0,.12);pointer-events:none;transform:translate(-50%,-50%);animation:demoTouch .48s ease-out forwards}@keyframes demoTouch{0%{opacity:0;scale:.6}20%{opacity:.8}100%{opacity:0;scale:1.25}}';
      document.head.appendChild(style);
      document.addEventListener('pointerdown', e => { const dot=document.createElement('i'); dot.className='demo-touch'; dot.style.left=e.clientX+'px'; dot.style.top=e.clientY+'px'; document.body.appendChild(dot); dot.addEventListener('animationend',()=>dot.remove()); }, true);
    });
    await visible('[data-act="obPick"][data-name="gender"][data-v="f"]');
    await page.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].filter(i => !i.complete).map(i => Promise.race([i.decode().catch(()=>{}), new Promise(r => setTimeout(r,1500))]))); });
    await pause(500);
    mark('record-start');
    await pause(timeline.initialHold);
    await step('gender', '[data-act="obPick"][data-name="gender"][data-v="f"]', 300);
    await step('age', '[data-act="obPick"][data-name="age"][data-v="20대 초반"]', timeline.afterChoice);
    await step('body', '[data-act="obPick"][data-name="bodyShape"][data-v="균형형"]', timeline.afterChoice);
    const height = await visible('#ob-height'); await pause(timeline.betweenFields); await height.fill('165');
    const weight = await visible('#ob-weight'); await pause(timeline.betweenFields); await weight.fill('55');
    await next();
    await step('personal-color', '[data-act="obPick"][data-name="personalColor"][data-v="여름 쿨"]', timeline.afterChoice);
    await next();
    await step('budget', '[data-act="obPick"][data-name="budgetMan"][data-v="10"]', timeline.afterChoice);
    await next();
    await step('shops', '[data-act="obShop"][data-v="무신사"]', timeline.afterChoice);
    await step('import', '[data-act="obImportHistory"]', 700);
    await pause(timeline.resultHold);
    await next();
    const lookGrid = await visible('#bk-grid');
    const lookBox = await lookGrid.boundingBox(), barBox = await page.locator('#bar').boundingBox();
    if (!lookBox || !barBox || lookBox.y < 0 || lookBox.y + lookBox.height > barBox.y + 2) throw new Error('추구미 화면이 하단 버튼에 가려졌습니다');
    mark('style'); await pause(timeline.resultHold);
    await swipeLook(); await page.waitForFunction(() => document.querySelector('#bk-n')?.textContent === '02', null, {timeout:5000});
    await pause(timeline.resultHold); await swipeLook();
    await page.waitForFunction(() => document.querySelector('#bk-n')?.textContent === '03', null, {timeout:5000});
    await pause(timeline.resultHold); await swipeLook();
    await page.waitForFunction(() => document.querySelector('#bk-n')?.textContent === '04', null, {timeout:5000});
    await pause(timeline.resultHold);
    await step('style-follow', '[data-act="bookToggle"]', 300);
    if (await page.locator('#bk-n').innerText() !== '04') throw new Error('추구미 선택 전후 페이지가 바뀌었습니다');
    await pause(timeline.afterChoice);
    await next();
    await step('ootd-intro', '[data-act="obCameraOpen"]', timeline.resultHold);
    await step('ootd-camera', '[data-act="demoGalleryOpen"]', timeline.cameraHold);
    await step('gallery', '[data-act="demoGalleryPick"][data-i="0"]', 1100);
    await step('gallery-second', '[data-act="demoGalleryPick"][data-i="1"]', 550);
    await step('gallery-third', '[data-act="demoGalleryPick"][data-i="2"]', 550);
    await step('gallery-done', '[data-act="demoGalleryDone"]', 1000);
    await visible('.ootd-complete'); mark('diary-complete');
    await pause(timeline.finalHold);
    if (errors.length) throw new Error('Page errors: ' + errors.join('; '));
    mark('record-end');
    await context.close(); await browser.close();
    const raw = await video.path();
    const probe = spawnSync(ffmpeg, ['-hide_banner', '-i', raw], {encoding:'utf8'}).stderr;
    const durationMatch = /Duration: (\d+):(\d+):(\d+(?:\.\d+)?)/.exec(probe);
    if (!durationMatch) throw new Error('Could not determine recording duration');
    const rawDuration = Number(durationMatch[1]) * 3600 + Number(durationMatch[2]) * 60 + Number(durationMatch[3]);
    const offset = Math.max(0, marks.find(x=>x.name==='record-end').seconds - rawDuration);
    const start = Math.max(0, marks.find(x=>x.name==='record-start').seconds - offset);
    const end = Math.min(rawDuration, marks.find(x=>x.name==='record-end').seconds - offset);
    const mp4 = path.join(out, 'onboarding-showcase.mp4');
    ff(['-ss', String(start), '-t', String(end-start), '-i', raw, '-an', '-c:v', 'libx264', '-preset', 'slow', '-crf', '15', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', mp4]);
    for (const name of ['record-start', 'body', 'ootd-intro', 'ootd-camera', 'style', 'diary-complete']) {
      const t = Math.max(0, Math.min(end-start-.2, marks.find(x=>x.name===name).seconds - offset - start + .5));
      ff(['-ss', String(t), '-i', mp4, '-frames:v', '1', path.join(out, `frame-${name}.png`)]);
    }
    fs.writeFileSync(path.join(out,'onboarding-timing.json'), JSON.stringify({scenario, timeline, marks, start, end, rawDuration, offset, source: 'Playwright video captured at 2x dimensions with mobile layout zoom; original capture frame rate preserved'}, null, 2));
    console.log('SUCCESS', mp4, 'raw:', raw);
  } catch (e) {
    console.error('FAILED:', e.stack);
    await page.screenshot({path:path.join(out,'onboarding-failure.png')}).catch(()=>{});
    await context.close().catch(()=>{}); await browser.close().catch(()=>{});
    process.exitCode = 1;
  }
})();
