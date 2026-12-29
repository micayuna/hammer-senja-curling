// HAMMER SENJA — 8-end lantern curling: shot calls, curl, sweeping, AI skip, hammer.
import{HOUSE,makeStone,stepStones,scoreEnd,speed}from'./physics.js';
import{SKIPS,aiPlan,shotPreset}from'./ai.js';
import{render}from'./render.js';
import{sfx,toggleSound}from'./audio.js';
const cv=document.getElementById('game'),c=cv.getContext('2d');
const ICES=[{name:'Keen',friction:52,curl:13},{name:'Standard',friction:62,curl:17},{name:'Heavy frost',friction:76,curl:21},{name:'Glass',friction:44,curl:10}];
const G={stones:[],hero:null,heroBig:true,sweeperOn:true,sweeping:false,phase:'aim',turn:'red',end:1,
  score:{red:0,yellow:0},left:{red:8,yellow:8},hammer:'yellow',call:'draw',power:318,spin:1,angle:0,
  target:{x:HOUSE.x,y:HOUSE.y},ice:ICES[1],skip:SKIPS[1],message:'',sub:'',banner:null,paused:false,zoom:false,
  stats:{takeouts:0,inHouse:0},aiTimer:0,lastHit:false,arena:false,arenaImg:new Image()};
G.arenaImg.src='assets/pascal-arena.webp';
function say(m,s=''){G.message=m;G.sub=s;}
function newEnd(first=false){
  G.stones=[];G.left={red:8,yellow:8};G.ice=ICES[(G.end-1)%ICES.length];G.banner=null;
  G.turn=G.hammer==='red'?'yellow':'red'; // hammer throws last
  setupTurn();
  say(first?'Your stone, skip! Call the shot, aim, deliver.':`End ${G.end} — ${G.ice.name} ice. Hammer: ${G.hammer==='red'?'YOU':'RIVAL'}.`,
    'Draw to the button, take out yellow, guard, or freeze. Sweep to bend the line.');
}
function setupTurn(){
  G.hero=makeStone(G.turn,205,HOUSE.y);G.hero.spin=G.spin;G.heroBig=G.turn==='red';G.sweeperOn=true;
  G.stones.push(G.hero);G.phase='aim';
  if(G.turn==='red')applyCall(G.call);else{G.aiTimer=1.1;say(`${G.skip.name} is reading the house…`,'Watch the call — hammer throws last.');}
}
function applyCall(call){G.call=call;const p=shotPreset(call,G.stones,'red');
  G.target={x:p.tx,y:p.ty};G.power=p.power;G.angle=Math.atan2(p.ty-G.hero.y,p.tx-G.hero.x);
  say(p.label,'Mouse adjusts line · ↑↓ weight · Space delivers.');
  document.querySelectorAll('[data-shot]').forEach(b=>b.classList.toggle('on',b.dataset.shot===call));}
