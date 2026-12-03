const assert = require('node:assert/strict');
const {chromium} = require('./deps.cjs')('playwright');
const profile = require('../fixtures/personal-profile.json');
const baseUrl = process.env.OTGALPI_URL || 'http://127.0.0.1:4174/';

(async () => {
  const browser = await chromium.launch({headless:true});
  const errors = [], missing = [];
  const context = await browser.newContext({viewport:{width:430,height:794},hasTouch:true});
  const page = await context.newPage();
  page.on('pageerror', e => errors.push(e.message));
  page.on('response', r => { if (r.url().startsWith(baseUrl) && r.status() >= 400) missing.push(`${r.status()} ${r.url()}`); });
  try {
    // Isolate the photo-registration entry point without changing an existing user's data.
    await page.goto(new URL('?preview=onboarding-photos',baseUrl).href,{waitUntil:'domcontentloaded'});
    await page.locator('[data-act="obCameraOpen"]').click();
    await page.locator('[data-act="demoGalleryOpen"]').click();
    for (const i of [0,1,2]) await page.locator(`[data-act="demoGalleryPick"][data-i="${i}"]`).click();
    await page.locator('[data-act="demoGalleryDone"]').click();
    await page.locator('.ootd-complete').waitFor({state:'visible'});
    assert.equal(await page.locator('#ootd-complete-title').innerText(),'OOTD Saved');
    assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('otgalpi.v3.ootds')).length),3);
    assert.notEqual(await page.locator('#sheets').evaluate(el=>getComputedStyle(el).animationName),'none');
    await page.locator('.oc-diary-button').click();
    await page.locator('.wk-ev-mine').waitFor({state:'visible'});
    assert.match(await page.locator('.wk-advice').innerText(),/먼털이의 코디 조언/);
    await page.reload({waitUntil:'domcontentloaded'});
    assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('otgalpi.v3.ootds')).length),3);
    console.log('PASS photo registration, completion modal, diary and persisted records');

    // A separate context supplies a reproducible wishlist for the mascot and cleanup flow.
    const closet = await browser.newContext({viewport:{width:430,height:794},hasTouch:true});
    await closet.addInitScript(profile=>{
      localStorage.setItem('otgalpi.v2.onboarded','done');
      localStorage.setItem('otgalpi.v2.profile',JSON.stringify(profile));
      localStorage.setItem('otgalpi.v3.follow',JSON.stringify(['clean']));
      localStorage.setItem('otgalpi.v3.askSnooze',new Date().toISOString().slice(0,10));
      const now=Date.now();
      localStorage.setItem('otgalpi.v2.look',JSON.stringify(['knit','denim','bag','midi-skirt','blazer','loafers','tote','sneakers','pouch','slacks','hood','tee-2','mary-janes'].map((id,i)=>({id,folder:null,savedAt:now-i*60000,reason:'지켜보는 중이에요'}))));
    },profile);
    const p = await closet.newPage();
    p.on('pageerror',e=>errors.push(e.message));
    p.on('response',r=>{if(r.url().startsWith(baseUrl)&&r.status()>=400)missing.push(`${r.status()} ${r.url()}`);});
    await p.goto(baseUrl,{waitUntil:'domcontentloaded'});
    await p.locator('[data-act="tab"][data-view="my"]').click();
    await p.locator('[data-act="tidyOpen"]').waitFor({state:'visible'});
    assert.match(await p.locator('.fx-tidy .dot-ic').evaluate(el=>getComputedStyle(el).animationName),/dotWalk/);
    await p.locator('[data-act="tidyOpen"]').click();
    await p.locator('.sheet [data-act="tidyAuto"]').waitFor({state:'visible'});
    assert.notEqual(await p.locator('.sheet').evaluate(el=>getComputedStyle(el).animationName),'none');
    const before=await p.evaluate(()=>JSON.parse(localStorage.getItem('otgalpi.v2.look')).length);
    await p.locator('.sheet [data-act="tidyAuto"]').click();
    await p.waitForFunction(before=>JSON.parse(localStorage.getItem('otgalpi.v2.look')).length < before,before);
    console.log('PASS mascot entrance, suggestion modal and wishlist cleanup');
    assert.deepEqual(errors,[]);
    assert.deepEqual([...new Set(missing)],[]);
    console.log('PASS no page errors or missing local resources');
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
