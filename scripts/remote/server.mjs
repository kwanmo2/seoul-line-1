import {chromium} from 'playwright-core';
import {WebSocketServer} from 'ws';
import {createServer} from 'node:http';
import {readFileSync} from 'node:fs';
import {randomBytes} from 'node:crypto';

const path=process.env.RAILPAD_PATH||'/'+randomBytes(16).toString('hex');
const html=readFileSync(new URL('pad.html',import.meta.url));
const server=createServer((req,res)=>{
 if(req.url!==path){res.writeHead(404);return res.end()}
 res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','Referrer-Policy':'no-referrer','X-Frame-Options':'DENY'});
 res.end(html)
});
const sockets=new WebSocketServer({server,path,maxPayload:256,perMessageDeflate:false});
let active;
sockets.on('connection',async (ws,req)=>{
 const trip=new URL(req.url,'http://localhost').searchParams.get('trip');
 const hash=['east/148','east/144','north/P144','south/135','bucheon/135'].includes(trip)?'#'+trip:'';
 if(active){ws.close(4001);return}
 active=ws;
 let browser,heartbeat,alive=true;
 ws.on('error',()=>ws.terminate());
 ws.on('close',()=>{
   clearInterval(heartbeat);
   active=null;
   browser?.close().catch(()=>{})
 });
 ws.on('pong',()=>alive=true);
 heartbeat=setInterval(()=>{
   if(!alive)return ws.terminate();
   alive=false;ws.ping()
 },15000);
 try{
   browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--autoplay-policy=no-user-gesture-required']});
   if(active!==ws)return await browser.close();
   const page=await browser.newPage({viewport:{width:1024,height:640}});
   page.on('crash',()=>ws.close(4010));
   await page.exposeFunction('sendSound',b=>{
     if(ws.readyState===1&&ws.bufferedAmount<160000)ws.send(Buffer.from(b,'base64'))
   });
   await page.addInitScript(()=>{
     // Mix only audio produced by the isolated game tab.
     const ctx=new AudioContext({sampleRate:24000});
     const tap=ctx.createScriptProcessor(2048,1,1);
     tap.connect(ctx.destination);
     tap.onaudioprocess=e=>{
       const audio=e.inputBuffer.getChannelData(0);
       const packet=new Uint8Array(audio.length+1);
       packet[0]=1;
       for(let i=0;i<audio.length;i++)packet[i+1]=Math.max(0,Math.min(255,128+audio[i]*127));
       window.sendSound(btoa(String.fromCharCode(...packet)))
     };
     const connect=AudioNode.prototype.connect;
     AudioNode.prototype.connect=function(dest,...args){
       if(dest===this.context.destination&&this.context!==ctx){
         const bridge=this.context.createMediaStreamDestination();
         connect.call(this,bridge);
         ctx.createMediaStreamSource(bridge.stream).connect(tap);
         return dest
       }
       return connect.call(this,dest,...args)
     };
     const play=HTMLMediaElement.prototype.play,seen=new WeakSet();
     HTMLMediaElement.prototype.play=function(){
       if(!seen.has(this)){ctx.createMediaElementSource(this).connect(tap);seen.add(this)}
       return play.call(this)
     };
   });
   await page.goto('http://127.0.0.1:4176/'+hash,{waitUntil:'domcontentloaded'});
   await page.waitForFunction(()=>document.body.dataset.ready||document.body.dataset.error,null,{timeout:90000});
   const error=await page.evaluate(()=>document.body.dataset.error);
   if(error)throw Error(error);
   const cdp=await page.context().newCDPSession(page);
   let last=0,pending=0;
   cdp.on('Page.screencastFrame',({data,sessionId})=>{
     cdp.send('Page.screencastFrameAck',{sessionId}).catch(()=>{});
     if(ws.readyState===1&&pending<3&&Date.now()-last>=45&&ws.bufferedAmount<140000){
       last=Date.now();pending++;ws.send(Buffer.from(data,'base64'))
     }
   });
   let queue=Promise.resolve(),count=0;
   ws.on('message',raw=>{
     const msg=raw.toString();
     if(msg==='ack'){pending=Math.max(0,pending-1);return}
     if(count>=30)return;
     count++;
     queue=queue.then(async()=>{
       if(/^(w|s|a|d|x|v|q|t|l|p|e|Space)$/.test(msg))return page.keyboard.press(msg);
       const match=/^(down|move|up) (\d{1,4}) (\d{1,3})$/.exec(msg);
       if(!match)return;
       const [,op,x,y]=match;
       await page.mouse.move(Math.min(1023,+x),Math.min(639,+y));
       if(op!=='move')await page.mouse[op]()
     }).catch(()=>{}).finally(()=>count--)
   });
   await cdp.send('Page.startScreencast',{format:'jpeg',quality:60,maxWidth:1024,maxHeight:640});
   console.log('ready',await page.locator('#service option:checked').textContent(),await page.locator('#loadFrom').textContent())
 }catch(e){console.error(e);ws.close(4010)}
});
server.listen(4186,'127.0.0.1',()=>console.log(path));
