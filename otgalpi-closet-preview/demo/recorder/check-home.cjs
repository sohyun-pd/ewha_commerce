const {chromium}=require('./deps.cjs')('playwright');
const profile=require('../fixtures/personal-profile.json');
(async()=>{
  const browser=await chromium.launch({headless:true});
  const page=await browser.newPage({viewport:{width:860,height:1588}});
  await page.addInitScript(profile=>{localStorage.setItem('otgalpi.v2.onboarded','done');localStorage.setItem('otgalpi.v2.profile',JSON.stringify(profile));localStorage.setItem('otgalpi.v3.follow',JSON.stringify(['clean']));const rect=Element.prototype.getBoundingClientRect;Element.prototype.getBoundingClientRect=function(){const r=rect.call(this);return this.id==='gl-stage'?new DOMRect(r.x,r.y,r.width/2,r.height/2):r;};},profile);
  await page.goto(process.env.OTGALPI_URL || 'http://127.0.0.1:4174/');
  await page.addStyleTag({content:'html{zoom:2}.app{height:50dvh}'});
  await page.locator('[data-act="globeOpen"]').click(); await page.waitForTimeout(1300);
  await page.screenshot({path:'demo/exports/globe-probe.png'});
  console.log(JSON.stringify(await page.locator('#gl-stage').evaluate(el=>({stage:el.getBoundingClientRect().toJSON(),ball:el.querySelector('#gl-ball').getBoundingClientRect().toJSON(),clean:el.querySelector('[data-id="c-clean"]').getBoundingClientRect().toJSON()}))));
  await browser.close();
})().catch(e=>{console.error(e);process.exitCode=1});
