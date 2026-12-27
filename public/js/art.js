const C=document.querySelector('canvas').getContext('2d'),ink='#122e4a',white='#f9ffff',gold='#ffcf53',colors=['#ff7339','#c378ff']
function fill(f,l=0){C.fillStyle=f;C.fill();if(l){C.lineWidth=l;C.strokeStyle=ink;C.stroke()}}
function rect(x,y,w,h,f,r=0,l=0){C.beginPath();C.roundRect(x,y,w,h,r);fill(f,l)}
function oval(x,y,a,b,f,l=0,rot=0){C.beginPath();C.ellipse(x,y,a,b,rot,0,7);fill(f,l)}
function poly(f,...v){C.beginPath();for(let i=0;i<v.length;i+=2)C.lineTo(v[i],v[i+1]);C.closePath();fill(f)}
function label(t,x,y,size,f=ink,stroke=0){C.font='1000 '+size+'px system-ui';C.textAlign='center';C.lineJoin='round';if(stroke){C.lineWidth=stroke;C.strokeStyle=ink;C.strokeText(t,x,y)}C.fillStyle=f;C.fillText(t,x,y)}
const backdrops=new Map(),atlases={};
const worldArt={0:['a',0,0,2],1:['a',1,0,2],2:['a',0,1,2],4:['a',1,1,2],
 3:['b',0,0,3],5:['b',1,0,3],6:['b',0,1,3],7:['b',1,1,3],8:['b',0,2,3],9:['b',1,2,3]};
for(const key of ['a','b']){const img=new Image();img.onload=()=>{atlases[key]=img;backdrops.clear()};img.src='assets/worlds-'+key+'.webp'}

