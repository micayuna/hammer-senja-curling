// AI skip: reads the house, calls draw / takeout / guard / freeze, aims with skill error.
import{HOUSE}from'./physics.js';
export const SKIPS=[{name:'Rookie Rani',skill:0.55},{name:'Skip Bimo',skill:0.75},{name:'Champion Sari',skill:0.92}];
export function aiPlan(stones,team,skip,stonesLeft){
  const mine=stones.filter(s=>s.alive&&s.team===team),foe=stones.filter(s=>s.alive&&s.team!==team)
    .sort((a,b)=>Math.hypot(a.x-HOUSE.x,a.y-HOUSE.y)-Math.hypot(b.x-HOUSE.x,b.y-HOUSE.y));
  const foeIn=foe.filter(s=>Math.hypot(s.x-HOUSE.x,s.y-HOUSE.y)<=HOUSE.r+16);
  const myIn=mine.filter(s=>Math.hypot(s.x-HOUSE.x,s.y-HOUSE.y)<=HOUSE.r+16);
  let call='draw',tx=HOUSE.x,ty=HOUSE.y,power=318;
  if(foeIn.length&&(!myIn.length||Math.hypot(foeIn[0].x-HOUSE.x,foeIn[0].y-HOUSE.y)<70)){call='takeout';tx=foeIn[0].x;ty=foeIn[0].y;power=470;}
  else if(myIn.length&&stonesLeft>2){call='guard';tx=HOUSE.x-175;ty=HOUSE.y+(Math.random()<.5?-42:42);power=282;}
  else if(myIn.length){call='freeze';tx=myIn[0].x-34;ty=myIn[0].y;power=305;}
  const err=(1-skip.skill)*46;
  tx+=(Math.random()-0.5)*err;ty+=(Math.random()-0.5)*err;power+=(Math.random()-0.5)*(1-skip.skill)*70;
  return{call,tx,ty,power,spin:Math.random()<.5?-1:1};
}
export function shotPreset(call,stones,team){
  const foe=stones.filter(s=>s.alive&&s.team!==team).sort((a,b)=>Math.hypot(a.x-HOUSE.x,a.y-HOUSE.y)-Math.hypot(b.x-HOUSE.x,b.y-HOUSE.y));
  const mine=stones.filter(s=>s.alive&&s.team===team).sort((a,b)=>Math.hypot(a.x-HOUSE.x,a.y-HOUSE.y)-Math.hypot(b.x-HOUSE.x,b.y-HOUSE.y));
  if(call==='takeout'&&foe.length)return{tx:foe[0].x,ty:foe[0].y,power:470,label:'TAKEOUT — smash their best stone out'};
  if(call==='guard')return{tx:HOUSE.x-178,ty:HOUSE.y-40,power:282,label:'GUARD — park short, protect the house'};
  if(call==='freeze'&&mine.length)return{tx:mine[0].x-36,ty:mine[0].y,power:305,label:'FREEZE — snuggle onto your own stone'};
  return{tx:HOUSE.x,ty:HOUSE.y,power:318,label:'DRAW — curl it onto the button'};
}
