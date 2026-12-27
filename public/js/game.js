'use strict'
const $=id=>document.getElementById(id),menu=$('menu'),E=Engine,stages=World.stages
let save={stage:1,open:1,coins:0,best:0,hat:0,ach:{},up:{speed:0,shield:0,magnet:0},diff:'Penguin',tutorial:false,daily:{},guest:''}
try{Object.assign(save,JSON.parse(localStorage.getItem('th4')||'{}'))}catch{}
if(!save.guest)save.guest=Math.random().toString(36).slice(2,10).toUpperCase().padEnd(8,'0');
let dailyDay='',dailyChanges=[],dailyTick=0,dailyMask=-1,dailyGhost=[],round=0,shownResult=false,wantsRematch=false,onlineMode='online';
function persist(){try{localStorage.setItem('th4',JSON.stringify(save))}catch{}}
let s=null,me=1,keys={},source=null,key='',seq=0,paused=false,remote=false,count=0,lastEvent=0,acc=0,last=0
const hats=['First bank','Bank 7 fish','Bank gold','Close call','Bump a rival','Win a duel','Reach wave 10','Stack 12']
const btn=(name,fn,cls='',disabled=false)=>{let b=document.createElement('button');b.textContent=name;b.onclick=fn;b.className=cls;b.disabled=disabled;$('grid').append(b);return b}
function panel(title,info='',home=false){
 menu.hidden=false;menu.className=home?'home':'';menu.innerHTML='<section class="panel"><h2></h2><p></p><div class="grid" id="grid"></div></section>';menu.querySelector('h2').textContent=title;menu.querySelector('p').textContent=info
 $('pad').hidden=$('pause').hidden=true;keys={}
}
function hide(){menu.hidden=true;$('pause').hidden=false;$('pad').hidden=!matchMedia('(any-pointer:coarse)').matches;keys={};last=performance.now();audioFX.start();audioFX.ctx?.resume()}
function disconnect(){source?.close();source=null;key='';remote=false;count=0;round=0;wantsRematch=false;shownResult=false}
function home(){
 disconnect();s=null;me=1;paused=false;audioFX.muted=!!save.mute
 panel('Play','Stage '+save.stage+' · '+stages[save.stage-1].name+'   /   '+save.coins+' coins',true)
 btn('▶  Campaign',()=>save.tutorial?start('campaign'):start('tutorial'),'gold full');btn('⚡ Daily challenge',dailyMenu,'blue full');btn('Multiplayer',multiMenu,'full');btn('Stage map',map);btn('Survival',()=>start('survival'));btn('Workshop',shop);btn('Hats',locker);btn('Learn to play',()=>start('tutorial'));btn('Settings',settings)
}
function multiMenu(){panel('Play together','Choose a friendly rival or team up against the tide.');btn('Online duel',()=>online('online'),'blue full');btn('Online co-op',()=>online('coop'),'gold full');btn('Local 2P',()=>start('versus'));btn('Local co-op',()=>start('coop'));if(matchMedia('(any-pointer:coarse)').matches){let info=document.createElement('p');info.className='full';info.textContent='Local 2-player modes require a shared physical keyboard. Online supports touch.';$('grid').append(info);}btn('Vs CPU',()=>start('solo'),'full');btn('Back',home,'full')}
function settings(){panel('Settings','Controls, sound and opponent difficulty.');btn('Controls',guide,'full');btn(save.mute?'Sound off':'Sound on',()=>{save.mute=!save.mute;audioFX.muted=save.mute;persist();settings()});btn('CPU · '+save.diff,()=>{save.diff=({Chick:'Penguin',Penguin:'Emperor',Emperor:'Chick'})[save.diff];persist();settings()});btn('Survival leaderboard',()=>Y8.leader(()=>{panel('Survival record','Personal best: '+save.best+' · Global scores require Y8 SDK.');btn('Back',settings,'full')}),'full blue');btn('Back',home,'full gold')}
function dailyMenu(){const day=Daily.today(),rec=save.daily[day];panel('Daily challenge',day+' UTC · '+stages[Daily.options(day).stage-1].name+' · 90 seconds / 3 lives'+(rec?' · Personal best '+rec.score:''));btn('Play daily',()=>start('daily'),'full gold');const notice=document.createElement('p');notice.className='full board';notice.textContent='Loading leaderboard…';$('grid').append(notice);btn('Back',home,'full');if(url==='null')notice.textContent='Offline · local personal best only';else fetch(url+'/daily').then(r=>{if(!r.ok)throw Error();return r.json()}).then(d=>{if(!Array.isArray(d.rows))throw Error();notice.textContent=d.rows.length?d.rows.slice(0,6).map((r,i)=>(i+1)+'. '+(r.id===save.guest?'You':'Penguin '+r.id.slice(0,4))+' · '+r.score+' pts').join('\n'):'No daily scores yet. Be the first!'}).catch(()=>notice.textContent='Leaderboard unavailable · personal best still saves locally');}
function mute(){save.mute=!save.mute;audioFX.muted=save.mute;persist();if(!s)home();else if(paused)pauseMenu()}
function guide(){panel('How to play','Move with A / D, jump with W, slide with S. Player 2 uses arrows locally. Online both use WASD. P pauses, M mutes.');$('grid').innerHTML='<p class="full">Collect fish on the beach. Jump onto a ledge, then jump to your BANK door. Taller stacks multiply points. Slide to knock fish loose or damage a seal. Climb before high water. S protects, M attracts fish and B boosts speed.</p>';btn('Practice now',()=>start('tutorial'),'full gold');btn('Back',home,'full')}
function map(){
 let st=stages[save.stage-1];panel('Stage '+save.stage+' · '+st.name,st.description+' · '+st.mechanic+' · Bank '+st.goal+' points and reach wave '+st.waves+'.')
 $('grid').classList.add('levels')
 stages.forEach(a=>btn(a.id+(a.boss?' ★':''),()=>{save.stage=a.id;persist();map()},a.id===save.stage?'gold':a.id<save.open?'blue':'',a.id>save.open))
 btn('Start stage',()=>start('campaign'),'full gold');btn('Back',home,'full')
}
function shop(){panel('Workshop',save.coins+' coins · Campaign upgrades')
 for(let k in save.up){let n=save.up[k],cost=25*(n+1);btn(k+'  '+n+'/5  ·  '+(n===5?'Max':cost+' coins'),()=>{save.coins-=cost;save.up[k]++;persist();shop()},'full',n===5||save.coins<cost)}
 btn('Back',home,'gold full')}
