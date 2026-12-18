/* Load after a single [data-screen] container. One page per review session. */
(()=>{
const host=document.createElement('div');
document.body.append(host);
const ui=host.attachShadow({mode:'open'});
ui.innerHTML=`<style>
:host{all:initial}canvas{position:fixed;inset:0;pointer-events:none;touch-action:none;z-index:2147483645}
nav,output{position:fixed;left:50%;transform:translateX(-50%);z-index:2147483646;display:flex;border-radius:18px;font:600 14px system-ui;white-space:nowrap}
nav{bottom:calc(10px + env(safe-area-inset-bottom));padding:5px;max-width:96vw;overflow:auto}
button{font:inherit;color:inherit;border:0;background:transparent;min-height:44px;min-width:44px;padding:0 clamp(7px,2vw,18px);border-radius:13px;cursor:pointer}

button:disabled{opacity:.6}
audio{position:fixed;bottom:calc(74px + env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);z-index:2147483646;max-width:90vw;height:44px}
output{max-width:85vw;white-space:normal;text-align:center}
@media(max-width:680px){nav{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));width:92vw}nav button{font-size:12px;padding:0 2px;white-space:normal}audio{bottom:calc(120px + env(safe-area-inset-bottom))}}output{top:14px;padding:14px 24px;pointer-events:none}
output:empty{display:none}output.sync{font-size:26px}
[hidden]{display:none!important}
nav,output,output.sync,#tools{color:#343331;background:#fffcf0;border:1px solid #dad8ce;box-shadow:0 3px 12px #100f0f0d}
nav{z-index:2147483647;border-radius:13px;padding:3px}
button:hover{background:#f2f0e5}
button:first-child{color:#100f0f}
button[aria-pressed=true]{background:#e6e4d9;color:#100f0f}
button:last-child{color:#575653;background:transparent;font-size:22px}
button:focus-visible{outline:2px solid #575653;outline-offset:-2px}
output.sync{background:#100f0f;color:#fffcf0}
#tools{position:fixed;right:14px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483646;border-radius:30px;font:600 13px system-ui;padding:0 16px}
#tools:hover{background:#f2f0e5}
@media(max-width:680px){nav{grid-template-columns:repeat(4,1fr)}nav button:first-child{grid-column:span 2}}
</style><canvas></canvas><audio controls hidden aria-label="Review narration"></audio><nav aria-label="Review" hidden><button>Record</button><button>Use</button><button>Draw</button><button>Undo</button><button title="Show a time marker for OBS">OBS sync</button><button>Export</button><button aria-label="Hide sketch controls">×</button></nav><button id="tools" aria-expanded="false">Sketch</button><output></output>`;
const [mic,use,draw,undo,sync,save,collapse]=ui.querySelectorAll('button'),canvas=ui.querySelector('canvas'),ctx=canvas.getContext('2d'),status=ui.querySelector('output');
const dock=ui.querySelector('nav'),tools=ui.querySelector('#tools');
tools.onclick=()=>{dock.hidden=false;tools.hidden=true;tools.setAttribute('aria-expanded','true');preview.hidden=!audioBytes;use.focus()};
collapse.onclick=()=>{
 if(['pending','live','closing'].includes(phase)){message('Stop recording before hiding sketch controls.');return}
 setMode(false);dock.hidden=true;preview.hidden=true;tools.hidden=false;tools.setAttribute('aria-expanded','false');tools.focus()
};
const space=()=>document.querySelector('[data-idea-space]');
const root=()=>document.querySelector('[data-screen]'), screen=()=>root()?.dataset.screen;
const device=()=>root()?.dataset.device||(innerWidth<720?'mobile':'desktop');
const log={format:'ink-1',geometryVersion:2,version:document.body.dataset.version||'unversioned',started:new Date().toISOString(),events:[]};
const zero=performance.now(),now=()=>Math.round(performance.now()-zero),round=n=>Math.round(n*10000)/10000;
let stroke,pointer,timer,seq=0,mode=false;
const removed=new Set();
function message(text,flash=false){clearTimeout(timer);status.className=flash?'sync':'';status.textContent=text;timer=setTimeout(()=>status.textContent='',3800)}
function rect(el){let {left,top,width,height}=el.getBoundingClientRect();return [left,top,width,height]}
function geometry(){
 const scope=root(),frame=rect(scope),[x,y,w,h]=frame,targets=[];

 const add=(id,kind,r,extra={})=>{
  const {left:l,top:t,width:a,height:b}=r;
  if(!w||!h||a<=0||b<=0||l+a<=0||t+b<=0||l>=innerWidth||t>=innerHeight)return;
  targets.push({id,kind,box:[(l-x)/w,(t-y)/h,a/w,b/h].map(round),...extra})
 };
 const walk=(el,id)=>{
  if(el.matches('script,style,template,noscript,[data-review-private],[contenteditable]:not([contenteditable="false"])'))return;
  const css=getComputedStyle(el);
  if(css.display==='none'||css.opacity==='0'||css.contentVisibility==='hidden')return;
  const shown=css.visibility==='visible',tag=el.localName;
  if(el!==scope&&shown){
   const kind=el.dataset.inkKind||(el.matches('img,video,svg,canvas,picture,[role=img]')?'visual':el.matches('button,input,select,textarea,a,[role=button]')?'control':tag);
   add(id,kind,el.getBoundingClientRect(),{pressed:el.getAttribute('aria-pressed')})
  }
  if(el.matches('input,textarea,select,canvas,video,img,svg'))return;
  let n=0;
  for(const child of el.childNodes){
   n++;
   if(child.nodeType===1){
    const key=child.dataset.ink||id+'/'+child.localName+n;
    walk(child,key)
   }else if(shown&&child.nodeType===3&&child.data.trim()){
    const range=document.createRange();
    for(const m of child.data.matchAll(/[\p{L}\p{M}\p{N}]+|[^\s]/gu)){
     range.setStart(child,m.index);range.setEnd(child,m.index+m[0].length);
     let part=0;
     for(const r of range.getClientRects())add(id+':'+n+':'+m.index+':'+part++,/\p{S}/u.test(m[0])?'symbol':'text',r,{parent:id,offset:[m.index,m[0].length]})
    }
   }
  }
 };
 walk(scope,'root');
 return {frame,targets}
}
function record(kind,extra={}){let event={kind,t:now(),screen:screen(),device:device(),direction:root()?.dataset.direction,variant:root()?.dataset.variant,fidelity:root()?.dataset.fidelity||'unspecified',previewSize:root()?.dataset.size,previewScroll:root()?.closest('[data-scroll-view]')?.scrollTop,viewport:[innerWidth,innerHeight],scroll:[scrollX,scrollY],...(root()&&['layout','screen','voice-start','activate'].includes(kind)?geometry():{}),...extra};log.events.push(event);return event}
function line(a,b,r,idea=false){
 const [x,y,w,h]=r;
 ctx.strokeStyle=idea?'#252f50':'#fc315a';ctx.lineCap='round';ctx.lineWidth=1.7+4*b[3];
 ctx.beginPath();ctx.moveTo(x+w*a[0],y+h*a[1]);ctx.lineTo(x+w*b[0]+.001,y+h*b[1]);ctx.stroke()
}
const visible=()=>log.events.filter(e=>e.kind==='stroke'&&!removed.has(e.id)&&!e.cancelled&&(
 e.surface==='ideas'?space()&&e.direction===root()?.dataset.direction:
 e.screen===screen()&&e.device===device()&&e.variant===root()?.dataset.variant&&e.fidelity===(root()?.dataset.fidelity||'unspecified')));
function paint(){
 ctx.clearRect(0,0,innerWidth,innerHeight);
 if(!root())return;
 const marks=visible(),previewFrame=rect(root()),view=root().closest('[data-scroll-view]'),pad=space();
 for(const idea of [false,true]){
  if(idea&&!pad)continue;
  ctx.save();
  const clip=idea?pad:view;
  if(clip){ctx.beginPath();ctx.rect(...rect(clip));ctx.clip()}
  const frame=idea?rect(pad):previewFrame;
  for(let e of marks)if((e.surface==='ideas')===idea)e.points.forEach((p,i)=>line(e.points[i-1]||p,p,frame,idea));
  ctx.restore()
 }
 undo.disabled=!marks.length
}
const observeSize=new ResizeObserver(()=>paint());
let observed;
function observePad(){
 const pad=space();
 if(observed===pad)return;
 observeSize.disconnect();observed=pad;
 if(pad)observeSize.observe(pad);
 record('sketch-space',{open:!!pad,ideaFrame:pad?rect(pad):null});paint()
}
new MutationObserver(observePad).observe(document.body,{subtree:true,childList:true});
function resize(){
 let scale=Math.min(devicePixelRatio||1,2);
 canvas.width=innerWidth*scale;canvas.height=innerHeight*scale;
 canvas.style.width=innerWidth+'px';canvas.style.height=innerHeight+'px';ctx.scale(scale,scale);
 record('layout');paint()
}
function setMode(value){mode=value;canvas.style.pointerEvents=value?'auto':'none';
 use.setAttribute('aria-pressed',!value);draw.setAttribute('aria-pressed',value);paint()}
use.onclick=()=>setMode(false);draw.onclick=()=>{setMode(true);message('Draw with Pencil or mouse')};
sync.onclick=()=>{let label='SYNC '+(++seq);record('sync',{label});message(label,true)};
undo.onclick=()=>{let s=visible().pop();if(s){removed.add(s.id);record('undo',{id:s.id});paint()}};
// Store files without recompressing the browser's already compressed audio.
function pack(files){
 const parts=[],directory=[],enc=new TextEncoder();
 let offset=0,dirSize=0;
 const table=Uint32Array.from({length:256},(_,i)=>{
  for(let k=0;k<8;k++)i=(i>>>1)^((i&1)?0xedb88320:0);
  return i
 });
 for(const [filename,data] of files){
  const name=enc.encode(filename),head=new Uint8Array(30),central=new Uint8Array(46);
  const h=new DataView(head.buffer),c=new DataView(central.buffer);
  let crc=-1;for(const byte of data)crc=table[(crc^byte)&255]^(crc>>>8);
  h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(12,33,true);
  h.setUint32(14,~crc,true);h.setUint32(18,data.length,true);h.setUint32(22,data.length,true);h.setUint16(26,name.length,true);
  c.setUint32(0,0x02014b50,true);c.setUint16(4,20,true);central.set(head.subarray(4),6);c.setUint32(42,offset,true);
  parts.push(head,name,data);directory.push(central,name);
  offset+=head.length+name.length+data.length;dirSize+=central.length+name.length
 }
 const end=new DataView(new ArrayBuffer(22));
 end.setUint32(0,0x06054b50,true);end.setUint16(8,files.length,true);end.setUint16(10,files.length,true);
 end.setUint32(12,dirSize,true);end.setUint32(16,offset,true);
 return new Blob([...parts,...directory,end.buffer],{type:'application/zip'})
}
let recorder,stream,audioBytes,clock,origin,phase='idle',interrupted=false;
const preview=ui.querySelector('audio');
function release(){stream?.getTracks().forEach(track=>track.stop());stream=null}
function stopVoice(reason){
 if(phase!=='live')return;
 phase='closing';clearInterval(clock);mic.disabled=true;mic.textContent='Saving…';
 log.audio.endMs=record('voice-end',{reason}).t;
 if(reason!=='user')interrupted=true;
 if(recorder.state!=='inactive')recorder.stop();
 release()
}
function fallback(text){
 clearInterval(clock);release();phase='idle';mic.disabled=false;save.disabled=false;
 mic.textContent='Record';save.textContent='Export';delete log.audio;message(text)
}
mic.onclick=async()=>{
 if(phase==='live'){stopVoice('user');return}
 if(phase!=='idle')return;
 if(!globalThis.isSecureContext||!navigator.mediaDevices?.getUserMedia||!globalThis.MediaRecorder){
  message('Mic unavailable. Open in Safari over HTTPS or use OBS + Sync.');return
 }
 phase='pending';mic.textContent='Allow mic…';mic.disabled=true;save.disabled=true;
 const chunks=[];interrupted=false;
 try{
  stream=await navigator.mediaDevices.getUserMedia({audio:true,video:false});
  const type=['audio/mp4','audio/webm;codecs=opus','audio/webm','audio/ogg;codecs=opus'].find(t=>MediaRecorder.isTypeSupported?.(t));
  recorder=new MediaRecorder(stream,type?{mimeType:type}:{});
  recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
  recorder.onerror=()=>{interrupted=true;stopVoice('recorder-error')};
  recorder.onstop=async()=>{
   stopVoice('unexpected-stop');release();
   if(!chunks.length){fallback('No audio received. Retry or export marks only.');return}
   const mime=chunks[0].type||recorder.mimeType||'application/octet-stream';
   const filename='voice.'+(/mp4/i.test(mime)?'m4a':/webm/i.test(mime)?'webm':/ogg/i.test(mime)?'ogg':'bin');
   const clip=new Blob(chunks,{type:mime});
   try{audioBytes=new Uint8Array(await clip.arrayBuffer())}
   catch{fallback('Audio could not be prepared. Export marks only.');return}
   Object.assign(log.audio,{filename,mime,interrupted});
   preview.src=URL.createObjectURL(clip);preview.hidden=false;
   phase='ready';mic.textContent=interrupted?'Partial audio':'Mic off';mic.disabled=true;save.disabled=false;save.textContent='Save ZIP';
   message(interrupted?'Audio interrupted. Check playback before saving.':'Check playback, then save the ZIP.')
  };
  const track=stream.getAudioTracks()[0];
  track.onended=()=>stopVoice('track-ended');
  track.onmute=()=>{if(phase==='live'){interrupted=true;record('mic-muted');message('Microphone muted by device.')}};
  track.onunmute=()=>{if(phase==='live')record('mic-unmuted')};
  recorder.start(1000);origin=record('voice-start').t;log.audio={startMs:origin};
  phase='live';mic.disabled=false;
  const tick=()=>{let s=Math.floor((now()-origin)/1000);mic.textContent='● Stop '+Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
  tick();clock=setInterval(tick,500);message('Recording audio on this device.')
 }catch(e){fallback(e.name==='NotAllowedError'?'Mic access denied. Allow it or use OBS + Sync.':'Could not start microphone. Try OBS + Sync.')}
};
window.addEventListener('pagehide',()=>stopVoice('page-hidden'));
document.addEventListener('visibilitychange',()=>{if(phase==='live')record('visibility',{hidden:document.hidden})});
save.onclick=()=>{
 if(stroke||save.disabled)return;
 const data=new TextEncoder().encode(JSON.stringify(log));
 const file=audioBytes?pack([['review.json',data],[log.audio.filename,audioBytes]]):new Blob([data],{type:'application/json'});
 const a=document.createElement('a');a.href=URL.createObjectURL(file);
 a.download='review-'+Date.now()+(audioBytes?'.zip':'.json');document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
};
function sample(e){
 const [x,y,w,h]=stroke.frame,pts=stroke.points;
 let p=[round((e.clientX-x)/w),round((e.clientY-y)/h),Math.max(0,Math.round(e.timeStamp-stroke.start)),round(e.pressure||.5)];
 if(stroke.surface==='ideas'){p[0]=Math.min(1,Math.max(0,p[0]));p[1]=Math.min(1,Math.max(0,p[1]))}
 line(pts[pts.length-1]||p,p,stroke.frame,stroke.surface==='ideas');pts.push(p)
}
function startInk(e){
 const pad=space(), box=pad?.getBoundingClientRect()
 const idea=box&&e.clientX>=box.left&&e.clientX<=box.right&&e.clientY>=box.top&&e.clientY<=box.bottom
 if(e.currentTarget!==canvas&&e.target!==pad)return;
 if(!pad&&e.currentTarget!==canvas)return;
 if(stroke||e.pointerType==='touch'||!root()||e.button!==0)return;
 e.preventDefault();pointer=e.pointerId;const surface=idea?'ideas':'prototype';
 (e.currentTarget===canvas?canvas:pad).setPointerCapture(pointer);
 const {frame,targets}=idea?{frame:rect(pad),targets:[]}:geometry();
 stroke=record('stroke',{surface,id:log.events.length,input:e.pointerType,frame,targets,points:[],start:e.timeStamp});sample(e)
};
function moveInk(e){
 if(!stroke||e.pointerId!==pointer)return;
 const samples=e.getCoalescedEvents?.();(samples?.length?samples:[e]).forEach(sample)
};
function finish(cancelled){
 if(!stroke)return;
 stroke.cancelled=cancelled;stroke.end=now();delete stroke.start;stroke=null;paint()
}
function endInk(e){if(stroke&&e.pointerId===pointer){sample(e);finish(false)}};
function cancelInk(e){if(e.pointerId===pointer)finish(true)}
for(const node of [canvas,document]){
 for(const [kind,handler] of Object.entries({pointerdown:startInk,pointermove:moveInk,pointerup:endInk,pointercancel:cancelInk,lostpointercapture:cancelInk}))
 node.addEventListener(kind,e=>{if(node===canvas||e.target===space())handler(e)})
}
document.addEventListener('click',e=>{if(!mode&&root()?.contains(e.target))record('activate',{target:e.target.closest('[data-ink]')?.dataset.ink||null,at:[e.clientX,e.clientY]})},true);
const viewKey=()=>screen()+'@'+root()?.dataset.fidelity+'@'+device()+'@'+root()?.dataset.variant+'@'+!!space();let current=viewKey();
new MutationObserver(()=>{if(viewKey()!==current){finish(true);current=viewKey();record('screen');paint()}}).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['data-screen','data-fidelity','data-device','data-variant','data-board']});
window.addEventListener('resize',resize);window.addEventListener('scroll',paint,true);
resize();setMode(false)
})();
