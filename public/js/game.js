'use strict'
const $=id=>document.getElementById(id),menu=$('menu'),E=Engine,stages=World.stages
let save={stage:1,open:1,coins:0,best:0,hat:0,ach:{},up:{speed:0,shield:0,magnet:0},diff:'Penguin'}
try{Object.assign(save,JSON.parse(localStorage.getItem('th4')||'{}'))}catch{}
function persist(){try{localStorage.setItem('th4',JSON.stringify(save))}catch{}}
let s=null,me=1,keys={},source=null,key='',seq=0,paused=false,remote=false,count=0,lastEvent=0,acc=0,last=0
const hats=['First bank','Bank 7 fish','Bank gold','Close call','Bump a rival','Win a duel','Reach wave 10','Stack 12']
const btn=(name,fn,cls='',disabled=false)=>{let b=document.createElement('button');b.textContent=name;b.onclick=fn;b.className=cls;b.disabled=disabled;$('grid').append(b);return b}
function panel(title,info='',home=false){
 menu.hidden=false;menu.className=home?'home':'';menu.innerHTML='<section class="panel"><h2></h2><p></p><div class="grid" id="grid"></div></section>';menu.querySelector('h2').textContent=title;menu.querySelector('p').textContent=info
 $('pad').hidden=$('pause').hidden=true;keys={}
}
function hide(){menu.hidden=true;$('pause').hidden=false;$('pad').hidden=!matchMedia('(any-pointer:coarse)').matches;keys={};last=performance.now();audioFX.start();audioFX.ctx?.resume()}
function disconnect(){source?.close();source=null;key='';remote=false;count=0}
function home(){
 disconnect();s=null;me=1;paused=false;audioFX.muted=!!save.mute
 panel('Play','Stage '+save.stage+' · '+stages[save.stage-1].name+'   /   '+save.coins+' coins',true)
 btn('▶  Campaign',()=>start('campaign'),'gold full');btn('Online duel',online,'blue full')
 btn('Stage map',map);btn('Survival',()=>start('survival'));btn('Vs CPU',()=>start('solo'));btn('Local 2P',()=>start('versus'))
 btn('Workshop',shop);btn('Hats',locker);btn('Controls',guide);btn(save.mute?'Sound off':'Sound on',mute)
 btn('CPU · '+save.diff,()=>{save.diff=({Chick:'Penguin',Penguin:'Emperor',Emperor:'Chick'})[save.diff];persist();home()},'full')
}
function mute(){save.mute=!save.mute;audioFX.muted=save.mute;persist();if(!s)home();else if(paused)pauseMenu()}
function guide(){panel('How to play','Move with A / D, jump with W, slide with S. Player 2 uses arrows locally. Online both use WASD. P pauses, M mutes.');$('grid').innerHTML='<p class="full">Collect fish on the beach. Jump onto a ledge, then jump to your BANK door. Taller stacks multiply points. Slide to knock fish loose or damage a seal. Climb before high water. S protects, M attracts fish and B boosts speed.</p>';btn('Back',home,'full gold')}
function map(){
 let st=stages[save.stage-1];panel('Stage '+save.stage+' · '+st.name,st.description+' Bank '+st.goal+' points and reach wave '+st.waves+'.')
 $('grid').classList.add('levels')
 stages.forEach(a=>btn(a.id+(a.boss?' ★':''),()=>{save.stage=a.id;persist();map()},a.id===save.stage?'gold':a.id<save.open?'blue':'',a.id>save.open))
 btn('Start stage',()=>start('campaign'),'full gold');btn('Back',home,'full')
}
function shop(){panel('Workshop',save.coins+' coins · Campaign upgrades')
 for(let k in save.up){let n=save.up[k],cost=25*(n+1);btn(k+'  '+n+'/5  ·  '+(n===5?'Max':cost+' coins'),()=>{save.coins-=cost;save.up[k]++;persist();shop()},'full',n===5||save.coins<cost)}
 btn('Back',home,'gold full')}
function locker(){panel('Hats','Complete a challenge to unlock its color. Survival best '+save.best)
 hats.forEach((h,i)=>btn((save.hat===i+1?'✓ ':'')+h,()=>{save.hat=save.hat===i+1?0:i+1;persist();locker()},save.ach[i]?'blue':'',!save.ach[i]));btn('Back',home,'full gold')}