function locker(){panel('Hats','Complete a challenge to unlock its color. Survival best '+save.best)
 hats.forEach((h,i)=>btn((save.hat===i+1?'✓ ':'')+h,()=>{save.hat=save.hat===i+1?0:i+1;persist();locker()},save.ach[i]?'blue':'',!save.ach[i]));btn('Back',home,'full gold')}
function start(mode,wins=[0,0]){disconnect();me=1;paused=false;lastEvent=0;acc=0;dailyDay='';dailyGhost=[];if(mode==='daily'){dailyDay=Daily.today();dailyTick=0;dailyMask=-1;dailyChanges=[];const rec=save.daily[dailyDay];if(rec?.replay)try{dailyGhost=Daily.replay(dailyDay,rec.replay,true).ghost}catch{}s=E.create(Daily.options(dailyDay));}else s=E.create({stage:mode==='tutorial'?1:save.stage,mode,difficulty:save.diff,upgrades:save.up,wins});hide()}
function effects(){
 for(let e of s.events){if(e.id<=lastEvent)continue;lastEvent=e.id
 if(e.player===me){let i=['bank','greedy','gold','close','hit'].indexOf(e.type);if(i>=0)save.ach[i]=true}
 if(e.type==='pickup')audioFX.pickup(s.players[e.player-1].stack.length)
 else if(['bank','spill','bonk','splash','slide'].includes(e.type))audioFX[e.type]()
 else if(e.type==='warning')audioFX.horn()
 }
 if(s.phase==='results'&&!shownResult){shownResult=true;results()}
}
function results(){
 const p=s.players[me-1],win=E.isTeam(s)?!!s.winner:s.winner===me,m=s.mode,duel=E.isVersus(s),won=win&&m==='campaign',team=E.isTeam(s);
 if(m==='tutorial'){save.tutorial=true;persist();panel('Training complete!','You collected, banked, slid and survived the tide. Ready for the real journey?');btn('Start campaign',()=>start('campaign'),'full gold');btn('Menu',home,'full');audioFX.win();return;}
 if(duel&&win)save.ach[5]=true;if(s.waves>=10)save.ach[6]=true;if(p.biggest===12)save.ach[7]=true;
 if(won)save.open=Math.max(save.open,Math.min(20,s.stage+1));
 if(m==='survival'){save.best=Math.max(save.best,p.score);Y8.score(p.score)}
 if(m==='daily'){
  const old=save.daily[dailyDay];if(!old||p.score>old.score){save.daily[dailyDay]={score:p.score,replay:dailyChanges};for(let d of Object.keys(save.daily).sort().slice(0,-7))delete save.daily[d];}
  persist();panel('Daily complete!',p.score+' points · '+s.waves+' waves · Best '+save.daily[dailyDay].score);let notice=document.createElement('p');notice.className='full';notice.textContent='Submitting verified replay…';$('grid').append(notice);if(url==='null')notice.textContent='Saved locally';else fetch(url+'/daily',{method:'POST',body:JSON.stringify({day:dailyDay,id:save.guest,replay:dailyChanges})}).then(r=>{if(!r.ok)throw Error();return r.json()}).then(d=>{let pos=d.rows.findIndex(x=>x.id===save.guest);notice.textContent=pos>=0?'Daily rank #'+(pos+1):'Replay accepted'}).catch(()=>notice.textContent='Saved locally · leaderboard unavailable');btn('Try again',()=>start('daily'),'full gold');btn('Daily leaderboard',dailyMenu,'full blue');btn('Menu',home,'full');return;
 }
 let coins=Math.floor(p.score/3)+(won?15:0);save.coins+=coins;persist();if(win)audioFX.win();
 panel(team?(win?'Team victory!':'Team wiped out'):duel?(s.winner?(m==='versus'?'P'+s.winner+' wins':win?'You win!':'Rival wins'):'Draw'):won?'Stage cleared!':'Run complete',(team?s.players.reduce((n,q)=>n+q.score,0)+' team points':duel?s.players.map(q=>q.score).join(' — '):p.score+' points')+' · '+coins+' coins · Tallest stack '+p.biggest);
 if(won&&s.stage<20)btn('Next stage',()=>{save.stage=s.stage+1;persist();start(m)},'full blue');
 if(source){btn('Rematch',()=>{wantsRematch=true;send();let b=$('rematch');b.textContent='Waiting for other player…';b.disabled=true},'full gold').id='rematch';btn('New room',()=>online(onlineMode),'full blue');}
 else {let series=duel&&Math.max(...s.wins)<2;btn(series?'Next round · '+s.wins.join(' – '):'Play again',()=>start(m,series?s.wins:[0,0]),'full gold');}
 btn('Menu',home,'full');
}
function input(second=false){let [left,right,jump,slide]=(second?['ArrowLeft','ArrowRight','ArrowUp','ArrowDown']:['KeyA','KeyD','KeyW','KeyS']).map(k=>!!keys[k]);return {left,right,jump,slide}}
const url=CONFIG.SERVER||location.origin
function send(){if(key)fetch(url+'/input',{method:'POST',body:JSON.stringify({key,seq:++seq,pause:paused,rematch:wantsRematch,...input()})}).catch(()=>{})}
setInterval(send,450)
function online(mode='online'){disconnect();s=null;paused=false;onlineMode=mode;panel(mode==='coop'?'Online co-op':'Online duel','Both players use WASD or touch. The host chooses the arena.')
 btn('Quick match',()=>join('quick'),'blue');btn('Host room',()=>join('host'),'gold')
 let field=document.createElement('input');field.placeholder='Room code';field.maxLength=6;$('grid').append(field)
 btn('Join room',()=>{let code=field.value.trim().toUpperCase();if(/^[A-F0-9]{6}$/.test(code))join('join',code);else field.placeholder='6 digits A–F, 0–9'})
 btn('Back',multiMenu,'full')}
