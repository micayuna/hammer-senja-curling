// Stone physics: sliding friction, curl from rotation, sweeping, elastic collisions.
export const HOUSE={x:1015,y:322,r:112},SHEET={x:46,y:92,w:1188,h:452},STONE_R=16;
export function makeStone(team,x,y){return{team,x,y,vx:0,vy:0,spin:0,alive:true,moving:false,trail:[]};}
export function speed(s){return Math.hypot(s.vx,s.vy);}
export function stepStones(stones,dt,ice,sweeping,active){
  let any=false;
  for(const s of stones){ if(!s.alive)continue; const sp=speed(s); if(sp<2){s.vx=s.vy=0;s.moving=false;continue;}
    any=true;s.moving=true;
    const swept=sweeping&&s===active;
    const friction=ice.friction*(swept?0.42:1);              // brushing warms ice: stone travels farther
    const curl=ice.curl*s.spin*(swept?0.35:1)*(sp>40?1:1.7); // curl grows as stone slows; sweeping straightens
    const ux=s.vx/sp,uy=s.vy/sp;
    s.vx+=(-ux*friction-uy*curl)*dt; s.vy+=(-uy*friction+ux*curl)*dt;
    s.x+=s.vx*dt; s.y+=s.vy*dt;
    if(s===active&&(s.trail.length===0||Math.hypot(s.x-s.trail.at(-1).x,s.y-s.trail.at(-1).y)>9))s.trail.push({x:s.x,y:s.y,swept});
    if(s.x>SHEET.x+SHEET.w+30||s.y<SHEET.y-8||s.y>SHEET.y+SHEET.h+8)s.alive=false;s.vx=s.vy=0; // out of play
  }
  for(let i=0;i<stones.length;i++)for(let j=i+1;j<stones.length;j++){
    const a=stones[i],b=stones[j]; if(!a.alive||!b.alive)continue;
    const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy),min=STONE_R*2;
    if(d>0&&d<min){const nx=dx/d,ny=dy/d,push=(min-d)/2;a.x-=nx*push;a.y-=ny*push;b.x+=nx*push;b.y+=ny*push;
      const rel=(a.vx-b.vx)*nx+(a.vy-b.vy)*ny;
      if(rel>0){const e=0.92;a.vx-=rel*e*nx;a.vy-=rel*e*ny;b.vx+=rel*e*nx;b.vy+=rel*e*ny;
        a.hit=true;b.hit=true;}}
  }
  return any;
}
export function scoreEnd(stones){
  const inHouse=stones.filter(s=>s.alive&&Math.hypot(s.x-HOUSE.x,s.y-HOUSE.y)<=HOUSE.r+STONE_R)
    .map(s=>({team:s.team,d:Math.hypot(s.x-HOUSE.x,s.y-HOUSE.y)})).sort((a,b)=>a.d-b.d);
  if(!inHouse.length)return{team:null,points:0,closest:null};
  const winner=inHouse[0].team;let points=0;
  for(const s of inHouse){if(s.team!==winner)break;points++;}
  return{team:winner,points,closest:inHouse[0]};
}
export function previewPath(x,y,angle,power,spin,ice){
  const pts=[];let px=x,py=y,vx=Math.cos(angle)*power,vy=Math.sin(angle)*power;const dt=0.09;
  for(let i=0;i<90;i++){const sp=Math.hypot(vx,vy);if(sp<8)break;const ux=vx/sp,uy=vy/sp,c=ice.curl*spin*(sp>40?1:1.7);
    vx+=(-ux*ice.friction-uy*c)*dt;vy+=(-uy*ice.friction+ux*c)*dt;px+=vx*dt;py+=vy*dt;pts.push({x:px,y:py});}
  return pts;
}
