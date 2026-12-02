const {chromium} = require('./deps.cjs')('playwright');
const profile = require('../fixtures/personal-profile.json');
(async () => {
  const browser = await chromium.launch({headless:true});
  const page = await browser.newPage({viewport:{width:430,height:794}});
  await page.addInitScript(profile => {
    localStorage.setItem('otgalpi.v2.onboarded','done');
    localStorage.setItem('otgalpi.v2.profile', JSON.stringify(profile));
  }, profile);
  await page.goto('http://127.0.0.1:4174/?demo=1', {waitUntil:'domcontentloaded'});
  await page.locator('[data-act="tab"][data-view="my"]').click();
  await page.locator('[data-act="wView"][data-v="wish"]').click();
  await page.locator('[data-act="product"]').first().click();
  await page.locator('.receipt-dock').waitFor({state:'visible'});
  await page.waitForTimeout(1000);
  const facts = await page.locator('.receipt-personal').innerText();
  if (!facts.includes('여름 쿨') || !facts.includes('균형형') || facts.includes('알려주면')) throw new Error('개인화 프로필이 적용되지 않았습니다: ' + facts);
  const box = await page.locator('.receipt-dock').boundingBox();
  const action = await page.locator('.receipt-dock .receipt-action').boundingBox();
  if (!box || !action || box.width < 300 || action.width < 180 || box.y + box.height > 796) throw new Error('하단 버튼의 크기 또는 위치가 잘못되었습니다');
  await page.screenshot({path:'demo/exports/product-verified.png'});
  console.log('상품 상세 버튼과 프로필 확인 완료', JSON.stringify({box, action}));
  await browser.close();
})().catch(e => { console.error(e); process.exitCode = 1; });
