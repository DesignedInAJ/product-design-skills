import React,{useState,useRef,useEffect} from 'react'
import {createRoot} from 'react-dom/client'
import {Tabs,TabsList,TabsTab,TabsPanel} from '@ui-sdk/react/tabs'
const available={narrative:'Narrative',wireframe:'Wireframe',full:'Full fidelity'}
// Set this list to the requested subset before building.
const levels=['narrative','wireframe','full']
const modes=Object.fromEntries(levels.map(k=>[k,available[k]]))
const first=modes.narrative?'narrative':modes.wireframe?'wireframe':levels[0]
const steps=['source','access','link','preview']
const q=new URLSearchParams(location.hash.slice(1))
const directions={
 source:{label:'Choose a source',path:[0,1,3],test:'Add your event without signing in. What have you shared? Try again without a link.'},
 conversation:{label:'Conversation first',path:[0,3],test:'Add your event without signing in. What have you shared? Try again without a link.'},
 sample:{label:'Sample first',path:[0,2,3],test:'Add your event without signing in. What have you shared? Try again without a link.'}
}
const initial=Object.hasOwn(directions,q.get('direction'))?q.get('direction'):'source'
const entry=initial==='conversation'&&q.get('screen')==='link'?0:Math.max(0,steps.indexOf(q.get('screen')))
function route(d,n,via){
 if(n!==3)return n?[0,n]:[0]
 if(d==='conversation')return via==='access'?[0,1,3]:[0,3]
 return [0,via==='link'||(!via&&d==='sample')?2:1,3]
}
function Study(){
 const [device,setDevice]=useState(['mobile','desktop','custom'].includes(q.get('view'))?q.get('view'):'mobile')
 const valid=(k,defaultValue)=>{const n=Number(q.get(k));return Number.isInteger(n)&&n>=240&&n<=4096?n:defaultValue}
 const [custom,setCustom]=useState([valid('w',768),valid('h',1024)])
 const [w,h]=device==='mobile'?[393,852]:device==='desktop'?[1440,900]:custom
 const [zoom,setZoom]=useState(false),[win,measure]=useState([innerWidth,innerHeight])
 const sizing=useRef(),scroller=useRef()
 const phone=device==='mobile'
 useEffect(()=>{const resize=()=>measure([innerWidth,innerHeight]);window.addEventListener('resize',resize);return ()=>window.removeEventListener('resize',resize)},[])
 const choose=v=>{setDevice(v);setZoom(false);sizing.current.open=false;sizing.current.querySelector('summary').focus()}
 const [dir,setDir]=useState(initial)
 const direct=dir==='conversation',sample=dir==='sample'
 const plan=directions[dir]
 const [mode,switchMode]=useState(Object.hasOwn(modes,q.get('mode'))?q.get('mode'):first),[history,update]=useState(()=>route(initial,entry,q.get('via')))
 const [error,warn]=useState(false),[url,edit]=useState('https://tickets.example.com/e/riverside-book-club')
 const step=history.at(-1),heading=useRef(),previous=useRef(0)
 const link=history.includes(2)||(direct&&!history.includes(1))
 const order=step===3?history:step===0?plan.path:[0,step,3]
 const pos=order.indexOf(step)+1,total=order.length
 const labels=[direct?'Share a link':sample?'Explore a sample':'Choose a source','Preview account access','Paste an event link','Review your event']
 useEffect(()=>{if(previous.current!==step)heading.current?.focus({preventScroll:true});previous.current=step},[step])
 useEffect(()=>{try{window.history.replaceState(null,'','#screen='+steps[step]+'&mode='+mode+'&view='+device+(device==='custom'?'&w='+w+'&h='+h:'')+'&direction='+dir+'&via='+(link?'link':'access'))}catch{}},[mode,device,step,w,h,history,dir])
 useEffect(()=>{if(scroller.current)scroller.current.scrollTop=0},[step,device,dir])
 const go=n=>{warn(false);update(n===-1?history.slice(0,-1):n===0?[0]:[...history,n])}
 const story=mode==='narrative'
 const [ideas,toggleIdeas]=useState(false)
 const board=ideas&&phone
 const paired=story&&!board&&w<740&&win[0]>=710
 const sheet=paired?w+Math.max(393,w):w
 const fit=Math.max(.04,Math.min(1,(win[0]- (phone?48:24))/sheet,(win[1]-(phone?110:80))/h))
 const scale=board?Math.max(.04,Math.min(fit,win[0]*.40/w,(win[1]-156)/h)):zoom?1:fit
 // Derive the first request from the organizer's reply before choosing controls.
 const exchange=[
  ['Organizer','I’ve got the event page open on my phone. Can we use that?'],
  ['Guide','Yes. Could you copy the link you’d send to attendees and paste it here?'],
  ...(error?[['Organizer','Does that work?'],['Guide','I need the whole address. Try copying it again, starting with https://.']]:[
  ['Organizer','Do I need to sign in first?'],
  ['Guide','No. You can see a preview without connecting anything.'],
  ['Organizer','What if I can’t find the link?'],
  ['Guide','If you sell tickets through another service, I can show you what we’d use from there.']])]
 const demo=[
  ['Organizer','Before I give you anything, what am I going to get?'],
  ['Guide','Let me show you. Here’s a made-up event called Lantern Walk. It’s an evening walk with 25 places.'],
  ['Organizer','And I’d get a chance to check those details?'],
  ['Guide','Yes. You’d review them first. Want to try with a link or see how it works with your ticketing account?']]
 const opening=direct?{talk:exchange,title:'Have your event page handy?',body:'Paste the link you’d send to attendees to preview your event. No sign-in needed.',note:'Start with what the organizer already has. Offer account access only if finding a link is difficult.'}:sample?{talk:demo,title:'See a sample event',body:'This fictional event shows what you can check before publishing. Try a preview next.',note:'Show the payoff before asking for anything. Check whether the organizer recognizes this is an example.'}:null
 const notes=[
  'Answer “Do I have to connect my ticketing account?” before asking the organizer to choose. The link is an equally valid way in.',
  'Name the details the app can read. Make it clear when access would actually be granted.',
  'Help the organizer find the public page attendees see. If they paste the wrong thing, keep it editable.',
  'Give the organizer enough detail to spot a mix-up. What should they do if this is the wrong event?'
 ]
 const baseTalk=[
  [['Organizer','I’ve already set up this event somewhere else. Do I have to start over?'],
   ['Guide','No, we can use what you have. Do you sell tickets through another service?'],
   ['Organizer','Yes, but can I try this without connecting my account?'],
   ['Guide','Of course. Just send me the public link. Or I can walk you through what I’d ask your ticketing service for first. Which sounds better?']],
  [['Organizer','Let’s try the account. What would you need from me?'],
   ['Guide','Just the event name, date and number of places.'],
   ['Organizer','Will anything change on the ticketing side?'],
   ['Guide','No. I’m only showing you an example. You won’t need to sign in. Want to see what your event would look like here?']],
  [['Organizer','I’ll use a link. Where do I find it?'],
   ['Guide','Open your event page as an attendee would, then copy the address and paste it here. Any public event page works.'],
   ...(error?[['Organizer','Is that enough?'],['Guide','I’m missing the full address. Could you copy the whole link, including https:// at the start?']]:[['Organizer','And then what happens?'],['Guide','I’ll show you a sample first so you can see which details to check.']])],
  [['Guide',link?'Here’s an example of what you’d see after sharing a link. Does Riverside Book Club sound familiar?':'Here’s the preview from your ticketing account. Does Riverside Book Club sound familiar?'],
   ['Organizer','I run two events with that name. Which one is this?'],
   ['Guide','This one is on 12 March with 40 places. Does that match the one you had in mind?'],
   ['Organizer','And if it doesn’t?'],
   ['Guide',link?'We can go back and try another link. Nothing’s been published.':'We can start over and use the link for the exact event you want. Nothing’s been published.']]
 ][step]
 const talk=step===0&&opening?opening.talk:direct&&step===1?[['Organizer','I can’t find the link. What would you need from my ticketing account?'],...baseTalk.slice(1)]:baseTalk
 const actionText=(id,text)=>story?<u>{text}</u>:text
 const act=(id,text,n,primary=true)=><button className={story?'verb':primary?'primary':''} data-ink={id} onClick={()=>go(n)}>{actionText(id,text)}</button>
 const menu=useRef(null)
 const [seen,mark]=useState(()=>new Set([initial+entry]))
 useEffect(()=>mark(s=>s.has(dir+step)?s:new Set([...s,dir+step])),[step,dir])
 useEffect(()=>{
  const close=e=>{for(const el of [menu.current,sizing.current])if(el&&!el.contains(e.target))el.open=false}
  document.addEventListener('pointerdown',close)
  return ()=>document.removeEventListener('pointerdown',close)
 },[])
 const jump=n=>{
  warn(false)
  update(route(dir,n,null))
  menu.current.open=false;menu.current.querySelector('summary').focus()
 }
 const item=(n,label)=><button key={n} aria-current={step===n?'step':undefined} onClick={()=>jump(n)}><span>{label}</span><span aria-label={seen.has(dir+n)?'Viewed':'Unseen'}>{seen.has(dir+n)?'✓':'○'}</span></button>
 const title=step===0&&opening?opening.title:['How would you like to add your event?','Preview account access','Add an event link','Is this your event?'][step]
 const summary=step===0&&opening?opening.body:['Connect your ticketing account or paste a public link. You can review your event for free before anything goes live.','In this example, the app reads your event name, date and number of places. No account will be created.','Use the public link attendees see. This preview always uses sample data.','Check the name, date and places. This preview hasn’t changed your event.'][step]
 const controls=<>
      {sample&&step===0&&<div className="property" data-ink="example"><div>Lantern Walk<small>7 March · 25 places</small></div></div>}
      {sample&&step===0&&<>{act('paste','Try an event link',2)}{act('connect','Explore account access',1,false)}</>}
      {dir==='source'&&step===0&&<>{act('connect','Connect ticketing account',1)}{act('paste','Paste an event link',2,false)}</>}
      {step===1&&act('allow','Preview my event',3)}
      {(step===2||(direct&&step===0))&&<form onSubmit={e=>{e.preventDefault();try{const u=new URL(url);if(!/^https?:$/.test(u.protocol)||!u.hostname.includes('.'))throw Error();go(3)}catch{warn(true)}}}>
       <label>Event URL<input data-ink="url" type="text" inputMode="url" value={url} aria-invalid={error} aria-describedby={error?'problem':undefined} onChange={e=>{edit(e.target.value);warn(false)}}/></label>
       {error&&<p id="problem" role="alert" className="error">Enter the full link, starting with https://.</p>}
       <button className={story?"verb":"primary"} data-ink="preview">{actionText("preview","Preview event")}</button>
      </form>}
      {direct&&step===0&&act('connect','I can’t find my link',1,false)}
      {step===3&&<>{!story&&<div className="property" data-ink="property"><svg viewBox="0 0 44 44" width="42" height="42" aria-label="Event"><path fill="none" stroke="currentColor" strokeWidth="2" d="M6 10H38V38H6ZM6 18H38M14 5V13M30 5V13M13 25H19V31H13Z"/></svg><div>Riverside Book Club<small>12 March · 40 places</small></div></div>}{act('reset','Start again',0)}</>}
      {step>0&&act('back','Back',-1,false)}
 </>
 const viewportLabel=phone?'iPhone':device==='desktop'?'Desktop':w+' × '+h
 return <Tabs value={mode} onValueChange={switchMode}>
  <header>
   <div className="routeControls">
   <button className="restart" type="button" title="Return to start" aria-label="Return to start" onClick={()=>{go(0);if(scroller.current)scroller.current.scrollTop=0}}>
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M3.5 4v6h6M4 10a8.4 8.4 0 1 1 1.5 7"/></svg>
   </button>
   <details ref={menu} onKeyDown={e=>{if(e.key==='Escape'){menu.current.open=false;menu.current.querySelector('summary').focus()}}}>
    <summary>Steps <span>{pos}/{total} · {plan.label}</span>⌄</summary>
    <div className="jump">
     <b>Direction · opens at step 1</b>
     {Object.entries(directions).map(([id,d])=><button key={id} aria-pressed={dir===id} onClick={()=>{setDir(id);edit('https://tickets.example.com/e/riverside-book-club');jump(0)}}>{d.label}</button>)}
     <b>Main path</b>
     {plan.path.map((n,i)=>item(n,(i+1)+'   '+labels[n]))}
     <b>Alternate step</b>{dir==='source'?item(2,labels[2]):item(1,labels[1])}
     <div className="try"><b>What to try</b><p>{plan.test}</p></div>
    </div>
   </details>
   </div>
   <details className="view" ref={sizing} onKeyDown={e=>{if(e.key==='Escape'){sizing.current.open=false;sizing.current.querySelector('summary').focus()}}}>
    <summary aria-label={'Viewport '+viewportLabel} title={w+' × '+h+' · '+Math.round(scale*100)+'%'}><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">{phone?<rect x="6" y="2" width="12" height="20" rx="3"/>:<path d="M2 4H22V17H2ZM12 17V21M7 21H17"/>}</svg>{viewportLabel}⌄</summary>
    <div className="jump">
     <b>Viewport · {Math.round(scale*100)}%</b>
     <button aria-pressed={phone} onClick={()=>choose('mobile')}>iPhone 15 <span>393 × 852</span></button>
     <button aria-pressed={device==='desktop'} onClick={()=>choose('desktop')}>Desktop <span>1440 × 900</span></button>
     <form onSubmit={e=>{e.preventDefault();const data=new FormData(e.currentTarget);setCustom(['width','height'].map(f=>Number(data.get(f))));choose('custom')}}>
      <b>Custom · CSS pixels</b>
      <div className="fields">{['Width','Height'].map((v,i)=><label key={v}>{v}<input name={v.toLowerCase()} type="number" inputMode="numeric" required min="240" max="4096" step="1" defaultValue={custom[i]}/></label>)}</div>
      <button className="apply" type="submit">Apply size</button>
     </form>
     <button onClick={()=>{toggleIdeas(false);setZoom(!zoom);sizing.current.open=false}}>{zoom?'Fit to window':'View at 100%'}</button>
    </div>
   </details>
   <TabsList aria-label="Prototype mode" hidden={levels.length===1}>{Object.entries(modes).map(([k,v])=><TabsTab key={k} value={k}>{k==='full'?'Full':v}</TabsTab>)}</TabsList>
  </header>
  {Object.keys(modes).map(k=><TabsPanel value={k} key={k}>{k===mode&&<>
   {phone&&<button className="ideaToggle" aria-label={board?'Close sketch space':'Open sketch space'} title={board?'Close sketch space':'Open sketch space'} aria-pressed={board} onClick={()=>{setZoom(false);toggleIdeas(!ideas)}}>
    <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="2.5" y="4" width="19" height="16" rx="2.5"/><path d="M9 4v16M16.5 9l-3 3 3 3"/></svg>
   </button>}
   <div className={'stage'+(board?' drawing':'')} style={{overflow:zoom?"auto":"clip"}} key={device+w+'x'+h+zoom}>
   <div className="holder" style={{width:sheet*scale,height:h*scale}}>
    <div className={'frame '+(phone&&k!=='narrative'?k==='full'?'iphone':'wire':'plain')} style={{width:sheet,height:h,transform:'scale('+scale+')'}}>
     {phone&&k==='full'&&<><div className="status" aria-hidden="true"><strong>9:41</strong><i/><svg width="72" height="16" viewBox="0 0 72 16" fill="currentColor"><path d="M0 13V9H3V13ZM5 13V7H8V13ZM10 13V5H13V13ZM15 13V3H18V13Z"/><path d="M22 6Q30 -1 38 6M25 9Q30 4 35 9M28 12Q30 10 32 12" fill="none" stroke="currentColor" strokeWidth="2.3"/><rect x="44" y="2" width="24" height="12" rx="3" fill="none" stroke="currentColor"/><rect x="46" y="4" width="20" height="8" rx="1.5"/><path d="M70 6v4h2V6Z"/></svg></div><div className="home" aria-hidden="true"/><div className="keys" aria-hidden="true"/></>}
     <div className="scroll" ref={scroller} data-scroll-view="">
     <main className="stp" data-device={(device==='custom'?'custom-'+w+'x'+h:device)+(paired?'-paired':story&&board?'-solo':'')} data-direction={dir} data-variant={dir+'-'+(error?'repair':step===3&&link?'via-link':'base')} data-board={board?"open":"closed"} data-paired={story&&(paired||w>=740)?'yes':'no'} data-layout={w<760?'mobile':'desktop'} data-size={w+'x'+h} data-fidelity={k} data-screen={steps[step]}>
    {story?<div className="reading" key={step} style={paired?{gridTemplateColumns:w+'px 1fr'}:{}}>
     <article className="script" aria-label="Page copy">
      <div className="chapter" data-ink="progress">Page copy · 0{pos} / 0{total}</div>
      <h1 tabIndex={-1} ref={heading} data-ink="title">{title}</h1>
      <p data-ink="summary">{summary}</p>
      {step===3&&<p data-ink="property"><strong>Riverside Book Club</strong><br/>12 March · 40 places</p>}
      {controls}
      <small data-ink="sample">Sample data only. No accounts will be connected.</small>
      <aside className="intent" aria-label="Design notes">
       <div data-ink="copy-intent"><strong>Copy intent</strong> {step===0&&opening?opening.note:notes[step]}</div>
       {step===3&&<div data-ink="image-intent"><strong>Image intent</strong> Help the organizer recognize the right event at a glance, even if two events share a name. A distinctive cover image could do that.</div>}
      </aside>
     </article>
     {!board&&<aside className="dialogue" aria-label="In conversation">

      {talk.map(([who,line],i)=><div className={who==='Organizer'?'customer':'guide'} key={i} data-ink={'dialogue-'+dir+'-'+steps[step]+'-'+(step===3&&link?'link-':error?'fix-':'')+i}><p><span className="sr">{who} — </span>{line}</p></div>)}
     </aside>}
    </div>:<><div className="steps"><div className="stepBrand">Example app</div><ol>{order.map(n=>labels[n]).map((label,i)=><li key={i} aria-current={i===pos-1?'step':undefined}>{label}</li>)}</ol></div><div className="panel">
     <div className="meta" data-ink="progress">Step &nbsp; 0{pos} of 0{total}</div>
     <section key={step} className={'step'+(step<previous.current?' back':'')}>
      <h1 ref={heading} tabIndex={-1} data-ink="title">{title}</h1>
      <p data-ink="summary">{summary}</p>

      {controls}
      <small className="foot">Sample data only. No accounts will be connected.</small>
     </section>
    </div>
    </>}
   </main></div></div></div>
   {board&&<div data-idea-space="" role="region" aria-label="Blank sketch space" />}
   </div>  </>}</TabsPanel>)}
 </Tabs>
}
createRoot(document.getElementById('app')).render(<Study/>)