function deliver(power,angle,spin){
  G.hero.vx=Math.cos(angle)*power;G.hero.vy=Math.sin(angle)*power;G.hero.spin=spin;G.heroBig=false;
  G.phase='slide';G.left[G.turn]--;sfx.deliver();
  say(G.turn==='red'?'Away it goes — SWEEP! Hold S to brush.':`${G.skip.name} delivers…`,'Sweeping: less friction, straighter curl.');
}
function settle(){
  const foeBefore=G.stones.filter(s=>s.team!==G.turn&&s.alive).length;
  G.stats.inHouse=G.stones.filter(s=>s.alive&&s.team==='red'&&Math.hypot(s.x-HOUSE.x,s.y-HOUSE.y)<=HOUSE.r+16).length;
  if(G.turn==='red')G.stats.takeouts+=Math.max(0,(G.foeBefore??foeBefore)-foeBefore);
  if(G.left.red===0&&G.left.yellow===0)return endScore();
  G.turn=G.turn==='red'?'yellow':'red';setupTurn();
  if(G.turn==='red')say(`Your stone — ${G.left.red} left this end.`,'Closest to the button scores. Plan for the hammer.');
}
function endScore(){
  const r=scoreEnd(G.stones);G.phase='end';
  if(r.team){G.score[r.team]+=r.points;G.hammer=r.team==='red'?'yellow':'red';}
  const done=G.end>=8;
  G.banner={title:done?(G.score.red>G.score.yellow?'🏆 YOU WIN THE SENJA CUP!':G.score.red<G.score.yellow?'Rival takes the cup':'A dead heat!'):
    r.team?`${r.team==='red'?'🔴 YOU':'🟡 RIVAL'} SCORE ${r.points}`:'BLANK END',
    line:`End ${G.end}: YOU ${G.score.red} — ${G.score.yellow} ${G.skip.name.toUpperCase()} · hammer ${G.hammer==='red'?'YOU':'RIVAL'}`,
    hint:done?'Press RESTART for a new match':'Press Space / DELIVER for the next end'};
  if(r.team==='red')sfx.cheer();else sfx.score();
  say(G.banner.title,G.banner.hint);
}
function restart(){G.end=1;G.score={red:0,yellow:0};G.hammer='yellow';G.stats={takeouts:0,inHouse:0};newEnd(true);}
let last=performance.now(),sweepTick=0;
function frame(now){requestAnimationFrame(frame);let dt=Math.min(0.033,(now-last)/1000);last=now;
  if(G.paused||G.frozen)return render(c,G);
  if(G.phase==='aim'&&G.turn==='yellow'){G.aiTimer-=dt;
    if(G.aiTimer<=0){const p=aiPlan(G.stones,'yellow',G.skip,G.left.yellow);G.call=p.call;G.power=p.power;G.spin=p.spin;
      G.target={x:p.tx,y:p.ty};G.angle=Math.atan2(p.ty-G.hero.y,p.tx-G.hero.x);G.foeBefore=G.stones.filter(s=>s.team==='red'&&s.alive).length;
      deliver(p.power,G.angle,p.spin);say(`${G.skip.name} calls ${p.call.toUpperCase()}!`,'');}}
  if(G.phase==='slide'){
    G.hero.spinAngle=(G.hero.spinAngle||0)+G.hero.spin*dt*2.2;
    const before=G.stones.filter(s=>s.alive).length;
    const moving=stepStones(G.stones,dt,G.ice,G.sweeping&&G.turn==='red',G.hero);
    if(G.stones.some(s=>s.hit)){G.stones.forEach(s=>s.hit=false);sfx.clack();}
    if(G.sweeping&&G.turn==='red'&&(sweepTick+=dt)>0.22){sweepTick=0;sfx.sweep();}
    if(!moving&&G.stones.every(s=>!s.alive||speed(s)<2))settle();
  }
  render(c,G);
}
requestAnimationFrame(frame);
// controls
function pos(e){const r=cv.getBoundingClientRect();return{x:(e.clientX-r.left)*1280/r.width,y:(e.clientY-r.top)*720/r.height};}
cv.addEventListener('mousemove',e=>{if(G.phase!=='aim'||G.turn!=='red')return;const p=pos(e);
  G.target=p;G.angle=Math.atan2(p.y-G.hero.y,p.x-G.hero.x);});
