const {chromium} = require('./deps.cjs')('playwright');
(async () => {
  const browser = await chromium.launch({headless:true});
  const page = await browser.newPage({viewport:{width:860,height:1588}});
  await page.goto('http://127.0.0.1:4174/?preview=onboarding-photos');
  await page.addStyleTag({content:'html{zoom:2}.app{height:50dvh}.bk-step{min-height:calc(50dvh - 215px)}'});
  await page.locator('[data-act="stepBack"]').click();
  await page.locator('#bk-grid').waitFor();
  const data = await page.locator('#bk-grid').evaluate(g => { window.swipeTrace=[]; for(const type of ['pointerdown','pointermove','pointerup']) g.addEventListener(type,e=>window.swipeTrace.push({type,x:e.clientX,n:document.querySelector('#bk-n').textContent}),true); return {box:g.getBoundingClientRect().toJSON(),photoWidth:g.querySelector('.bx-photo').clientWidth}; });
  const box=data.box, x=box.x+box.width*.78, y=box.y+box.height*.32, dx=-data.photoWidth*.72;
  await page.mouse.move(x,y);await page.mouse.down();for(let i=1;i<=24;i++){let t=i/24,e=t*t*(3-2*t);await page.mouse.move(x+dx*e,y);await page.waitForTimeout(20);}await page.mouse.up();await page.waitForTimeout(800);
  const trace = await page.evaluate(()=>window.swipeTrace);
  const final = await page.locator('#bk-n').innerText();
  if (final !== '02' || trace.some(e => Number(e.n) > 2)) throw new Error('스와이프가 한 장을 지나치거나 되돌아갔습니다');
  console.log(JSON.stringify({final, photoWidth:data.photoWidth, trace}));
  await browser.close();
})().catch(e=>{console.error(e);process.exitCode=1});
