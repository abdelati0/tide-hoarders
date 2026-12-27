const C=document.querySelector('canvas').getContext('2d'),ink='#122e4a',white='#f9ffff',gold='#ffcf53',colors=['#ff7339','#c378ff']
function fill(f,l=0){C.fillStyle=f;C.fill();if(l){C.lineWidth=l;C.strokeStyle=ink;C.stroke()}}
function rect(x,y,w,h,f,r=0,l=0){C.beginPath();C.roundRect(x,y,w,h,r);fill(f,l)}
function oval(x,y,a,b,f,l=0,rot=0){C.beginPath();C.ellipse(x,y,a,b,rot,0,7);fill(f,l)}
function poly(f,...v){C.beginPath();for(let i=0;i<v.length;i+=2)C.lineTo(v[i],v[i+1]);C.closePath();fill(f)}
function label(t,x,y,size,f=ink,stroke=0){C.font='1000 '+size+'px system-ui';C.textAlign='center';C.lineJoin='round';if(stroke){C.lineWidth=stroke;C.strokeStyle=ink;C.strokeText(t,x,y)}C.fillStyle=f;C.fillText(t,x,y)}
function sky(st,t){
 const [name,a,b,ice,mtn,sea,light,k]=st.theme,g=C.createLinearGradient(0,0,0,390);g.addColorStop(0,a);g.addColorStop(1,b);rect(0,0,960,540,g)
 oval(175,147,73,73,'#ffffff26');oval(175,147,55,55,light)
 for(let i=0;i<8;i++){let x=(i*257+t*6)%1170-130,y=90+i%3*51;rect(x,y,125,14,'#ffffff60',9);oval(x+48,y,31,17,'#ffffff60')}
 if(k==='aurora'||k==='crown')for(let i=0;i<180;i++)rect(i*6,70+42*Math.sin(t*.5+i*.05),6,65+33*Math.sin(i*.13), '#76ffd944')
 for(let i=-1;i<10;i++){let x=i*123,y=155+Math.sin(i*58+st.id)*43
 poly(mtn,x-130,380,x,y,x+165,380);poly('#10284b32',x,y,x+165,380,x+30,380)
 poly(ice,x-36,y+62,x,y,x+46,y+63,x+8,y+43,x-2,y+57,x-14,y+43)
 if(k==='forest'){for(let z=0;z<3;z++)poly('#145762',x-38,330-z*32,x,240-z*32,x+38,330-z*32)}
 if(k==='volcano')poly('#ff8352',x-12,y+20,x,y,x+14,y+20,x+25,y+77,x+1,y+34,x-31,y+82)
 if(k==='ruins'||k==='crown'){rect(x,237+i%2*32,55,145,mtn);for(let j=0;j<3;j++)rect(x+20*j,223+i%2*32,14,20,mtn);rect(x+20,286,13,27,light,7)}
 if(k==='cave'||k==='crystal'||k==='reef'){poly(light,x-33,360,x-18,251,x+7,210,x+28,266,x+33,360);poly('#ffffff77',x+7,210,x+5,348,x-18,251);if(k==='cave')poly(mtn,x-70,0,x,145+i%3*20,x+73,0)}
 if(k==='dunes')oval(x,362,168,79+i%2*32,'#edb067')
 }
 rect(0,355,960,185,sea)
 for(let i=0;i<60;i++)rect((i*137+t*13)%1020-60,359+i*37%173,17+i%5*11,3,'#ffffff48',2)
 for(let i=0;i<65;i++)oval((i*173+t*10)%960,(i*89+t*15)%540,1+i%3,1+i%3,'#ffffff99')
}
function floe(p,st){let {x,y,w}=p;rect(x,y,w,p.id==='ground'?46:19,st.theme[3],8,3);for(let i=8;i<w-12;i+=31)poly('#1d629446',x+i,y+9,x+i+11,y+27,x+i+21,y+9);rect(x,y-3,w,10,white,6,2)}
function bird(x,y,id,t,scale=1,hat=0,slide=false,face=1){
 C.save();C.translate(x,y);C.scale(scale*face,scale);C.rotate(Math.sin(t*5)*.045);if(slide){C.translate(0,7);C.scale(1.45,.64)}
 const col=colors[id-1];for(let i of [-1,1]){oval(10*i,21,9,4,gold,2);oval(16*i,4,6,12,ink,0,-i*.55)}
 oval(0,0,19,23,ink,2);oval(1,6,15,15,white);for(let i of [-1,1]){oval(i*7,-6,8,9,white);oval(i*7+2,-6,2.5,t%4<.12?.6:3.8,ink);oval(i*11,0,3,1.7,'#ffb9ab')}
 poly('#ff9b31',-4,-2,7,-2,2,3);rect(-17,4,34,5,col,3,1);rect(-16,6,6,11,col,2,1)
 if(id===2||hat){let f=[col,'#e53d52','#49cdab',gold,'#649cff','#f99b4a','#99e6ff','#fe8fbd','#c0ee66'][hat];oval(0,-18,16,9,f,1.6);rect(-18,-19,36,6,f,3,1.6);oval(0,-28,5,5,white,1.5)}
 C.restore()
}
function fish(x,y,i,z=1){
 C.save();C.translate(x,y);C.scale(z,z);let f=Engine.FISH[i].color
 if(i===2){rect(-8,-8,10,15,f,2,2);rect(-8,1,20,7,f,3,2)}else{
 if(i>=3)oval(0,0,18,14,'#fff8bd66')
 poly(ink,-8,0,-19,-8,-19,8);poly(f,-10,0,-17,-5,-17,5);oval(0,0,12,6.6,f,2);oval(1,3,7,2,'#ffffff87');oval(6,-1,2,2,ink);poly(f,-5,0,-1,-10,4,-5)}
 C.restore()
}
function scene(s,t,hat,me,ghost=[]){
 let st=Engine.stageOf(s),p=s.players[me-1],a=s.tide;sky(st,t)
 for(let i=0;i<s.players.length;i++){let x=s.bankX?.[i]??(i?903:57);oval(x,311,48,40,white,3);rect(x-54,308,108,12,white,4,2);rect(x-19,289,38,31,colors[i],9,3);label('BANK',x,258,16,white,5)}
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
 if(a.phase==='strike'||a.phase==='drain'){let w=a.phase==='strike'?Math.min(960,a.age*700):960,y=a.phase==='strike'?400:400+140*(1-a.timer/.55),x=a.side===1?0:960-w;rect(x,y,w,150,'#128cdcdd');rect(x,y,w,7,white,3)}
 rect(15,12,255,57,ink,15);rect(635,12,255,57,ink,15)
 s.players.forEach((q,i)=>{label((q.ai?'CPU':'P'+q.id)+(q.id===me?' · YOU':'')+'   '+q.score,142+i*620,39,22,colors[i]);label(q.stack.length+'/12   ×'+Engine.mult(q)+'   '+(q.cd>0?'Slide '+q.cd.toFixed(1):'Slide ready'),142+i*620,58,13,white)})
 if(!s.players[1]){label('♥ '.repeat(p.lives),762,38,20,'#ff8997');label(s.mode==='campaign'?'Goal '+st.goal+'   Waves '+s.waves+'/'+st.waves+(st.boss&&!s.bossDown?'   Boss':''):'Wave '+s.waves,762,57,14,white)}else if(Engine.isTeam(s)){label('♥'.repeat(s.players[0].lives),142,74,14,'#ff8997',3);label('♥'.repeat(s.players[1].lives),762,74,14,'#ff8997',3)}
 rect(292,12,320,57,ink,15);label(Engine.isVersus(s)?(s.phase==='overtime'?'NEXT BANK WINS':Math.ceil(s.remaining)+'s'+(s.remaining<=20?'   DOUBLE':'') ):s.mode==='daily'?'DAILY · '+Math.max(0,Math.ceil(90-t))+'s':Engine.isTeam(s)?'TEAM '+s.players.reduce((n,p)=>n+p.score,0)+' / '+s.teamGoal:st.id+' · '+st.name,452,37,18,white)
 label(a.phase==='warning'?(a.side===1?'→ ':'← ')+'CLIMB! '+a.timer.toFixed(1):a.phase==='idle'?(s.tutorial&&s.tutorial.step<4?'Practice the basics':'Tide in '+Math.ceil(a.timer+st.warning)+'s'):'HIGH WATER',452,58,15,a.phase==='warning'?'#ff9377':gold);if(a.phase==='warning'){C.globalAlpha=.16+.12*Math.sin(t*12);rect(0,0,960,540,'#ff503b');C.globalAlpha=1;rect(300,76,304,6,'#112c49',3);rect(300,76,304*Math.max(0,a.timer/a.initial),6,'#ff7157',3);label('TIDE '+(a.side===1?'→':'←')+'  '+Math.ceil(a.timer),480,110,25,white,6)}
 let status=['magnet','boost','shield'].filter(k=>p[k]>0).map(k=>k+' '+Math.ceil(p[k])).join('   ')
 label(status||(s.eventLeft>0?s.eventName:st.mechanic),480,518,18,white,5);if(s.tutorial){rect(198,88,564,48,'#112c49e8',13);label('TRAINING '+Math.min(5,s.tutorial.step+1)+'/5  ·  '+s.tutorial.message,480,119,17,white,0)}
 for(let e of s.events){let d=s.time-e.t;if(d>1)continue
 if(['bank','close','bossWin','crack','splash','pickup'].includes(e.type)){let n=e.type==='bank'?18:e.type==='bossWin'?24:8;for(let i=0;i<n;i++){const angle=i*2.399+e.id,x=e.x+Math.cos(angle)*(18+d*100),y=e.y+Math.sin(angle)*(12+d*65)+d*d*28;C.globalAlpha=Math.max(0,1-d);oval(x,y,2+i%3,2+i%2,e.type==='crack'||e.type==='splash'?'#b3f0ff':i%2?gold:white)}C.globalAlpha=1;}
 let msg={blocked:'GUARDED!',crack:'ICE BROKE!',bossAttack:'DANGER!',bank:'+'+e.value,bonk:'BONK',spill:'−'+e.value,close:'Close call!',boss:'Slide into the seal!',bossWin:'Boss cleared!',combo:'Streak +5',power:e.value,splash:'Splash!',greedy:'GREEDY!'}[e.type]
 if(msg){C.globalAlpha=1-d;label(msg,Engine.clamp(e.x,62,898),e.y-20-d*45,21,gold,5);C.globalAlpha=1}
 }
}
function cover(st,t,hat){
 sky(st,t);floe({x:53,y:458,w:412},st)
 bird(195,379,1,t,3.15,hat);bird(337,393,2,t+.8,2.6,0,false,-1)
 for(let i=0;i<3;i++)fish(196+Math.sin(t*2+i)*6,274-i*24,[1,4,3][i],1.8)
 label('TIDE',267,107,83,white,15);label('HOARDERS',267,171,67,gold,14)
 label('P O L A R   C R O W N',265,205,17,white,5)
}
