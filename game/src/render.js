// Rendering: top-down lantern rink, big hero stone + sweeper, dense readable HUD.
import{HOUSE,SHEET,STONE_R,previewPath}from'./physics.js';
const RED='#d63a2f',YEL='#f4b41a',INK='#17324f';
function rr(c,x,y,w,h,r){c.beginPath();c.roundRect(x,y,w,h,r);}
function txt(c,s,x,y,size,color='#fff',align='left',bold=800){c.fillStyle=color;c.font=`${bold} ${size}px Verdana,Arial`;c.textAlign=align;c.textBaseline='middle';c.fillText(s,x,y);}
export function drawStone(c,s,r=STONE_R,hero=false){
  c.save();c.translate(s.x,s.y);
  c.fillStyle='rgba(20,50,80,.28)';c.beginPath();c.ellipse(4,r*0.72,r*1.02,r*0.42,0,0,7);c.fill();
  const g=c.createRadialGradient(-r*.35,-r*.4,r*.15,0,0,r);g.addColorStop(0,'#f2f5f7');g.addColorStop(.55,'#9aa7b1');g.addColorStop(1,'#5d6b76');
  c.fillStyle=g;c.beginPath();c.arc(0,0,r,0,7);c.fill();c.lineWidth=2;c.strokeStyle='#3c4a55';c.stroke();
  c.fillStyle='#78858f';c.beginPath();c.arc(0,0,r*.68,0,7);c.fill();
  c.fillStyle=s.team==='red'?RED:YEL;c.beginPath();c.arc(0,0,r*.52,0,7);c.fill();
  c.strokeStyle='rgba(255,255,255,.85)';c.lineWidth=r*.09;c.beginPath();c.arc(0,0,r*.52,0,7);c.stroke();
  c.save();c.rotate(s.spinAngle||0);c.fillStyle='#fff';rr(c,-r*.42,-r*.13,r*.84,r*.26,r*.12);c.fill();
  c.fillStyle=s.team==='red'?RED:'#8a5a00';c.beginPath();c.arc(r*.3,0,r*.13,0,7);c.fill();c.restore();
  if(hero){c.strokeStyle='#fff';c.lineWidth=3;c.setLineDash([7,6]);c.beginPath();c.arc(0,0,r+8,0,7);c.stroke();c.setLineDash([]);}
  c.restore();
}
function sweeper(c,x,y,flip,active){
  c.save();c.translate(x,y);c.scale(flip,1);
  c.fillStyle='rgba(20,50,80,.25)';c.beginPath();c.ellipse(0,44,34,10,0,0,7);c.fill();
  c.strokeStyle='#24476e';c.lineWidth=11;c.lineCap='round';
  c.beginPath();c.moveTo(0,8);c.lineTo(-16,42);c.moveTo(0,8);c.lineTo(18,40);c.stroke(); // legs
  c.strokeStyle=RED;c.lineWidth=17;c.beginPath();c.moveTo(-4,-34);c.lineTo(2,10);c.stroke(); // jacket
  c.fillStyle='#f2c49b';c.beginPath();c.arc(-6,-50,14,0,7);c.fill(); // head
  c.fillStyle='#17324f';c.beginPath();c.arc(-6,-56,14,Math.PI,0);c.fill();rr(c,-22,-58,34,7,3);c.fill(); // cap
  c.strokeStyle='#f2c49b';c.lineWidth=8;c.beginPath();c.moveTo(0,-24);c.lineTo(34,6);c.moveTo(-2,-14);c.lineTo(26,16);c.stroke(); // arms
  c.strokeStyle='#8a5a2b';c.lineWidth=6;c.beginPath();c.moveTo(20,-2);c.lineTo(58,38);c.stroke(); // broom shaft
  c.fillStyle=active?'#ffb703':'#e9c46a';rr(c,44,32,42,17,5);c.fill();c.strokeStyle='#8a5a2b';c.lineWidth=2;
  for(let i=0;i<6;i++){c.beginPath();c.moveTo(48+i*7,49);c.lineTo(46+i*7,60);c.stroke();}
  c.restore();
}
function lanterns(c){
  for(let i=0;i<16;i++){const x=70+i*76,y=78+Math.sin(i*1.7)*5;
    c.strokeStyle='rgba(23,50,79,.5)';c.lineWidth=2;c.beginPath();c.moveTo(x-38,64);c.quadraticCurveTo(x,y-16,x+38,64);c.stroke();
    const col=['#ffcf5c','#ff8fa3','#7fe0c3','#8ecbff'][i%4];
    const g=c.createRadialGradient(x,y,2,x,y,24);g.addColorStop(0,col);g.addColorStop(1,'rgba(255,200,80,0)');
    c.fillStyle=g;c.beginPath();c.arc(x,y,24,0,7);c.fill();
    c.fillStyle=col;c.beginPath();c.ellipse(x,y,11,14,0,0,7);c.fill();c.strokeStyle='#8a5a2b';c.lineWidth=2;c.stroke();}
}
function boards(c){
  const ads=[['SENJA CUP','#c0392b'],['ES TEH 88','#147d64'],['BATU GRANIT','#24476e'],['LAMPU KOTA','#7d3c98'],['KOPI SENJA','#8a5a2b'],['ICE & CO','#0e7490']];
  ads.forEach((a,i)=>{const x=52+i*198;c.fillStyle=a[1];rr(c,x,548,188,30,6);c.fill();txt(c,a[0],x+94,564,17,'#fff','center');});
  for(let i=0;i<90;i++){const x=56+((i*137)%1170),y=586+((i*53)%22);c.fillStyle=['#ffd166','#ef476f','#06d6a0','#8ecbff','#fff'][i%5];
    c.beginPath();c.arc(x,y,5,0,7);c.fill();c.fillStyle='#f2c49b';c.beginPath();c.arc(x,y-8,4,0,7);c.fill();}
}
export function render(c,G){
  const W=1280,H=720;
  const bg=c.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#2b4a73');bg.addColorStop(.35,'#7fb6d9');bg.addColorStop(1,'#17324f');
  c.fillStyle=bg;c.fillRect(0,0,W,H);lanterns(c);
  // sheet
  c.save();if(G.zoom){c.translate(640,360);c.scale(1.55,1.55);c.translate(-HOUSE.x,-HOUSE.y);}
  const ice=c.createLinearGradient(SHEET.x,0,SHEET.x+SHEET.w,0);ice.addColorStop(0,'#dff3fb');ice.addColorStop(.6,'#bfe6f7');ice.addColorStop(1,'#eaf8ff');
  c.fillStyle='rgba(10,30,55,.35)';rr(c,SHEET.x+6,SHEET.y+10,SHEET.w,SHEET.h,26);c.fill();
  c.fillStyle=ice;rr(c,SHEET.x,SHEET.y,SHEET.w,SHEET.h,26);c.fill();c.lineWidth=5;c.strokeStyle='#fff';c.stroke();
  c.save();rr(c,SHEET.x,SHEET.y,SHEET.w,SHEET.h,26);c.clip();
  for(let i=0;i<700;i++){const x=SHEET.x+((i*173)%SHEET.w),y=SHEET.y+((i*97)%SHEET.h);
    c.fillStyle=i%3?'rgba(255,255,255,.5)':'rgba(120,180,220,.35)';c.beginPath();c.arc(x,y,1.6,0,7);c.fill();}
  // lines
  c.strokeStyle='rgba(36,71,110,.55)';c.lineWidth=3;
  [[HOUSE.x,'TEE'],[HOUSE.x-HOUSE.r-52,'HOG'],[205,'HACK']].forEach(([x])=>{c.beginPath();c.moveTo(x,SHEET.y+8);c.lineTo(x,SHEET.y+SHEET.h-8);c.stroke();});
  c.beginPath();c.moveTo(SHEET.x+10,HOUSE.y);c.lineTo(SHEET.x+SHEET.w-10,HOUSE.y);c.stroke();
  txt(c,'HOG LINE',HOUSE.x-HOUSE.r-52,SHEET.y+SHEET.h-22,15,INK,'center');txt(c,'FREE-GUARD ZONE',HOUSE.x-230,SHEET.y+24,15,'#7d3c98','center');txt(c,'SENJA',430,250,64,'rgba(47,111,178,.16)','center');txt(c,'LANTERN CURLING CLUB',430,300,22,'rgba(47,111,178,.28)','center');
  // house rings
  [[HOUSE.r,'#2f6fb2'],[HOUSE.r*.72,'#ffffff'],[HOUSE.r*.46,'#d63a2f'],[HOUSE.r*.2,'#ffffff']].forEach(([r,col])=>{
    c.fillStyle=col;c.beginPath();c.arc(HOUSE.x,HOUSE.y,r,0,7);c.fill();c.lineWidth=3;c.strokeStyle='rgba(23,50,79,.35)';c.stroke();});
  c.fillStyle=INK;c.beginPath();c.arc(HOUSE.x,HOUSE.y,7,0,7);c.fill();
  txt(c,'THE HOUSE',HOUSE.x,HOUSE.y+HOUSE.r+24,17,INK,'center');
  // brush trail
  for(const s of G.stones)if(s.trail&&s.trail.length>1){c.lineCap='round';
    for(let i=1;i<s.trail.length;i++){c.strokeStyle=s.trail[i].swept?'rgba(255,183,3,.85)':'rgba(255,255,255,.65)';
      c.lineWidth=s.trail[i].swept?13:7;c.beginPath();c.moveTo(s.trail[i-1].x,s.trail[i-1].y);c.lineTo(s.trail[i].x,s.trail[i].y);c.stroke();}}
  // aim preview
  if(G.phase==='aim'&&G.turn==='red'){
    const pts=previewPath(G.hero.x,G.hero.y,G.angle,G.power,G.spin,G.ice);
    c.fillStyle='#17324f';pts.forEach((p,i)=>{if(i%2===0){c.beginPath();c.arc(p.x,p.y,4.5,0,7);c.fill();}});
    c.strokeStyle=RED;c.lineWidth=3;c.setLineDash([8,7]);c.beginPath();c.moveTo(G.hero.x,G.hero.y);
    c.lineTo(G.hero.x+Math.cos(G.angle)*150,G.hero.y+Math.sin(G.angle)*150);c.stroke();c.setLineDash([]);
    c.strokeStyle='#c0392b';c.lineWidth=4;c.beginPath();c.arc(G.target.x,G.target.y,22,0,7);c.stroke();
    c.beginPath();c.moveTo(G.target.x-30,G.target.y);c.lineTo(G.target.x+30,G.target.y);c.moveTo(G.target.x,G.target.y-30);c.lineTo(G.target.x,G.target.y+30);c.stroke();
  }
  for(const s of G.stones)if(s.alive&&s!==G.hero)drawStone(c,s);
  if(G.hero&&G.hero.alive)drawStone(c,G.hero,G.heroBig?34:STONE_R,true);
  if(G.sweeperOn)sweeper(c,G.hero.x+52,G.hero.y+58,1,G.sweeping);
  if(G.phase==='aim')sweeper(c,150,430,1,false);
  c.restore();c.restore();
  boards(c);
  // HUD top
  c.fillStyle='rgba(15,35,60,.92)';rr(c,14,10,1252,58,14);c.fill();c.strokeStyle='#ffd166';c.lineWidth=3;c.stroke();
  txt(c,'🏮 HAMMER SENJA',28,39,27,'#ffd166');
  txt(c,`END ${G.end}/8`,360,39,25);
  txt(c,`🔴 YOU ${G.score.red}`,520,39,25,'#ff9d94');
  txt(c,`🟡 ${G.skip.name.split(' ').at(-1).toUpperCase()} ${G.score.yellow}`,700,39,25,'#ffd166');
  txt(c,`🔨 HAMMER: ${G.hammer==='red'?'YOU':'RIVAL'}`,945,39,22,'#7fe0c3');
  // stones remaining pips
  c.fillStyle='rgba(15,35,60,.85)';rr(c,352,74,190,24,12);c.fill();rr(c,684,74,190,24,12);c.fill();
  for(let i=0;i<8;i++){c.fillStyle=i<G.left.red?RED:'rgba(255,255,255,.25)';c.beginPath();c.arc(368+i*22,86,8,0,7);c.fill();
    c.fillStyle=i<G.left.yellow?YEL:'rgba(255,255,255,.25)';c.beginPath();c.arc(700+i*22,86,8,0,7);c.fill();}
  // message + shot panel
  c.fillStyle='rgba(15,35,60,.9)';rr(c,14,618,760,88,14);c.fill();c.strokeStyle='#8ecbff';c.lineWidth=2;c.stroke();
  txt(c,G.message,30,642,21,'#fff');txt(c,G.sub,30,674,17,'#bfe3ff','left',600);
  c.fillStyle='rgba(15,35,60,.9)';rr(c,788,618,478,88,14);c.fill();c.strokeStyle='#ffd166';c.stroke();
  txt(c,`SHOT: ${G.call.toUpperCase()}   CURL ${G.spin>0?'IN ⟳':'OUT ⟲'}`,806,640,20,'#ffd166');
  txt(c,'WEIGHT',806,676,16,'#bfe3ff');c.fillStyle='rgba(255,255,255,.25)';rr(c,892,666,300,18,9);c.fill();
  c.fillStyle=G.power>430?RED:G.power>300?'#ffb703':'#06d6a0';rr(c,892,666,300*Math.min(1,(G.power-180)/360),18,9);c.fill();
  txt(c,`${G.ice.name} ice · takeouts ${G.stats.takeouts} · in house ${G.stats.inHouse}`,806,700,15,'#dceeff','left',600);
  if(G.banner){c.fillStyle='rgba(15,35,60,.88)';rr(c,290,238,700,190,22);c.fill();c.strokeStyle='#ffd166';c.lineWidth=4;c.stroke();
    txt(c,G.banner.title,640,292,44,'#ffd166','center');txt(c,G.banner.line,640,348,24,'#fff','center');
    txt(c,G.banner.hint,640,396,19,'#bfe3ff','center',600);}
  if(G.arena&&G.arenaImg.complete){c.fillStyle='rgba(15,35,60,.94)';rr(c,190,96,900,540,20);c.fill();c.strokeStyle='#ffd166';c.lineWidth=4;c.stroke();
    c.drawImage(G.arenaImg,214,150,852,400);txt(c,'ARENA 3D — modelled in Pascal Editor',640,124,26,'#ffd166','center');
    txt(c,'Hero stone · sweeper · house · lanterns — click ARENA 3D again to play',640,590,19,'#fff','center',600);}
  if(G.paused)txt(c,'⏸ PAUSED — P to resume',640,150,34,'#fff','center');
}