function failed(msg){disconnect();s=null;paused=false;panel('Duel ended',msg);btn('Try again',()=>online(onlineMode));btn('Menu',home)}
function join(kind,code=''){
 if(url==='null')return failed('Start the multiplayer server and open the game from its web address.')
 panel('Connecting…');btn('Cancel',home,'full');audioFX.start()
 const stream=source=new EventSource(url+'/stream?kind='+kind+'&code='+code+'&stage='+save.stage+'&mode='+onlineMode)
 stream.onerror=()=>{if(source===stream)failed('Server unavailable. Check the connection or start server.js.')}
 stream.onmessage=e=>{
 if(source!==stream)return
 const data=JSON.parse(e.data)
 if(data.why)return failed(data.why)
 if(data.key){me=data.id;key=data.key;lastEvent=0;send();panel(kind==='host'?'Room '+data.code:'Waiting for a rival',kind==='host'?'Give this code to your friend.':'The match starts when both players are connected.');btn('Cancel',home,'full');return}
 if(!s||round!==data.round){round=data.round;lastEvent=0;shownResult=false;wantsRematch=false;paused=false;hide();}s=data.game;onlineMode=s.mode;remote=data.paused;count=data.count;effects();if(s.phase==='results'&&data.rematches?.[2-me]&&!wantsRematch&&$('rematch'))$('rematch').textContent='Opponent ready · Rematch!';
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
function sizeCanvas(){const canvas=C.canvas,box=canvas.getBoundingClientRect(),cap=matchMedia('(any-pointer:coarse)').matches?1280:1920,w=Math.max(480,Math.min(cap,Math.round(box.width*Math.min(2,devicePixelRatio||1))));if(canvas.width!==w){canvas.width=w;canvas.height=Math.round(w*9/16)}}
onblur=blurGame;document.onvisibilitychange=()=>{if(document.hidden)blurGame()};onresize=()=>{sizeCanvas();if(matchMedia('(pointer:coarse) and (orientation:portrait)').matches)blurGame()}
function frame(t){
 let d=Math.min(.1,(t-last)/1000);last=t
 if(s&&!paused&&!source&&s.phase!=='results'){acc+=d;while(acc>=E.DT&&s.phase!=='results'){const a=input();if(s.mode==='daily'){let m=Daily.mask(a);if(m!==dailyMask){dailyChanges.push([dailyTick,m]);dailyMask=m;}dailyTick++}E.step(s,[a,input(true)]);acc-=E.DT}effects()}
 C.setTransform(C.canvas.width/960,0,0,C.canvas.height/540,0,0)
 if(s){scene(s,s.time,save.hat,me,dailyGhost);if(remote||count)label(remote?'MATCH PAUSED':count,480,218,36,white,7)}
 else cover(stages[save.stage-1],t/1000,save.hat)
 requestAnimationFrame(frame)
}
if(!CONFIG.APP_ID.startsWith('YOUR_')&&!CONFIG.GAME_ID.startsWith('YOUR_')){let sdk=document.createElement('script');sdk.src='https://cdn.y8.com/minimal-sdk/2-0/y8.min.js';document.head.append(sdk)}
sizeCanvas();home();requestAnimationFrame(frame)
