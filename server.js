'use strict'
const http=require('node:http'), fs=require('node:fs'), crypto=require('node:crypto')
const E=require('./public/js/engine'),D=require('./public/js/daily')
const daily=new Map(),attempts=new Map();const dayFile=process.env.DAILY_FILE;
if(dayFile)try{const x=JSON.parse(fs.readFileSync(dayFile,'utf8'));if(x.day===D.today())daily.set(x.day,x.rows)}catch{}
function dailyRows(){let day=D.today();for(const key of daily.keys())if(key!==day)daily.delete(key);if(!daily.has(day))daily.set(day,[]);return daily.get(day)}
function saveDaily(){if(dayFile)try{fs.writeFileSync(dayFile+'.tmp',JSON.stringify({day:D.today(),rows:dailyRows()}));fs.renameSync(dayFile+'.tmp',dayFile)}catch(e){console.error('Daily save failed:',e.message)}}
function json(res,status,obj){res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(obj))}
function body(req,res,max,fn){let data='',done=false;req.on('data',b=>{if(done)return;data+=b;if(data.length>max){done=true;json(res,413,{error:'Request too large'});req.resume()}});req.on('end',()=>{if(done)return;try{fn(JSON.parse(data))}catch{json(res,400,{error:'Invalid request'})}})}
function allow(req,key,n,interval){let now=Date.now();if(attempts.size>10000)attempts.clear();let ip=req.socket.remoteAddress+'|'+key, a=attempts.get(ip);if(!a||a.until<now)a={n:0,until:now+interval};a.n++;attempts.set(ip,a);return a.n<=n}
function begin(r){r.game=E.create({mode:r.mode,stage:r.stage});r.round=(r.round||0)+1;r.created=Date.now();r.start=Date.now()+2000;r.tick=0;r.lastTick=Date.now();r.finishedAt=0;r.sent=0;r.pausedAt=0;for(const c of r.clients){c.rematch=false;c.pause=false;c.input=E.zero()}}
const rooms=new Map(), clients=new Map()
function send(c,obj){if(!c.res.destroyed&&c.res.writableLength<128000)c.res.write('data: '+JSON.stringify(obj)+'\n\n')}
function close(r,why){
 if(!rooms.delete(r.code))return
 for(const c of r.clients){clients.delete(c.key);send(c,{why});c.res.end()}
}
function join(url,res){
 const kind=url.searchParams.get('kind'), code=url.searchParams.get('code')||'',mode=url.searchParams.get('mode')==='coop'?'coop':'online'
 let r=kind==='quick'?[...rooms.values()].find(a=>a.quick&&!a.game&&a.mode===mode):kind==='join'?rooms.get(code):null
 res.writeHead(200,{'Content-Type':'text/event-stream','Cache-Control':'no-store, no-transform','X-Accel-Buffering':'no'})
 if(kind==='join'&&(!r||r.game||r.quick))return res.end('data: {"why":"Room unavailable. Check the code."}\n\n')
 if(!r){
 if(rooms.size>=100)return res.end('data: {"why":"Server full"}\n\n')
 let id;do{id=crypto.randomBytes(3).toString('hex').toUpperCase()}while(rooms.has(id))
 r={code:id,clients:[],mode,quick:kind==='quick',stage:Math.min(20,Math.max(1,parseInt(url.searchParams.get('stage'))||1)),created:Date.now()}
 rooms.set(id,r)
 }
 const c={key:crypto.randomUUID(),res,seq:-1,input:E.zero(),last:Date.now(),pause:false,rematch:false}
 r.clients.push(c);clients.set(c.key,c)
 send(c,{id:r.clients.length,key:c.key,code:r.code})
 res.on('close',()=>close(r,'Opponent disconnected'))
 if(r.clients.length===2)begin(r)
}
setInterval(()=>{
 const now=Date.now()
 for(const r of rooms.values()){
 if(now-r.created>360000||r.clients.some(c=>now-c.last>20000)){close(r,'Room expired');continue}
 if(!r.game)continue
 if(r.game.phase==='results'){r.finishedAt||=now;if(r.clients.every(c=>c.rematch)){begin(r)}else if(now-r.finishedAt>60000){close(r,'Rematch timed out');continue}}
 let paused=r.clients.some(c=>c.pause)
 if(paused){r.start+=now-(r.lastTick||now);r.pausedAt||=now;if(now-r.pausedAt>30000){close(r,'Pause timed out');continue}}
 else r.pausedAt=0
 r.lastTick=now
 while(!paused&&r.tick<Math.floor((now-r.start)*.06)&&r.game.phase!=='results'){
 E.step(r.game,r.clients.map(c=>now-c.last>1400?E.zero():c.input));r.tick++
 }
 if(now-(r.sent||0)>=(r.game.phase==='results'?400:38)){
 r.sent=now
 const frame={game:{...r.game,events:r.game.events.slice(-8)},paused,round:r.round,rematches:r.clients.map(c=>c.rematch),count:Math.max(0,Math.ceil((r.start-now)/1000))}
 for(const c of r.clients)send(c,frame)

 }
 }
},10)
http.createServer((req,res)=>{
 const u=new URL(req.url,'http://localhost')
 const origins=(process.env.ALLOWED_ORIGINS||'*').split(',').map(s=>s.trim());const origin=req.headers.origin;if(origins.includes('*'))res.setHeader('Access-Control-Allow-Origin','*');else if(origin&&origins.includes(origin)){res.setHeader('Access-Control-Allow-Origin',origin);res.setHeader('Vary','Origin')}else if(origin)return json(res,403,{error:'Origin not allowed'});
 if(req.method==='OPTIONS'){res.writeHead(204,{'Access-Control-Allow-Methods':'GET, POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type'});return res.end()}
 if(u.pathname==='/daily'&&req.method==='GET')return json(res,200,{day:D.today(),rows:dailyRows()});
 if(u.pathname==='/daily'&&req.method==='POST'){if(!allow(req,'daily',10,60000))return json(res,429,{error:'Try again later'});return body(req,res,95000,a=>{if(a.day!==D.today()||typeof a.id!=='string'||!/^[A-Z0-9]{6,12}$/.test(a.id))return json(res,400,{error:'Invalid daily entry'});let result;try{result=D.replay(a.day,a.replay)}catch{return json(res,400,{error:'Invalid replay'})}const rows=dailyRows(),old=rows.find(r=>r.id===a.id);if(!old||old.score<result.score){if(old)rows.splice(rows.indexOf(old),1);rows.push({id:a.id,score:result.score,waves:result.waves});rows.sort((a,b)=>b.score-a.score||b.waves-a.waves||a.id.localeCompare(b.id));rows.splice(50);saveDaily()}return json(res,200,{day:a.day,rows,score:result.score})})}
 if(u.pathname==='/stream'&&req.method==='GET'){if(!allow(req,'room',30,60000))return json(res,429,{error:'Too many room requests'});return join(u,res)}
 if(u.pathname==='/input'&&req.method==='POST'){
 let body=''
 req.on('data',b=>{body+=b;if(body.length>512)req.destroy()})
 req.on('end',()=>{try{
 const a=JSON.parse(body),c=clients.get(a.key)
 if(c&&Number.isSafeInteger(a.seq)&&a.seq>c.seq){
 c.last=Date.now();c.seq=a.seq;c.pause=!!a.pause;c.rematch=!!a.rematch
 for(const k of Object.keys(c.input))c.input[k]=!!a[k]
 }
 }catch{}res.writeHead(204);res.end()});return
 }
 let file=u.pathname==='/'?'/index.html':u.pathname
 if(!/^\/(js\/)?[a-z0-9-]+\.(html|js|css)$/.test(file)&&!/^\/assets\/[a-z0-9-]+\.webp$/.test(file)){res.writeHead(404);return res.end()}
 fs.readFile(__dirname+'/public'+file,(err,data)=>{
 if(err){res.writeHead(404);return res.end()}
 res.setHeader('Content-Type',({'js':'text/javascript; charset=utf-8','css':'text/css; charset=utf-8','html':'text/html; charset=utf-8','webp':'image/webp'})[file.split('.').pop()]);res.end(data)
 })
}).listen(process.env.PORT||8080,'0.0.0.0')
