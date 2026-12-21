class AudioFX{
  constructor(){this.ctx=null;this.muted=false;this.started=false}
  start(){if(this.started)return;try{this.ctx=new(window.AudioContext||window.webkitAudioContext)();this.started=true}catch(e){}}
  tone(freq=440,dur=.08,type="sine",vol=.045,slide=0){
    if(this.muted||!this.ctx)return;
    const o=this.ctx.createOscillator(),g=this.ctx.createGain(),t=this.ctx.currentTime;
    o.type=type;o.frequency.setValueAtTime(freq,t);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,freq+slide),t+dur);
    g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);
    o.connect(g);g.connect(this.ctx.destination);o.start(t);o.stop(t+dur);
  }
  pickup(n=1){this.tone(340+n*35,.09,"triangle",.035,90)}
  bank(){this.tone(520,.16,"sine",.05,280);setTimeout(()=>this.tone(780,.18,"sine",.04,180),90)}
  spill(){this.tone(180,.18,"square",.025,-100)}
  slide(){this.tone(240,.12,"sawtooth",.025,240)}
  bonk(){this.tone(110,.12,"square",.045,-40)}
  horn(){this.tone(100,.65,"sawtooth",.04,45)}
  splash(){this.tone(150,.28,"triangle",.05,-90)}
  win(){[440,554,659,880].forEach((n,i)=>setTimeout(()=>this.tone(n,.22,"triangle",.045),i*110))}
}
const audioFX=new AudioFX();
