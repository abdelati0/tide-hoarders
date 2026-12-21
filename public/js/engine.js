/* Shared deterministic, fixed-step game simulation. The multiplayer server owns this state. */
(function(root){
'use strict';
const W=typeof module!=='undefined'?require('./worlds'):root.World;
const DT=1/60, WIDTH=960, H=540, clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const FISH=[{name:'Sardine',points:1,weight:1,color:'#91cfec'},{name:'Mackerel',points:3,weight:2,color:'#5a92dc'},{name:'Boot',points:0,weight:3,color:'#ac835d'},{name:'Golden fish',points:10,weight:4,color:'#ffd556'},{name:'Crystal fish',points:5,weight:2,color:'#dc99ff'}];
const POWER=['shield','magnet','boost'];
const zero=()=>({left:false,right:false,jump:false,slide:false});
function rng(s){s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0;return s.seed/4294967296}
function random(s,a,b){return a+rng(s)*(b-a)}
function event(s,type,x,y,value=0,player=0){s.events.push({id:++s.eventId,type,x,y,value,player,t:s.time});if(s.events.length>35)s.events.shift()}
function player(id,ai=false,upgrade={}){return {id,ai,x:id===1?70:890,y:272,vx:0,vy:0,face:id===1?1:-1,ground:'home'+id,coyote:.08,buffer:0,jumpHeld:false,slideHeld:false,slide:0,cd:0,immune:0,respawn:0,stack:[],angle:0,av:0,score:0,lives:3,banks:0,combo:0,biggest:0,spilled:0,bumps:0,close:0,wipeouts:0,shield:(upgrade.shield||0)*3,magnet:(upgrade.magnet||0)*3,boost:0,speed:upgrade.speed||0,aiT:0,aiInput:zero(),waveClose:0}}
function create(opt={}){
 let stage=W.stages[clamp((opt.stage||1)-1,0,W.stages.length-1)],mode=opt.mode||'campaign',versus=['versus','solo','online'].includes(mode),s={mode,stage:stage.id,difficulty:opt.difficulty||'Penguin',seed:(opt.seed??Date.now())>>>0,time:0,remaining:90,phase:'playing',winner:0,reason:'',round:opt.round||1,wins:opt.wins||[0,0],players:[player(1,false,mode==='campaign'?opt.upgrades:{})],platforms:W.platforms(stage),items:[],powers:[],hazards:[],boss:null,bossDown:!stage.boss||mode!=='campaign',waves:0,tide:{phase:'idle',timer:stage.interval-stage.warning,initial:stage.interval-stage.warning,side:1,age:0},spawn:.1,powerTimer:8,hazardTimer:5,eventTimer:13,eventName:'',eventLeft:0,eventId:0,events:[],nextId:1};
 if(versus)s.players.push(player(2,mode==='solo'));for(let i=0;i<8;i++)spawn(s,false);return s;
}
function stageOf(s){return W.stages[s.stage-1]}
function isVersus(s){return s.players.length===2}
function mult(p){const n=p.stack.filter(i=>FISH[i].points>0).length;return n>=7?2:n>=4?1.5:1}
function carried(p){return Math.ceil(p.stack.reduce((a,i)=>a+FISH[i].points,0)*mult(p))}
function inHome(p){return p.ground==='home'+p.id&&(p.id===1?p.x<=90:p.x>=870)}
function spawn(s,gold=false,explicitX=null){if(s.items.length>=32)return;let pl=s.platforms[0];let ledges=s.platforms.filter(p=>p.id!=='ground'&&!p.id.startsWith('home'));if(!gold&&explicitX===null&&rng(s)<.32)pl=ledges[Math.floor(rng(s)*ledges.length)];
 let r=rng(s),type=gold?3:r<.10?2:r<.15+stageOf(s).richness*.15?4:r<.15+stageOf(s).richness?1:0;
 s.items.push({id:s.nextId++,type,x:explicitX===null?random(s,pl.x+18,pl.x+pl.w-18):explicitX,y:pl.y-12,platform:pl.id,offset:0,vx:0,vy:0,loose:false,age:0});let q=s.items.at(-1);q.offset=q.x-pl.x;
}
function spill(s,p,n){n=Math.min(p.stack.length,Math.max(0,n));if(!n)return;p.combo=0;p.spilled+=n;for(let i=0;i<n;i++){let type=p.stack.pop();if(s.items.length<32)s.items.push({id:s.nextId++,type,x:p.x,y:p.y-15-i*8,vx:random(s,-135,135),vy:random(s,-260,-90),loose:true,age:0,platform:null})}p.angle=p.av=0;event(s,'spill',p.x,p.y,n,p.id)}
function bank(s,p){let pts=carried(p);if(!p.stack.length)return;const n=p.stack.length,gold=p.stack.includes(3);if(isVersus(s)&&s.remaining<=20)pts*=2;p.stack=[];p.angle=p.av=0;if(!pts)return;p.combo++;p.banks++;if(p.combo%3===0){pts+=5;event(s,'combo',p.x,p.y-30,5,p.id)}p.score+=pts;event(s,'bank',p.x,p.y-35,pts,p.id);if(n>=7)event(s,'greedy',p.x,p.y-70,n,p.id);if(gold)event(s,'gold',p.x,p.y-55,10,p.id);if(s.phase==='overtime')finish(s,p.id,'sudden death')}
function finish(s,winner,reason){if(s.phase==='results')return;s.phase='results';s.winner=winner;s.reason=reason;if(isVersus(s)&&winner)s.wins[winner-1]++;event(s,'finish',480,180,winner)}
function wipe(s,p){p.wipeouts++;p.spilled+=p.stack.length;p.stack=[];p.combo=0;p.angle=p.av=0;p.vx=p.vy=0;p.respawn=1.5;event(s,'splash',p.x,410,0,p.id);if(!isVersus(s)&&--p.lives<=0)finish(s,0,'out of lives')}
function hazardHit(s,p,x){if(p.immune>0||p.shield>0||inHome(p))return;spill(s,p,Math.ceil(p.stack.length/2));p.vx=(p.x<x?-1:1)*210;p.immune=1.25;event(s,'bonk',p.x,p.y,0,p.id)}
function ai(s,p,dt){p.aiT-=dt;if(p.aiT>0)return p.aiInput;let diff={Chick:[.33,8],Penguin:[.16,11],Emperor:[.08,15]}[s.difficulty]||[.16,11];p.aiT=diff[0];let feet=p.y+48, home=890, target=null, jump=false, slide=false;
 const ledges=s.platforms.filter(pl=>pl.id!=='ground'&&!pl.id.startsWith('home')&&pl.y>=feet-78&&pl.y<=feet-10);
 const choose=(arr,x)=>arr.sort((a,b)=>Math.abs(a.x+a.w/2-x)-Math.abs(b.x+b.w/2-x))[0];
 if(s.tide.phase==='warning'||s.tide.phase==='strike'){if(feet>400){let pl=choose(ledges,p.x);target=pl?clamp(p.x,pl.x+12,pl.x+pl.w-12):670;jump=Math.abs(target-p.x)<100;}else target=p.x}
 else if(p.stack.length&&(carried(p)>=diff[1]||p.stack.length>=9||s.remaining<14||s.phase==='overtime')){
 if(feet<=322){target=home;if(feet<320&&p.x<790)jump=false;}
 else if(feet>390){let pl=choose(ledges,770);target=pl?pl.x+pl.w-20:710;jump=Math.abs(target-p.x)<100;}
 else {target=home;jump=p.x>660;}}
 else if(s.players[0].stack.length>=4&&Math.abs(p.x-s.players[0].x)<110&&Math.abs(p.y-s.players[0].y)<35&&p.cd<=0){target=s.players[0].x;slide=true}
 else {let list=s.items.filter(q=>FISH[q.type].points>0).sort((a,b)=>FISH[b.type].points/(60+Math.abs(b.x-p.x)+2.5*Math.abs(b.y-feet))-FISH[a.type].points/(60+Math.abs(a.x-p.x)+2.5*Math.abs(a.y-feet)));if(list.length){target=list[0].x;jump=list[0].y<feet-48&&Math.abs(target-p.x)<105;}else target=480;}
 let dir=Math.abs(target-p.x)>8?Math.sign(target-p.x):0;p.aiInput={left:dir<0,right:dir>0,jump,slide};return p.aiInput}
function updatePlayer(s,p,input,dt){
 if(p.respawn>0){p.respawn=Math.max(0,p.respawn-dt);if(p.respawn===0){p.x=p.id===1?70:890;p.y=272;p.ground='home'+p.id;p.immune=1.5;p.jumpHeld=false;p.slideHeld=false}return}
 for(const k of ['shield','magnet','boost','cd','immune','slide'])p[k]=Math.max(0,p[k]-dt);
 const st=stageOf(s),feet0=p.y+48,oldV=p.vx,dir=(input.right?1:0)-(input.left?1:0),weight=p.stack.reduce((a,i)=>a+FISH[i].weight,0);
 const max=260*Math.max(.56,1-.028*weight)*(p.boost>0?1.35:1)*(1+.045*p.speed);
 if(dir){p.face=dir;p.vx+=(dir*max-p.vx)*Math.min(1,dt*11)}else p.vx*=Math.pow(st.grip,dt*60);
 if(p.ground===null)p.vx+=Math.sin(s.time*.75)*st.wind*dt;
 const wasGround=p.ground!==null, ground=s.platforms.find(q=>q.id===p.ground);if(ground)p.x+=ground.x-ground.prevX;
 if(input.jump&&(!p.jumpHeld||p.ai&&wasGround))p.buffer=.10;else p.buffer=Math.max(0,p.buffer-dt);p.jumpHeld=!!input.jump;
 p.coyote=wasGround?.08:Math.max(0,p.coyote-dt);
 if(p.buffer>0&&p.coyote>0){p.vy=-535*Math.max(.88,1-.013*weight);p.ground=null;p.coyote=p.buffer=0;event(s,'jump',p.x,p.y+48,0,p.id)}
 if(input.slide&&(!p.slideHeld||p.ai)&&p.cd<=0){p.slide=.34;p.cd=1.15;event(s,'slide',p.x,p.y+48,0,p.id)}p.slideHeld=!!input.slide;
 if(p.slide>0)p.vx=p.face*435;
 p.vx=clamp(p.vx,-480,480);p.vy+=1400*dt;p.x=clamp(p.x+p.vx*dt,18,942);p.y+=p.vy*dt;p.ground=null;
 if(p.vy>=0){const land=s.platforms.filter(q=>feet0<=q.y+3&&p.y+48>=q.y&&p.x+16>q.x&&p.x-16<q.x+q.w).sort((a,b)=>a.y-b.y)[0];if(land){p.y=land.y-48;p.vy=0;p.ground=land.id;if(!wasGround)p.av+=random(s,-.12,.12)}}
 p.av+=-(p.vx-oldV)*.005*(1+.1*p.stack.length);p.av+=(-60*p.angle-6*p.av)*dt;p.angle+=p.av*dt;
 if(p.stack.length&&Math.abs(p.angle)>Math.max(.31,.68-.024*p.stack.length))spill(s,p,Math.min(3,p.stack.length));
 if(inHome(p))bank(s,p);
 let arrival=(s.tide.side===1?p.x:960-p.x)/700;
 if(s.tide.phase==='strike'&&p.y+48>400&&s.tide.age>=arrival&&p.shield<=0)wipe(s,p);
 else if(s.tide.phase==='strike'&&feet0>400&&p.y+48<=400&&arrival-s.tide.age>=0&&arrival-s.tide.age<.3&&p.waveClose!==s.waves){p.waveClose=s.waves;p.score+=2;p.close++;event(s,'close',p.x,p.y,2,p.id)}
}
function updateTide(s,dt){let t=s.tide,st=stageOf(s);t.timer-=dt;if(t.phase==='idle'&&t.timer<=0){t.phase='warning';t.timer=Math.max(2.4,st.warning-(s.mode==='survival'?s.waves*.09:0));t.initial=t.timer;t.side=rng(s)<.5?1:-1;event(s,'warning',480,400);spawn(s,true,480);for(let i=0;i<4;i++)spawn(s,false,140+i*220)}
 else if(t.phase==='warning'&&t.timer<=0){t.phase='strike';t.age=0;t.timer=960/700+1.05;t.initial=t.timer;s.waves++;event(s,'wave',480,400)}
 else if(t.phase==='strike'){t.age+=dt;if(t.timer<=0){t.phase='drain';t.timer=.55;t.initial=.55}}
 else if(t.phase==='drain'&&t.timer<=0){t.phase='idle';let interval=s.mode==='survival'?Math.max(9,st.interval-s.waves*.7):isVersus(s)&&s.remaining<20?8:st.interval;t.timer=Math.max(.6,interval-st.warning-3);t.initial=t.timer;}}
function bossLogic(s,dt){let st=stageOf(s);if(s.mode!=='campaign'||s.bossDown)return;if(!s.boss&&s.waves>=Math.max(1,st.waves-1)){s.boss={x:480,y:420,hp:st.boss,max:st.boss,dir:1,cd:0,phase:'patrol',timer:3};event(s,'boss',480,160,st.boss)}let b=s.boss;if(!b)return;b.cd=Math.max(0,b.cd-dt);b.timer-=dt;if(b.timer<=0){b.phase=b.phase==='patrol'?'warning':b.phase==='warning'?'charge':'patrol';b.timer=b.phase==='warning'?.65:b.phase==='charge'?1.25:3;}if(b.phase!=='warning')b.x+=b.dir*(b.phase==='charge'?270:85+s.stage*3)*dt;if(b.x<42||b.x>918){b.x=clamp(b.x,42,918);b.dir*=-1}
 let p=s.players[0];if(p.respawn<=0&&Math.abs(p.x-b.x)<48&&Math.abs(p.y+24-b.y)<35&&b.cd<=0){b.cd=.75;if(p.slide>0){b.hp--;event(s,'bossHit',b.x,b.y,1);if(b.hp<=0){s.boss=null;s.bossDown=true;p.score+=12;event(s,'bossWin',480,180,12)}}else hazardHit(s,p,b.x)}}
function updateHazards(s,dt){let st=stageOf(s);s.hazardTimer-=dt;if(st.hazard&&s.hazardTimer<=0){s.hazardTimer=Math.max(2.8,6-s.stage*.12);let falling=st.hazard===1||st.hazard===3&&rng(s)<.5;s.hazards.push(falling?{id:s.nextId++,kind:'ice',x:random(s,185,775),y:110,t:1.15,vy:0,life:4}:{id:s.nextId++,kind:'orb',x:rng(s)<.5?-25:985,y:428,t:0,vx:0,life:7});let h=s.hazards.at(-1);if(h.kind==='orb')h.vx=h.x<0?150+s.stage*4:-150-s.stage*4;}
 for(let i=s.hazards.length-1;i>=0;i--){let h=s.hazards[i];h.life-=dt;h.t-=dt;if(h.kind==='ice'&&h.t<=0){h.vy+=650*dt;h.y+=h.vy*dt}else if(h.kind==='orb')h.x+=h.vx*dt;if(h.life<=0||h.y>480||h.x<-60||h.x>1020){s.hazards.splice(i,1);continue}
 if(h.t<=0)for(let p of s.players)if(p.respawn<=0&&Math.hypot(p.x-h.x,p.y+24-h.y)<31)hazardHit(s,p,h.x);}}
function updateItems(s,dt){s.spawn-=dt;if(s.spawn<=0){s.spawn=s.eventName==='Fish Frenzy'&&s.eventLeft>0?.37:.77;if(s.items.length<12)spawn(s,s.eventName==='Gold Rush'&&s.eventLeft>0&&rng(s)<.12)}
 for(let i=s.items.length-1;i>=0;i--){let q=s.items[i];q.age+=dt;let pl=s.platforms.find(p=>p.id===q.platform);
 if(q.loose){let old=q.y;q.vy+=800*dt;q.x=clamp(q.x+q.vx*dt,10,950);q.y+=q.vy*dt;let hit=s.platforms.filter(v=>old<=v.y-9&&q.y>=v.y-9&&q.x>v.x&&q.x<v.x+v.w).sort((a,b)=>a.y-b.y)[0];if(hit){q.y=hit.y-9;q.vy=0;q.vx=0;q.loose=false;q.platform=hit.id;q.offset=q.x-hit.x}}
 else if(pl){q.x=pl.x+q.offset;q.y=pl.y-12}
 if(q.y>555||(s.tide.phase==='strike'&&q.y>400&&s.tide.age>=(s.tide.side===1?q.x:960-q.x)/700)){s.items.splice(i,1);continue}
 for(let p of s.players){if(p.respawn>0||p.stack.length>=12)continue;let d=Math.hypot(p.x-q.x,p.y+25-q.y);if(p.magnet>0&&d<110&&d>20){q.platform=null;q.loose=false;q.x+=(p.x-q.x)*dt*6;q.y+=(p.y+25-q.y)*dt*6;d=Math.hypot(p.x-q.x,p.y+25-q.y)}
 if(d<29&&(!q.loose||q.age>.5)){p.stack.push(q.type);p.biggest=Math.max(p.biggest,p.stack.length);event(s,'pickup',q.x,q.y,q.type,p.id);s.items.splice(i,1);break;}}}
 s.powerTimer-=dt;if(s.powerTimer<=0){s.powerTimer=11;s.powers.push({id:s.nextId++,x:random(s,190,770),y:423,type:POWER[Math.floor(rng(s)*3)],life:12});}
 for(let i=s.powers.length-1;i>=0;i--){let q=s.powers[i];q.life-=dt;if(q.life<=0){s.powers.splice(i,1);continue}for(let p of s.players){if(p.respawn<=0&&Math.hypot(p.x-q.x,p.y+24-q.y)<32){p[q.type]=q.type==='shield'?8:7;event(s,'power',q.x,q.y,q.type,p.id);s.powers.splice(i,1);break}}}
}
function step(s,inputs=[zero(),zero()],dt=DT){
 if(s.phase==='results')return; s.time+=dt;
 if(isVersus(s)&&s.phase==='playing'){s.remaining=Math.max(0,s.remaining-dt);if(s.remaining<=0){if(s.players[0].score===s.players[1].score){s.phase='overtime';event(s,'overtime',480,180)}else return finish(s,s.players[0].score>s.players[1].score?1:2,'time up')}}
 if(isVersus(s)&&s.phase==='overtime'&&s.time>=120)return finish(s,0,'draw');
 for(let pl of s.platforms){pl.prevX=pl.x;if(pl.move)pl.x=pl.baseX+Math.sin(s.time*.65+pl.baseX)*pl.move}
 updateTide(s,dt);s.eventTimer-=dt;s.eventLeft=Math.max(0,s.eventLeft-dt);if(s.eventTimer<=0){s.eventTimer=17+random(s,0,6);s.eventLeft=6;s.eventName=['Fish Frenzy','Gold Rush','Power Surge'][Math.floor(rng(s)*3)];event(s,'festival',480,130,s.eventName);if(s.eventName==='Power Surge')s.powerTimer=0;else for(let i=0;i<5;i++)spawn(s,s.eventName==='Gold Rush'&&i<2,random(s,100,860));}
 for(let i=0;i<s.players.length;i++){let p=s.players[i];updatePlayer(s,p,p.ai?ai(s,p,dt):(inputs[i]||zero()),dt);if(s.phase==='results')return}
 if(isVersus(s)){for(let p of s.players){let other=s.players[2-p.id];if(p.respawn<=0&&other.respawn<=0&&p.slide>0&&other.immune<=0&&other.shield<=0&&!inHome(other)&&Math.abs(other.x-p.x)<37&&Math.abs(other.y-p.y)<35){hazardHit(s,other,p.x);p.bumps++;event(s,'hit',other.x,other.y,0,p.id)}}}
 updateItems(s,dt);updateHazards(s,dt);bossLogic(s,dt);
 if(s.mode==='campaign'&&s.players[0].score>=stageOf(s).goal&&s.waves>=stageOf(s).waves&&s.bossDown)finish(s,1,'stage cleared');
}
const Engine={DT,FISH,create,step,carried,mult,zero,finish,stageOf,isVersus,clamp};if(typeof module!=='undefined')module.exports=Engine;else root.Engine=Engine;
})(typeof globalThis!=='undefined'?globalThis:this);
