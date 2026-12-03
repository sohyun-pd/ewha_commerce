const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {chromium} = require('./deps.cjs')('playwright');
const out = path.resolve(__dirname, '../exports');
fs.mkdirSync(out, {recursive:true});
const baseline = process.argv.includes('--baseline');
const zoom = process.argv.includes('--zoom');
const reduced = process.argv.includes('--reduced-motion');
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));

(async () => {
  const browser = await chromium.launch({headless:true});
  try {
    const context = await browser.newContext({viewport:{width:zoom ? 860 : 430, height:zoom ? 1588 : 794}, hasTouch:true, reducedMotion:reduced ? 'reduce' : 'no-preference'});
    const page = await context.newPage(), errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(process.env.OTGALPI_URL || 'http://127.0.0.1:4174/', {waitUntil:'domcontentloaded'});
    if (zoom) await page.addStyleTag({content:'html{zoom:2}.app{height:50dvh}.bk-step{min-height:calc(50dvh - 215px)}'});
    const pick = async (name, value) => page.locator(`[data-act="obPick"][data-name="${name}"][data-v="${value}"]`).click();
    const next = async () => { await pause(900); await page.locator('[data-act="stepNext"]').click(); };
    await pick('gender','f'); await pick('age','20대 초반'); await pick('bodyShape','균형형');
    await page.locator('#ob-height').fill('165'); await next();
    await pick('personalColor','여름 쿨'); await next();
    await pick('budgetMan','10'); await next(); await next();
    const grid = page.locator('#bk-grid'); await grid.waitFor({state:'visible'});
    await grid.evaluate(async el => { await document.fonts.ready; await Promise.all([...el.querySelectorAll('img')].map(img => img.decode().catch(()=>{}))); });
    await pause(500);
    const box = await grid.boundingBox(), bar = await page.locator('#bar').boundingBox();
    assert(box.y + box.height <= bar.y + 2, 'Preview must fit above the bottom bar');
    async function swipe(direction, target) {
      const b = await grid.boundingBox(), photo = await grid.locator('.bx-photo').boundingBox();
      const x = b.x + b.width * (direction < 0 ? .78 : .22), y = b.y + b.height * .32;
      const dx = photo.width * .72 * direction;
      await page.evaluate(() => {
        window.swipeFrames = []; const tracks = [...document.querySelectorAll('#bk-grid .trk')];
        let last = performance.now();
        const sampling = {}; window.swipeSampling = sampling;
        const widths = tracks.map(t => parseFloat(getComputedStyle(t.children[0]).width));
        const tick = now => { if (window.swipeSampling !== sampling) return; window.swipeFrames.push({time:now, dt:now-last, x:tracks.map((t,k) => new DOMMatrixReadOnly(getComputedStyle(t).transform).m41 / widths[k])}); last=now; requestAnimationFrame(tick); };
        requestAnimationFrame(tick);
      });
      await page.mouse.move(x,y); await page.mouse.down();
      const began = Date.now();
      for (let i=1; i<=24; i++) {
        const t=i/24, eased=t*t*(3-2*t);
        await page.mouse.move(x+dx*eased,y);
        await pause(Math.max(0, began+i*20-Date.now()));
      }
      await page.mouse.up();
      const released = await page.evaluate(() => performance.now());
      await pause(1200);
      const samples = await page.evaluate(() => { window.swipeSampling=false; return window.swipeFrames; });
      assert.equal(await page.locator('#bk-n').innerText(), String(target+1).padStart(2,'0'));
      const tail = samples.filter(f => f.time >= released);
      const unsettled = tail.filter(f => f.x.some(x => Math.abs(x + target) > .002));
      const settledMs = unsettled.length ? Math.round(unsettled.at(-1).time-released) : 0;
      const active = samples.filter(f => f.time <= released+settledMs);
      const report = {target:target+1, settledMs, frames:active.length, over50ms:active.filter(f=>f.dt>50).length, maxFrameMs:Math.round(Math.max(...active.map(f=>f.dt)))};
      assert(tail.at(-1).x.every(x => Math.abs(x + target) < .002), 'Every tile must settle on the same look');
      if (!baseline) assert(settledMs <= 500, `Swipe took ${settledMs}ms to settle`);
      return report;
    }
    const reports = [await swipe(-1,1), await swipe(-1,2), await swipe(1,1)];
    await grid.press('ArrowLeft'); await pause(550);
    assert.equal(await page.locator('#bk-n').innerText(),'01');
    assert(await page.locator('[data-act="bookPrev"]').isDisabled());
    await page.locator('[data-act="bookNext"]').click(); await pause(550);
    assert.equal(await page.locator('#bk-n').innerText(),'02');
    await page.locator('[data-act="bookToggle"]').click();
    assert.equal(await page.locator('#bk-n').innerText(),'02');
    assert.equal(await page.locator('[data-act="bookToggle"]').getAttribute('aria-pressed'),'true');
    if (!baseline) {
      const cdp = await context.newCDPSession(page);
      await grid.evaluate(el => {
        window.touchEvents = [];
        for (const type of ['pointerdown','pointermove','pointerup','pointercancel','lostpointercapture']) el.addEventListener(type, e => window.touchEvents.push({type,primary:e.isPrimary,button:e.button,id:e.pointerId,x:e.clientX,y:e.clientY,target:e.target.className}));
      });
      async function touchSwipe(cancel = false) {
        const b = await grid.boundingBox(), photo = await grid.locator('.bx-photo').boundingBox();
        const x=b.x+b.width*.78, y=b.y+b.height*.32;
        await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
        for (let i=1; i<=24; i++) { await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x-photo.width*.72*i/24,y}]}); await pause(16); }
        await cdp.send('Input.dispatchTouchEvent',{type:cancel ? 'touchCancel' : 'touchEnd',touchPoints:[]});
        await pause(500);
      }
      await touchSwipe(); assert.equal(await page.locator('#bk-n').innerText(),'03',JSON.stringify(await page.evaluate(()=>window.touchEvents)));
      await touchSwipe(true); assert.equal(await page.locator('#bk-n').innerText(),'03','Cancelled touch must return to the starting look');
      await cdp.detach();
      // Interrupt the previous snap several times; every tile must finish at the latest target.
      for (const key of ['ArrowRight','ArrowRight','ArrowLeft','ArrowLeft','ArrowLeft']) { await grid.press(key); await pause(60); }
      await pause(500); assert.equal(await page.locator('#bk-n').innerText(),'02');
      assert(await grid.evaluate(el => [...el.querySelectorAll('.trk')].every(t => Math.abs(new DOMMatrixReadOnly(getComputedStyle(t).transform).m41 / parseFloat(getComputedStyle(t.children[0]).width) + 1) < .002)));
      await grid.press('ArrowLeft'); await pause(450);
      // A small edge drag snaps back rather than leaving a partially exposed card.
      const b = await grid.boundingBox(), x=b.x+b.width*.22, y=b.y+b.height*.32;
      await page.mouse.move(x,y); await page.mouse.down(); await page.mouse.move(x+45,y,{steps:5}); await page.mouse.up(); await pause(500);
      assert.equal(await page.locator('#bk-n').innerText(),'01');
      assert(await page.locator('[data-act="bookPrev"]').isDisabled());
    }
    assert.deepEqual(errors,[]);
    const label = `${baseline ? 'before' : 'after'}${zoom ? '-zoom' : ''}${reduced ? '-reduced' : ''}`;
    await page.screenshot({path:path.join(out,`swipe-${label}.png`)});
    fs.writeFileSync(path.join(out,`swipe-${label}.json`),JSON.stringify(reports,null,2));
    console.log(label,JSON.stringify(reports));
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