cv.addEventListener('mousedown',()=>{if(G.phase==='slide')G.sweeping=true;});
addEventListener('mouseup',()=>G.sweeping=false);
const sweepBtn=document.getElementById('sweep');
sweepBtn.addEventListener('pointerdown',e=>{e.preventDefault();G.sweeping=true;});
sweepBtn.addEventListener('pointerup',()=>G.sweeping=false);
document.querySelectorAll('[data-shot]').forEach(b=>b.onclick=()=>{if(G.phase==='aim'&&G.turn==='red')applyCall(b.dataset.shot);});
document.getElementById('curl').onclick=e=>{G.spin*=-1;e.target.textContent=G.spin>0?'CURL: IN ⟳':'CURL: OUT ⟲';};
document.getElementById('deliver').onclick=()=>pressDeliver();
document.getElementById('zoom').onclick=()=>G.zoom=!G.zoom;
document.getElementById('arena').onclick=()=>G.arena=!G.arena;
document.getElementById('sound').onclick=e=>e.target.textContent=toggleSound()?'SOUND ON':'SOUND OFF';
document.getElementById('restart').onclick=restart;
function pressDeliver(){
  if(G.phase==='end'){if(G.end>=8)return restart();G.end++;return newEnd();}
  if(G.phase==='aim'&&G.turn==='red'){G.foeBefore=G.stones.filter(s=>s.team==='yellow'&&s.alive).length;deliver(G.power,G.angle,G.spin);}
}
addEventListener('keydown',e=>{const k=e.key.toLowerCase();
  if(k===' '){e.preventDefault();pressDeliver();}
  if(k==='s')G.sweeping=true; if(k==='p')G.paused=!G.paused; if(k==='z')G.zoom=!G.zoom;
  if(k==='arrowup')G.power=Math.min(560,G.power+12); if(k==='arrowdown')G.power=Math.max(170,G.power-12);
  if(k==='arrowleft')G.angle-=0.012; if(k==='arrowright')G.angle+=0.012;
  const calls=['draw','takeout','guard','freeze'];
  if(['1','2','3','4'].includes(k)&&G.phase==='aim'&&G.turn==='red')applyCall(calls[+k-1]);
});
addEventListener('keyup',e=>{if(e.key.toLowerCase()==='s')G.sweeping=false;});
// screenshot scenes: real game states for the dossier (also handy demos)
function seed(list){G.stones=list.map(([t,x,y])=>{const s=makeStone(t,x,y);return s;});}
function scene(n){
  restart();
  if(n===1){G.end=3;G.score={red:4,yellow:3};G.hammer='red';G.left={red:3,yellow:2};G.ice=ICES[1];
    seed([['yellow',985,292],['red',1038,352],['yellow',1072,300],['red',950,378],['yellow',880,322],['red',1110,382],['yellow',920,250]]);
    G.hero=makeStone('red',560,392);G.hero.spin=1;G.heroBig=true;G.sweeping=true;G.phase='slide';G.turn='red';
    G.hero.trail=Array.from({length:26},(_,i)=>({x:215+i*14,y:352+Math.sin(i/4)*22+i*1.4,swept:i>12}));
    G.stones.push(G.hero);G.call='draw';G.power=360;say('SWEEP! Brushing bends it toward the button!','End 3 · hammer YOU · brush trail = swept ice, less friction.');}
  if(n===2){G.end=2;G.score={red:2,yellow:2};G.hammer='yellow';G.left={red:5,yellow:5};
    seed([['yellow',1002,318],['red',1052,360],['yellow',872,300],['red',960,262]]);
    G.hero=makeStone('red',205,HOUSE.y);G.stones.push(G.hero);G.phase='aim';G.turn='red';applyCall('takeout');}
  if(n===3){G.end=5;G.score={red:5,yellow:4};G.hammer='red';G.left={red:2,yellow:2};G.stats={takeouts:3,inHouse:2};
    seed([['yellow',1018,322],['red',1064,286],['yellow',1088,368],['red',930,392],['yellow',845,282]]);
    G.hero=makeStone('red',952,330);G.heroBig=true;G.phase='slide';G.turn='red';G.sweeping=true;
    G.hero.trail=Array.from({length:30},(_,i)=>({x:230+i*25,y:330+Math.sin(i/5)*10,swept:i>16}));
    G.stones.push(G.hero);G.call='takeout';G.power=478;say('TAKEOUT! Granite meets granite at the button!','Collision physics sends yellow spinning out of the house.');}
  if(n===4){G.end=8;G.score={red:7,yellow:5};G.hammer='yellow';G.left={red:0,yellow:0};G.stats={takeouts:4,inHouse:3};
    seed([['red',1008,314],['red',1046,352],['yellow',1078,300],['red',962,372],['yellow',900,322],['yellow',1120,386]]);
    G.hero=G.stones[0];G.heroBig=false;G.sweeperOn=false;G.phase='end';
    G.banner={title:'🏆 YOU WIN THE SENJA CUP!',line:'Final: YOU 7 — 5 BIMO · 8 ends · hammer decided it',hint:'Draws, takeouts, guards, freezes — every call mattered'};
    say('Full time under the lanterns.','8 ends · hammer · sweeping · AI skip · shot calls.');}
}
G.frozen=!!new URLSearchParams(location.search).get('scene');
const q=new URLSearchParams(location.search).get('scene');
if(q)scene(+q);else newEnd(true);
