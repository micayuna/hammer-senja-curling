// Synthesised rink sounds: stone rumble, granite clack, sweep swish, crowd cheer.
let ctx=null,muted=false;
export function toggleSound(){muted=!muted;return!muted;}
function ac(){if(!ctx)ctx=new(window.AudioContext||window.webkitAudioContext)();if(ctx.state==='suspended')ctx.resume();return ctx;}
function tone(f,d,type='sine',g=0.12,slide=0){if(muted)return;try{const c=ac(),o=c.createOscillator(),v=c.createGain();
  o.type=type;o.frequency.value=f;if(slide)o.frequency.exponentialRampToValueAtTime(slide,c.currentTime+d);
  v.gain.setValueAtTime(g,c.currentTime);v.gain.exponentialRampToValueAtTime(0.001,c.currentTime+d);
  o.connect(v).connect(c.destination);o.start();o.stop(c.currentTime+d);}catch(e){}}
export const sfx={deliver:()=>tone(90,0.5,'triangle',0.16,55),clack:()=>{tone(620,0.09,'square',0.08);tone(1240,0.06,'sine',0.06);},
  sweep:()=>tone(300,0.18,'sawtooth',0.025,520),score:()=>{[523,659,784].forEach((f,i)=>setTimeout(()=>tone(f,0.35,'triangle',0.12),i*130));},
  cheer:()=>{[392,523,659,784,1046].forEach((f,i)=>setTimeout(()=>tone(f,0.5,'triangle',0.11),i*110));}};
