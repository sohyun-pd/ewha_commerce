const {chromium} = require('./deps.cjs')('playwright');
const fs = require('fs');
(async () => {
  const browser = await chromium.launch({headless:true});
  const page = await browser.newPage({viewport:{width:430,height:794},deviceScaleFactor:2});
  await page.goto(process.env.OTGALPI_URL || 'http://127.0.0.1:4174/');
  const cdp = await page.context().newCDPSession(page);
  const shot=await cdp.send('Page.captureScreenshot',{format:'jpeg',quality:92,fromSurface:true,clip:{x:0,y:0,width:430,height:794,scale:2}});fs.writeFileSync('demo/exports/capture-hidpi.jpg',Buffer.from(shot.data,'base64'));
  await cdp.send('Page.enable');
  await cdp.send('Page.startScreencast', {format:'png',everyNthFrame:1});
  await new Promise((resolve,reject) => { const timeout=setTimeout(()=>reject(Error('no frame')),5000); cdp.once('Page.screencastFrame', async frame => {clearTimeout(timeout); fs.writeFileSync('demo/exports/capture-probe.png',Buffer.from(frame.data,'base64')); await cdp.send('Page.screencastFrameAck',{sessionId:frame.sessionId}); resolve(); }); });
  await cdp.send('Page.stopScreencast'); await browser.close();
})().catch(e=>{console.error(e);process.exitCode=1});