function makeBackdrop(st){
 const canvas=document.createElement('canvas');canvas.width=960;canvas.height=540;const g=canvas.getContext('2d');
 const [,a,b,ice,mtn,sea,light,k]=st.theme;
 const tile=worldArt[st.biome],img=tile&&atlases[tile[0]];
 if(img){const tw=img.naturalWidth/2,th=img.naturalHeight/tile[3];g.drawImage(img,tile[1]*tw+1,tile[2]*th+1,tw-2,th-2,0,0,960,540);
  // A translucent edge treatment gives the foreground sprites separation.
  const sheen=g.createLinearGradient(0,0,0,540);sheen.addColorStop(0,'#06152b12');sheen.addColorStop(.55,'#08213a04');sheen.addColorStop(.82,'#061b3b32');sheen.addColorStop(1,'#06142d6b');g.fillStyle=sheen;g.fillRect(0,0,960,540);return canvas;
 }

 let seed=12345+st.biome*999;const rand=()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296;
 const shape=(color,pts)=>{g.fillStyle=color;g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill()};
 const ell=(x,y,a,b,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,0,0,Math.PI*2);g.fill()};
 let grad=g.createLinearGradient(0,0,0,445);grad.addColorStop(0,a);grad.addColorStop(.65,b);grad.addColorStop(1,light);g.fillStyle=grad;g.fillRect(0,0,960,540);
 const night=['aurora','cave','ruins','reef','crystal','crown'].includes(k);
 if(night){for(let i=0;i<150;i++){let x=rand()*960,y=rand()*260,r=.4+rand()*1.7;ell(x,y,r,r,'#ffffff'+(i%4===0?'d9':'60'));if(i%17===0){g.fillStyle='#ffffff44';g.fillRect(x-5,y-.5,10,1);g.fillRect(x-.5,y-5,1,10)}}}
 let glow=g.createRadialGradient(170,118,10,170,118,155);glow.addColorStop(0,light+'e8');glow.addColorStop(1,light+'00');g.fillStyle=glow;g.fillRect(0,0,345,290);ell(170,118,53,53,light);ell(157,106,37,36,'#ffffff30');
 for(let layer=0;layer<3;layer++){
  const base=295+layer*27;
  for(let i=-1;i<8;i++){
   let x=i*165+layer*34,top=base-(100+rand()*101)*(1-layer*.13),w=110+rand()*102;
   shape(layer===0?mtn+'80':layer===1?mtn:mtn+'ed',[[x-w,base+60],[x-w*.57,base-10],[x,top],[x+w*.43,top+45],[x+w,base+60]]);
   shape('#152a4540',[[x,top],[x+w*.43,top+45],[x+w,base+60],[x+15,base+60],[x+38,top+75]]);
   shape(ice+'cf',[[x-w*.32,top+55],[x,top],[x+w*.43,top+45],[x+24,top+52],[x+8,top+36],[x-9,top+59],[x-17,top+44]]);
  }
 }
 if(k==='forest')for(let i=0;i<35;i++){let x=rand()*960,y=312+rand()*55,h=30+rand()*75,w=h*.33;g.fillStyle='#284e58';g.fillRect(x-3,y-h*.3,6,h*.35);for(let n=0;n<3;n++)shape(n===0?'#2f7172':'#24565d',[[x-w*(1-n*.17),y-n*h*.23],[x,y-h*(.48+n*.25)],[x+w*(1-n*.17),y-n*h*.23]]);shape('#d5f4e799',[[x-w*.58,y-h*.5],[x,y-h*.95],[x+w*.58,y-h*.5],[x,y-h*.57]])}
 if(k==='ruins'||k==='crown')for(let i=0;i<11;i++){let x=i*95+rand()*20,h=52+rand()*132,y=355-h;g.fillStyle=mtn;g.fillRect(x,y,52,h);g.fillStyle='#13274150';g.fillRect(x+39,y,13,h);for(let j=0;j<4;j++){g.fillStyle=mtn;g.fillRect(x+j*14,y-11,9,15)}g.fillStyle=light+'99';g.beginPath();g.roundRect(x+17,y+25,16,30,[8,8,1,1]);g.fill();for(let j=0;j<h/17;j++){g.fillStyle='#ffffff15';g.fillRect(x+2,y+j*17,48,1)}}
 if(['cave','reef','crystal'].includes(k))for(let i=0;i<34;i++){let x=rand()*960,y=363+rand()*10,h=30+rand()*150,w=h*.22;shape(light+'c0',[[x-w,y],[x-w*.55,y-h*.65],[x+4,y-h],[x+w,y-h*.5],[x+w*.7,y]]);shape('#ffffff66',[[x+4,y-h],[x+w,y-h*.5],[x+w*.7,y],[x+1,y-h*.2]]);shape('#20365755',[[x-w,y],[x+1,y-h*.2],[x+4,y-h]])}
 if(k==='cave')for(let i=0;i<18;i++){let x=i*60,h=40+rand()*100;shape('#263451ba',[[x-35,0],[x+31,0],[x+9,h],[x-12,h*.6]]);shape(ice+'55',[[x,0],[x+31,0],[x+9,h]])}
 if(k==='volcano'){let lava=g.createLinearGradient(0,130,0,355);lava.addColorStop(0,'#ffd47a');lava.addColorStop(.55,'#f96546');lava.addColorStop(1,'#ab344f');shape(lava,[[740,150],[751,166],[743,190],[786,253],[774,280],[842,354],[808,354],[754,281],[766,253],[728,190],[741,166]])}
 if(k==='dunes')for(let i=0;i<12;i++)ell(i*100,365+rand()*22,135,25+rand()*45,i%2?'#e6aa61':'#f7cd88');
 let water=g.createLinearGradient(0,350,0,540);water.addColorStop(0,sea);water.addColorStop(1,'#0c2c51');g.fillStyle=water;g.fillRect(0,355,960,185);
 for(let i=0;i<120;i++){let x=rand()*960,y=357+rand()*183;ell(x,y,2+rand()*24,.5+rand()*1.8,i%3===0?'#ffffff45':'#c1f8ff18')}
 return canvas;
}
function sky(st,t){
 let bg=backdrops.get(st.biome);if(!bg){bg=makeBackdrop(st);backdrops.set(st.biome,bg);if(backdrops.size>4)backdrops.delete(backdrops.keys().next().value)}
 C.drawImage(bg,0,0);
 const k=st.theme[6],light=st.theme[5],high=!save.low;
 if(!atlases[worldArt[st.biome]?.[0]]&&(k==='aurora'||k==='crown'||k==='crystal')&&high){
  for(let j=0;j<3;j++){let grad=C.createLinearGradient(0,22+j*15,0,220);grad.addColorStop(0,'#5dffd800');grad.addColorStop(.45,j===1?'#b18cff75':'#5dffd876');grad.addColorStop(1,'#5dffd800');C.beginPath();C.moveTo(-20,10);for(let x=-20;x<=990;x+=22)C.lineTo(x,79+j*23+28*Math.sin(x*.012+t*.6+j));for(let x=990;x>=-20;x-=22)C.lineTo(x,170+j*10+44*Math.sin(x*.009+t*.5+j));C.closePath();C.fillStyle=grad;C.fill()}
 }
 for(let i=0;i<(high?42:13);i++){let x=(i*173+t*(5+i%9))%960,y=(i*89+t*(9+i%6))%540,r=1+i%3*.55;oval(x,y,r,r,k==='volcano'?'#ffcc7c99':'#ffffff95')}
 for(let i=0;i<(high?24:10);i++){let x=(i*137+t*17)%1020-60,y=360+i*37%173;rect(x,y,14+i%5*10,2,'#d1faff66',1)}
}
function floe(p,st){let {x,y,w}=p,h=p.id==='ground'?55:23,gr=C.createLinearGradient(0,y-4,0,y+h);gr.addColorStop(0,white);gr.addColorStop(.28,st.theme[3]);gr.addColorStop(1,'#285b83');rect(x,y,w,h,gr,8,2);
 for(let i=9;i<w-12;i+=31){poly('#1d62943a',x+i,y+9,x+i+12,y+h-2,x+i+24,y+9);if(!save.low)poly('#ffffff66',x+i+7,y+8,x+i+16,y+14,x+i+20,y+7)}
 rect(x,y-3,w,9,'#f4fdff',6,1.7);rect(x+3,y+2,Math.max(2,w-6),3,'#b6ecfa',2);
 if(!save.low){for(let i=21;i<w-15;i+=54){let j=(i*7)%9;poly('#a7e8fc88',x+i,y+7,x+i+10,y+7,x+i+5,y+17+j)}}
}
function bird(x,y,id,t,scale=1,hat=0,slide=false,face=1){
 C.save();C.translate(x,y);C.scale(scale*face,scale);C.rotate(Math.sin(t*5)*.045);if(slide){C.translate(0,7);C.scale(1.45,.64)}
 const col=colors[id-1];for(let i of [-1,1]){oval(10*i,21,9,4,gold,2);oval(16*i,4,6,12,ink,0,-i*.55)}
 let body=C.createRadialGradient(-7,-10,3,0,0,24);body.addColorStop(0,'#5b718c');body.addColorStop(.58,'#253d58');body.addColorStop(1,'#0a1c32');oval(0,0,19,23,body,2);let belly=C.createLinearGradient(0,-8,0,22);belly.addColorStop(0,'#ffffff');belly.addColorStop(1,'#bde5f0');oval(1,6,15,15,belly);for(let i of [-1,1]){oval(i*7,-6,8,9,white);oval(i*7+2,-6,2.8,t%4<.12?.6:3.8,ink);if(t%4>=.12)oval(i*7+1,-8,1.1,1.1,white);oval(i*11,0,3,1.7,'#ffb9ab')}
 poly('#ff9b31',-4,-2,7,-2,2,3);rect(-17,4,34,5,col,3,1);rect(-16,6,6,11,col,2,1);rect(-16,5,31,1.5,'#ffffff88',1);for(let j=0;j<3;j++)rect(-15+j*2,15,1,2,'#ffefad',.5)
 if(id===2||hat){let f=[col,'#e53d52','#49cdab',gold,'#649cff','#f99b4a','#99e6ff','#fe8fbd','#c0ee66'][hat];oval(0,-18,16,9,f,1.6);rect(-18,-19,36,6,f,3,1.6);oval(0,-28,5,5,white,1.5)}
 C.restore()
}
function fish(x,y,i,z=1){
 C.save();C.translate(x,y);C.scale(z,z);let f=Engine.FISH[i].color
 if(i===2){rect(-8,-8,10,15,f,2,2);rect(-8,1,20,7,f,3,2)}else{
 if(i>=3)oval(0,0,18,14,'#fff8bd66')
 poly(ink,-8,0,-19,-8,-19,8);poly(f,-10,0,-17,-5,-17,5);let shine=C.createLinearGradient(0,-7,0,8);shine.addColorStop(0,'#ffffff');shine.addColorStop(.4,f);shine.addColorStop(1,i>=3?'#ac681d':'#53728b');oval(0,0,12,6.6,shine,2);if(!save.low)for(let j=-5;j<5;j+=4)oval(j,0,1.3,3,'#ffffff55');oval(1,3,7,2,'#ffffff87');oval(6,-1,2,2,ink);poly(f,-5,0,-1,-10,4,-5)}
 C.restore()
}
function scene(s,t,hat,me,ghost=[]){
 let st=Engine.stageOf(s),p=s.players[me-1],a=s.tide;sky(st,t)
 for(let i=0;i<s.players.length;i++){let x=s.bankX?.[i]??(i?903:57);let dome=C.createLinearGradient(x-40,267,x+40,320);dome.addColorStop(0,'#ffffff');dome.addColorStop(.6,'#d6f5ff');dome.addColorStop(1,'#719bc0');oval(x,311,48,40,dome,3);for(let row=0;row<3;row++){let yy=282+row*12,ww=29+row*8;rect(x-ww,yy,ww*2,1.5,'#8fbcd444',.5);for(let j=-2;j<=2;j++){let xx=x+j*15+(row%2)*7;if(Math.abs(xx-x)<ww)rect(xx,yy,1.5,10,'#8fbcd444',.5)}}rect(x-54,308,108,12,white,4,2);rect(x-19,289,38,31,colors[i],9,3);rect(x-12,296,24,24,'#152c45',7,1);oval(x+8,305,2,2,gold);label('BANK',x,258,16,white,5)}
 s.platforms.forEach(q=>{if(q.broken){C.globalAlpha=.19;floe(q,st);C.globalAlpha=1;return}floe(q,st);if(q.stress>.18){for(let j=0;j<3;j++)poly('#477ca9',q.x+q.w*(j+1)/4-9,q.y-2,q.x+q.w*(j+1)/4+2,q.y+8,q.x+q.w*(j+1)/4+8,q.y+1);if(q.stress>1)label('CRACKING!',q.x+q.w/2,q.y-18,13,'#ff785f',3)}})
 for(let q of s.items)fish(q.x,q.y-2*Math.sin(t*5+q.id),q.type)
 for(let q of s.powers){oval(q.x,q.y,16,16,'#86f8dd',3);label(q.type[0].toUpperCase(),q.x,q.y+6,16)}
 for(let h of s.hazards){if(h.kind==='vent'){if(h.t>0){rect(h.x-18,435,36,12,'#ff864e',5);label('!',h.x,415,22,'#ff684d',4)}else{rect(h.x-18,330,36,118,'#ff785eaa',8);oval(h.x,391,11,52,'#ffd67699');}}else if(h.t>0){rect(h.x-14,120,28,330,'#ff383832');label('!',h.x,150,30,'#ff684d',4)}else if(h.kind==='ice')poly('#eaffff',h.x-13,h.y-18,h.x+13,h.y-18,h.x,h.y+20);else oval(h.x,h.y,16,16,'#ff6156',3)}
 let b=s.boss;if(b){const pal={seal:'#738fac',yeti:'#b4dbec',warden:'#a18ec4',behemoth:'#d3936e',crown:'#425d8b'},name={seal:'SEAL SENTINEL',yeti:'FROST YETI',warden:'RUINS WARDEN',behemoth:'DUNE BEHEMOTH',crown:'POLAR EMPEROR'};let vulnerable=b.kind==='seal'||b.phase==='recover'||(b.kind==='behemoth'&&b.phase==='patrol');if(!vulnerable)oval(b.x,b.y,49,36,'#9defff57',3);oval(b.x,b.y,39,27,b.phase==='warning'?'#ff8966':pal[b.kind],3);if(b.kind==='yeti'||b.kind==='behemoth'){poly(white,b.x-31,b.y-15,b.x-43,b.y-39,b.x-12,b.y-24);poly(white,b.x+31,b.y-15,b.x+43,b.y-39,b.x+12,b.y-24)}if(b.kind==='crown'||b.kind==='warden')poly(gold,b.x-25,b.y-24,b.x-31,b.y-43,b.x-12,b.y-35,b.x,b.y-51,b.x+12,b.y-35,b.x+31,b.y-43,b.x+25,b.y-24);oval(b.x,b.y+7,22,13,white);label('• ᴥ •',b.x,b.y+3,18);rect(b.x-35,b.y-58,70,7,ink);rect(b.x-35,b.y-58,70*b.hp/b.max,7,'#ff6156');label(name[b.kind]||'BOSS',b.x,b.y-75,13,white,4);label(vulnerable?'SLIDE NOW':b.phase==='warning'?'ATTACK INCOMING':'GUARDED',b.x,b.y-88,12,vulnerable?gold:'#90ebff',3)}
 if(s.mode==='daily'&&ghost.length){let g=ghost[Math.min(ghost.length-1,Math.max(0,Math.floor(t*10)))];if(g&&!g[4]){C.globalAlpha=.34;bird(g[0],g[1]+24,2,t,.9,0,!!g[3],g[2]);C.globalAlpha=1;label('BEST GHOST',g[0],g[1]-9,12,'#d7ffff',3)}}
 for(let q of s.players){
 if(q.respawn>0)continue
 if(q.shield>0)oval(q.x,q.y+24,31,31,'#87feeb88',2)
 C.globalAlpha=q.immune>0&&Math.sin(t*30)>0?.5:1
 if(q.slide>0){for(let j=1;j<=4;j++){C.globalAlpha=.14*(5-j);oval(q.x-q.face*j*13,q.y+40,14-j*1.7,3,'#e9fbff')}}C.globalAlpha=q.immune>0&&Math.sin(t*30)>0?.5:1;bird(q.x,q.y+24+Math.abs(Math.sin(t*12))*Math.min(2,Math.abs(q.vx)/80),q.id,t,1,q.id===me?hat:0,q.slide>0,q.face)
 C.globalAlpha=1
 C.save();C.translate(q.x,q.y-9);C.rotate(q.angle);q.stack.forEach((v,i)=>fish(0,-14*i,v,.87));C.restore()
 if(q.stack.length)label('+'+Engine.carried(q),Engine.clamp(q.x,26,934),Math.max(85,q.y-14*q.stack.length-13),16,gold,4)
 }
 if(a.phase==='strike'||a.phase==='drain'){let w=a.phase==='strike'?Math.min(960,a.age*700):960,y=a.phase==='strike'?400:400+140*(1-a.timer/.55),x=a.side===1?0:960-w;let wave=C.createLinearGradient(0,y,0,y+150);wave.addColorStop(0,'#7beaffd9');wave.addColorStop(.18,'#179adfe5');wave.addColorStop(1,'#1854a2ee');rect(x,y,w,150,wave);rect(x,y,w,7,'#ecffff',3);for(let j=0;j<Math.min(60,w/16);j++){let fx=x+j*17,fy=y+3+4*Math.sin(j*.8+a.age*13);oval(fx,fy,8+j%3,3,'#e7ffffc7');if(!save.low)oval(fx,y+13+(j*19+a.age*70)%117,1+j%3,1+j%3,'#c5f5ff66')}}
 rect(15,12,255,57,ink,15);rect(635,12,255,57,ink,15)
 s.players.forEach((q,i)=>{label((q.ai?'CPU':'P'+q.id)+(q.id===me?' · YOU':'')+'   '+q.score,142+i*620,39,22,colors[i]);label(q.stack.length+'/12   ×'+Engine.mult(q)+'   '+(q.cd>0?'Slide '+q.cd.toFixed(1):'Slide ready'),142+i*620,58,13,white)})
 if(!s.players[1]){label('♥ '.repeat(p.lives),762,38,20,'#ff8997');label(s.mode==='campaign'?'Goal '+st.goal+'   Waves '+s.waves+'/'+st.waves+(st.boss&&!s.bossDown?'   Boss':''):'Wave '+s.waves,762,57,14,white)}else if(Engine.isTeam(s)){label('♥'.repeat(s.players[0].lives),142,74,14,'#ff8997',3);label('♥'.repeat(s.players[1].lives),762,74,14,'#ff8997',3)}
 rect(292,12,320,57,ink,15);label(Engine.isVersus(s)?(s.phase==='overtime'?'NEXT BANK WINS':Math.ceil(s.remaining)+'s'+(s.remaining<=20?'   DOUBLE':'') ):s.mode==='daily'?'DAILY · '+Math.max(0,Math.ceil(90-t))+'s':Engine.isTeam(s)?'TEAM '+s.players.reduce((n,p)=>n+p.score,0)+' / '+s.teamGoal:st.id+' · '+st.name,452,37,18,white)
 label(a.phase==='warning'?(a.side===1?'→ ':'← ')+'CLIMB! '+a.timer.toFixed(1):a.phase==='idle'?(s.tutorial&&s.tutorial.step<4?'Practice the basics':'Tide in '+Math.ceil(a.timer+st.warning)+'s'):'HIGH WATER',452,58,15,a.phase==='warning'?'#ff9377':gold);if(a.phase==='warning'){C.globalAlpha=.16+.12*Math.sin(t*12);rect(0,0,960,540,'#ff503b');C.globalAlpha=1;rect(300,76,304,6,'#112c49',3);rect(300,76,304*Math.max(0,a.timer/a.initial),6,'#ff7157',3);label('TIDE '+(a.side===1?'→':'←')+'  '+Math.ceil(a.timer),480,110,25,white,6)}
 let status=['magnet','boost','shield'].filter(k=>p[k]>0).map(k=>k+' '+Math.ceil(p[k])).join('   ')
 label(status||(s.eventLeft>0?s.eventName:st.mechanic),480,518,18,white,5);if(s.tutorial){rect(198,88,564,48,'#112c49e8',13);label('TRAINING '+Math.min(5,s.tutorial.step+1)+'/5  ·  '+s.tutorial.message,480,119,17,white,0)}
 for(let e of s.events){let d=s.time-e.t;if(d>1)continue
 if(['bank','close','bossWin','crack','splash','pickup'].includes(e.type)){let n=e.type==='bank'?(save.low?18:34):e.type==='bossWin'?(save.low?24:58):8;for(let i=0;i<n;i++){const angle=i*2.399+e.id,x=e.x+Math.cos(angle)*(18+d*100),y=e.y+Math.sin(angle)*(12+d*65)+d*d*28;C.globalAlpha=Math.max(0,1-d);oval(x,y,2+i%3,2+i%2,e.type==='crack'||e.type==='splash'?'#b3f0ff':i%2?gold:white)}C.globalAlpha=1;}
 let msg={blocked:'GUARDED!',crack:'ICE BROKE!',bossAttack:'DANGER!',bank:'+'+e.value,bonk:'BONK',spill:'−'+e.value,close:'Close call!',boss:'Slide into the seal!',bossWin:'Boss cleared!',combo:'Streak +5',power:e.value,splash:'Splash!',greedy:'GREEDY!'}[e.type]
 if(msg){C.globalAlpha=1-d;label(msg,Engine.clamp(e.x,62,898),e.y-20-d*45,21,gold,5);C.globalAlpha=1}
 }
}
function cover(st,t,hat){
 sky(st,t);const portrait=matchMedia('(any-pointer:coarse) and (orientation:portrait)').matches;C.save();if(portrait)C.translate(215,0);const gr=C.createLinearGradient(0,0,540,400);gr.addColorStop(0,'#041c3444');gr.addColorStop(1,'#041c3488');if(!portrait)rect(0,0,530,540,gr);floe({x:53,y:458,w:412},st);oval(196,460,63,8,'#0c224766');oval(337,460,53,8,'#0c224766')
 bird(195,379,1,t,3.15,hat);bird(337,393,2,t+.8,2.6,0,false,-1)
 for(let i=0;i<3;i++)fish(196+Math.sin(t*2+i)*6,274-i*24,[1,4,3][i],1.8)
 label('TIDE',267,107,83,white,15);label('HOARDERS',267,171,67,gold,14)
 rect(109,183,315,38,'#0b2c48',14,2);label('P O L A R   C R O W N',265,207,17,white,0);label('20 STAGES  •  5 BOSSES',260,507,15,'#c4f4ff',4);C.restore()
}
