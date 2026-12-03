const fs=require('fs');
const path=require('path');
const {spawnSync}=require('child_process');
const ffmpeg=require('./deps.cjs')('ffmpeg-static');
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function startCapture(page,out,prefix){
  const dir=path.join(out,`${prefix}-frames-${Date.now()}`);fs.mkdirSync(dir,{recursive:true});
  const cdp=await page.context().newCDPSession(page),frames=[];let running=true,error=null,paused=false,inFlight=null;
  const viewport=page.viewportSize();
  async function grab(){const frame=await cdp.send('Page.captureScreenshot',{format:'jpeg',quality:92,fromSurface:true,clip:{x:0,y:0,width:viewport.width,height:viewport.height,scale:2}});const time=Date.now();const file=path.resolve(dir,`${String(frames.length).padStart(5,'0')}.jpg`);fs.writeFileSync(file,Buffer.from(frame.data,'base64'));frames.push({file,time});}
  const loop=(async()=>{while(running){if(paused){await sleep(5);continue;}const start=Date.now();try{inFlight=grab();await inFlight;}catch(e){error=e;break;}finally{inFlight=null;}const remaining=40-(Date.now()-start);if(remaining>0)await sleep(remaining);}})();
  return {async exclusive(fn){paused=true;if(inFlight)await inFlight;try{return await fn(grab);}finally{paused=false;}},async stop(target){running=false;await loop;await cdp.detach();if(error)throw error;if(frames.length<10)throw Error('캡처 프레임이 부족합니다');const list=path.join(dir,'frames.ffconcat');let text='ffconcat version 1.0\n';for(let i=0;i<frames.length;i++){const f=frames[i],next=frames[i+1],duration=next?Math.max(.001,(next.time-f.time)/1000):.04;text+=`file '${f.file.replace(/\\/g,'/').replace(/'/g,"'\\''")}'\noption framerate 1000\nduration ${duration.toFixed(3)}\n`;}text+=`file '${frames.at(-1).file.replace(/\\/g,'/').replace(/'/g,"'\\''")}'\noption framerate 1000\n`;fs.writeFileSync(list,text);const result=spawnSync(ffmpeg,['-hide_banner','-loglevel','error','-y','-f','concat','-safe','0','-i',list,'-an','-fps_mode','vfr','-c:v','libx264','-preset','slow','-crf','15','-pix_fmt','yuv420p','-video_track_timescale','1000','-movflags','+faststart',target],{encoding:'utf8'});if(result.status)throw Error(result.stderr);return {frames:frames.length,duration:(frames.at(-1).time-frames[0].time)/1000,firstFrameTime:frames[0].time,capture:'native viewport, 2x screenshot scale, variable actual capture timing'};}};
}
module.exports={startCapture};