function start(mode,wins=[0,0]){disconnect();me=1;paused=false;lastEvent=0;s=E.create({stage:save.stage,mode,difficulty:save.diff,upgrades:save.up,wins});hide()}
function effects(){
 for(let e of s.events){if(e.id<=lastEvent)continue;lastEvent=e.id
 if(e.player===me){let i=['bank','greedy','gold','close','hit'].indexOf(e.type);if(i>=0)save.ach[i]=true}
 if(e.type==='pickup')audioFX.pickup(s.players[e.player-1].stack.length)
 else if(['bank','spill','bonk','splash','slide'].includes(e.type))audioFX[e.type]()
 else if(e.type==='warning')audioFX.horn()
 }
 if(s.phase==='results')results()
}
function results(){
 disconnect();const p=s.players[me-1],win=s.winner===me,m=s.mode,duel=E.isVersus(s),won=win&&m==='campaign'
 if(duel&&win)save.ach[5]=true;if(s.waves>=10)save.ach[6]=true;if(p.biggest===12)save.ach[7]=true
 if(won)save.open=Math.max(save.open,Math.min(20,s.stage+1))
 if(m==='survival'){save.best=Math.max(save.best,p.score);Y8.score(p.score)}
 let coins=Math.floor(p.score/3)+(won?15:0);save.coins+=coins;persist()
 if(win)audioFX.win()
 panel(duel?(s.winner?(m==='versus'?'P'+s.winner+' wins':win?'You win!':'Rival wins'):'Draw'):won?'Stage cleared!':'Run complete',(duel?s.players.map(p=>p.score).join(' — '):p.score+' points')+' · '+coins+' coins · Tallest stack '+p.biggest)
 if(won&&s.stage<20)btn('Next stage',()=>{save.stage=s.stage+1;persist();start(m)},'full blue')
 if(m==='online')btn('New duel',online,'full blue')
 else {let series=duel&&Math.max(...s.wins)<2;btn(series?'Next round · '+s.wins.join(' – '):'Play again',()=>start(m,series?s.wins:[0,0]),'full gold')}
 btn('Menu',home,'full')
}
function input(second=false){let [left,right,jump,slide]=(second?['ArrowLeft','ArrowRight','ArrowUp','ArrowDown']:['KeyA','KeyD','KeyW','KeyS']).map(k=>!!keys[k]);return {left,right,jump,slide}}
const url=CONFIG.SERVER||location.origin
function send(){if(key)fetch(url+'/input',{method:'POST',body:JSON.stringify({key,seq:++seq,pause:paused,...input()})}).catch(()=>{})}
setInterval(send,450)
function online(){disconnect();s=null;paused=false;panel('Online duel','Both players use WASD or touch. The host chooses the arena.')
 btn('Quick match',()=>join('quick'),'blue');btn('Host room',()=>join('host'),'gold')
 let field=document.createElement('input');field.placeholder='Room code';field.maxLength=6;$('grid').append(field)
 btn('Join room',()=>{let code=field.value.trim().toUpperCase();if(/^[A-F0-9]{6}$/.test(code))join('join',code);else field.placeholder='6 digits A–F, 0–9'})
 btn('Back',home,'full')}
function failed(msg){disconnect();s=null;paused=false;panel('Duel ended',msg);btn('Try again',online);btn('Menu',home)}
function join(kind,code=''){
 if(url==='null')return failed('Start the multiplayer server and open the game from its web address.')
 panel('Connecting…');btn('Cancel',home,'full');audioFX.start()
 const stream=source=new EventSource(url+'/stream?kind='+kind+'&code='+code+'&stage='+save.stage)
 stream.onerror=()=>{if(source===stream)failed('Server unavailable. Check the connection or start server.js.')}
 stream.onmessage=e=>{
 if(source!==stream)return
 const data=JSON.parse(e.data)
 if(data.why)return failed(data.why)
 if(data.key){me=data.id;key=data.key;lastEvent=0;send();panel(kind==='host'?'Room '+data.code:'Waiting for a rival',kind==='host'?'Give this code to your friend.':'The match starts when both players are connected.');btn('Cancel',home,'full');return}
 if(!s)hide();s=data.game;remote=data.paused;count=data.count;effects()
 }
}
function pauseMenu(){paused=true;panel('Paused',source?'Both sides pause for up to 30 seconds.':'Jump from a side ledge to reach your bank.')
 send();btn('Resume',()=>{paused=false;hide();send()},'gold full');btn(save.mute?'Sound off':'Sound on',mute);btn('Leave',home)}
function toggle(){if(s&&s.phase!=='results'){if(paused){paused=false;hide();send()}else pauseMenu()}}
$('pause').onclick=toggle
function keyChange(k,v){keys[k]=v;send()}
onkeydown=e=>{if(e.target.tagName==='INPUT')return;if(e.code.startsWith('Arrow'))e.preventDefault();if(e.repeat)return;if(['Escape','KeyP'].includes(e.code))toggle();else if(e.code==='KeyM')mute();else keyChange(e.code,true)}
onkeyup=e=>keyChange(e.code,false)
for(let b of document.querySelectorAll('[data-key]')){b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keyChange(b.dataset.key,true)};b.onlostpointercapture=b.onpointercancel=b.onpointerup=()=>keyChange(b.dataset.key,false)}
function blurGame(){keys={};if(s&&!paused&&s.phase!=='results')pauseMenu();audioFX.ctx?.suspend()}
onblur=blurGame;document.onvisibilitychange=()=>{if(document.hidden)blurGame()};onresize=()=>{if(matchMedia('(pointer:coarse) and (orientation:portrait)').matches)blurGame()}
function frame(t){
 let d=Math.min(.1,(t-last)/1000);last=t
 if(s&&!paused&&!source&&s.phase!=='results'){acc+=d;while(acc>=E.DT&&s.phase!=='results'){E.step(s,[input(),input(true)]);acc-=E.DT}effects()}
 C.setTransform(2,0,0,2,0,0)
 if(s){scene(s,s.time,save.hat,me);if(remote||count)label(remote?'MATCH PAUSED':count,480,218,36,white,7)}
 else cover(stages[save.stage-1],t/1000,save.hat)
 requestAnimationFrame(frame)
}
if(!CONFIG.APP_ID.startsWith('YOUR_')&&!CONFIG.GAME_ID.startsWith('YOUR_')){let sdk=document.createElement('script');sdk.src='https://cdn.y8.com/minimal-sdk/2-0/y8.min.js';document.head.append(sdk)}
home();requestAnimationFrame(frame)
