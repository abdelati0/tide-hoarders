// Y8 is the sole ad provider in this build (including AdSense for Platforms).
const Y8=(()=>{
 let sdk=null,adsReady=false,busy=false,initialized=false;
 const valid=v=>typeof v==='string'&&v.trim()&&!v.startsWith('YOUR_');
 const api={hooks:{},ready:()=>!!sdk,adsReady:()=>adsReady, busy:()=>busy};
 function init(){
  if(initialized||!window.y8||!valid(CONFIG.APP_ID))return;
  initialized=true;
  try{
   sdk=window.y8.sdk();
   const app={appId:CONFIG.APP_ID,autoLogin:true};
   const ads={gameId:CONFIG.GAME_ID,preloadAdBreaks:'on',sound:'on',onReady:()=>{adsReady=true;api.hooks.ready?.()}};
   Promise.resolve(CONFIG.ADS_ENABLED!==false&&valid(CONFIG.GAME_ID)?sdk.init(app,ads):sdk.init(app)).catch(()=>{sdk=null;adsReady=false;api.hooks.ready?.()});
  }catch{sdk=null;adsReady=false;api.hooks.ready?.()}
 }
 window.addEventListener('y8sdk.ready',init);
 try{window.y8?.emitReadyEvent?.()}catch{}
 function request(type,name){
  if(!sdk||!adsReady||busy)return Promise.resolve({status:'unavailable',rewarded:false});
  busy=true;
  return new Promise(resolve=>{
   let active=false,rewarded=false,finished=false,completion=null,timer;
   const finish=status=>{
    if(finished)return;finished=true;clearTimeout(timer);
    if(active){active=false;api.hooks.resume?.()}
    busy=false;resolve({status,rewarded});
   };
   const complete=status=>{completion=status||'done';if(!active)finish(completion)};
   timer=setTimeout(()=>finish('timeout'),12000);
   const options={type,name,
    beforeAd:()=>{if(finished)return;active=true;clearTimeout(timer);timer=setTimeout(()=>finish('timeout'),180000);api.hooks.pause?.()},
    afterAd:()=>{if(finished)return;if(active){active=false;api.hooks.resume?.()}if(completion)finish(completion);else{clearTimeout(timer);timer=setTimeout(()=>finish('done'),1500)}},
    adBreakDone:info=>complete(info?.breakStatus)
   };
   if(type==='reward')Object.assign(options,{
    beforeReward:show=>{if(!finished)show()},
    adViewed:()=>{if(!finished)rewarded=true},
    adDismissed:()=>{}
   });
   try{Promise.resolve(sdk.showAd(options)).then(info=>{if(info?.breakStatus)complete(info.breakStatus);else if(!active&&!finished&&completion)complete(completion)}).catch(()=>finish('error'))}
   catch{finish('error')}
  });
 }
 api.break=(type,name)=>request(type,name);
 api.reward=name=>CONFIG.REWARDED_ADS!==false?request('reward',name):Promise.resolve({status:'unavailable',rewarded:false});
 api.score=points=>{if(sdk&&points>0)try{Promise.resolve(sdk.saveLeaderboardScore({table:'survival',points,highest:true})).catch(()=>{})}catch{}};
 api.leader=fallback=>{if(!sdk)return fallback();try{return Promise.resolve(sdk.showLeaderboard({table:'survival'})).catch(fallback)}catch{return fallback()}};
 api.load=()=>{if(!valid(CONFIG.APP_ID))return;let script=document.createElement('script');script.src='https://cdn.y8.com/minimal-sdk/2-0/y8.min.js';script.async=true;document.head.append(script)};
 return api;
})();
