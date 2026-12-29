// Rendering: TRUE 3D perspective arena (projected 3D world, cylinder stones,
// standing sweeper, lantern posts, boards) — Pascal-modelled arena, soft senja light.
import{HOUSE,SHEET,STONE_R,previewPath}from'./physics.js';
const RED='#d63a2f',YEL='#f4b41a',INK='#17324f';
// 3D projection: world x = down-sheet (hack->house), y = across sheet, z = height.
export function proj(x,y,z=0){
  const t=(x-SHEET.x)/SHEET.w;                 // depth 0 near .. 1 far
  const s=1.28-0.52*t;                          // perspective scale
  return{x:150+(x-SHEET.x)*0.68+(y-318)*0.40*s,
         y:505-(x-SHEET.x)*0.24+(y-318)*0.52*s-z*s,s,t};
}
function rr(c,x,y,w,h,r){c.beginPath();c.roundRect(x,y,w,h,r);}
function txt(c,s,x,y,size,color='#fff',align='left',bold=800){c.fillStyle=color;c.font=`${bold} ${size}px Verdana,Arial`;c.textAlign=align;c.textBaseline='middle';c.fillText(s,x,y);}
function poly(c,pts,fill,stroke,lw=2){c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.closePath();
  if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke();}}
function ellipseAt(c,x,y,rx,ry,rot,fill,stroke){c.beginPath();c.ellipse(x,y,rx,ry,rot,0,7);
  if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=2.5;c.stroke();}}

export function drawStone3D(c,s,hero=false){
  const p=proj(s.x,s.y),r=(hero?46:STONE_R+9)*p.s,h=r*0.52;
  c.fillStyle='rgba(20,50,90,.32)';c.beginPath();c.ellipse(p.x+r*.18,p.y+r*.30,r*1.05,r*.36,-.32,0,7);c.fill(); // shadow
  // cylinder body (granite side, lit left)
  const g=c.createLinearGradient(p.x-r,p.y,p.x+r,p.y);
  g.addColorStop(0,'#c7d2da');g.addColorStop(.45,'#7e8d99');g.addColorStop(1,'#46545f');
  c.fillStyle=g;c.beginPath();
  c.ellipse(p.x,p.y,r,r*.42,-.32,Math.PI*.95,Math.PI*2.02);
  c.lineTo(p.x+r*.94,p.y-h+r*.30);c.ellipse(p.x,p.y-h,r,r*.42,-.32,0,Math.PI,true);c.closePath();c.fill();
  c.strokeStyle='rgba(30,45,60,.65)';c.lineWidth=2;c.stroke();
  // polished top face
  const tg=c.createRadialGradient(p.x-r*.35,p.y-h-r*.15,r*.1,p.x,p.y-h,r);
  tg.addColorStop(0,'#ffffff');tg.addColorStop(.6,'#b9c6cf');tg.addColorStop(1,'#74838e');
  ellipseAt(c,p.x,p.y-h,r,r*.42,-.32,tg,'#3c4a55');
  ellipseAt(c,p.x,p.y-h,r*.70,r*.30,-.32,s.team==='red'?RED:YEL,'rgba(255,255,255,.9)');
  // handle: upright grip with posts (real curling stone)
  c.save();c.translate(p.x,p.y-h);c.rotate(-.32);
  c.fillStyle='#5b6a75';rr(c,-r*.52,-r*.30,r*.16,r*.34,4);c.fill();rr(c,r*.36,-r*.30,r*.16,r*.34,4);c.fill();
  c.fillStyle=s.team==='red'?'#a8231a':'#b97e06';rr(c,-r*.58,-r*.46,r*1.16,r*.24,r*.11);c.fill();
  c.fillStyle='rgba(255,255,255,.75)';rr(c,-r*.50,-r*.43,r*.72,r*.08,4);c.fill();
  c.restore();
  if(hero){c.strokeStyle='#fff';c.lineWidth=3.5;c.setLineDash([8,6]);
    c.beginPath();c.ellipse(p.x,p.y-h*.4,r+11,(r+11)*.48,-.32,0,7);c.stroke();c.setLineDash([]);}
}
function sweeper3D(c,wx,wy,active,scale=1){
  const p=proj(wx,wy),s=p.s*scale,u=54*s; // figure height unit
  c.fillStyle='rgba(20,50,90,.30)';c.beginPath();c.ellipse(p.x,p.y+4,u*.62,u*.16,-.3,0,7);c.fill();
  c.lineCap='round';
  c.strokeStyle='#24476e';c.lineWidth=u*.20; // legs in stride
  c.beginPath();c.moveTo(p.x,p.y-u*.95);c.lineTo(p.x-u*.42,p.y);c.moveTo(p.x,p.y-u*.95);c.lineTo(p.x+u*.48,p.y-u*.06);c.stroke();
  c.fillStyle='#17324f';ellipseAt(c,p.x-u*.46,p.y+2,u*.22,u*.08,0,'#17324f');ellipseAt(c,p.x+u*.54,p.y-u*.04,u*.22,u*.08,0,'#17324f');
  const jg=c.createLinearGradient(p.x-u*.4,0,p.x+u*.4,0);jg.addColorStop(0,'#e8503f');jg.addColorStop(1,'#a8231a');
  c.strokeStyle=jg;c.lineWidth=u*.34;c.beginPath();c.moveTo(p.x-u*.10,p.y-u*1.72);c.lineTo(p.x,p.y-u*.92);c.stroke(); // jacket torso leaning
  c.fillStyle='#ffd166';c.beginPath();c.arc(p.x-u*.02,p.y-u*1.28,u*.10,0,7);c.fill(); // chest badge
  c.fillStyle='#f2c49b';c.beginPath();c.arc(p.x-u*.16,p.y-u*1.98,u*.27,0,7);c.fill(); // head
  c.fillStyle='#17324f';c.beginPath();c.arc(p.x-u*.16,p.y-u*2.06,u*.28,Math.PI,0);c.fill();
  rr(c,p.x-u*.16,p.y-u*2.10,u*.52,u*.11,4);c.fill(); // cap brim toward stone
  c.strokeStyle='#f2c49b';c.lineWidth=u*.15; // arms down to broom
  c.beginPath();c.moveTo(p.x-u*.06,p.y-u*1.55);c.lineTo(p.x+u*.62,p.y-u*.78);
  c.moveTo(p.x,p.y-u*1.38);c.lineTo(p.x+u*.78,p.y-u*.58);c.stroke();
  c.strokeStyle='#8a5a2b';c.lineWidth=u*.11;c.beginPath();c.moveTo(p.x+u*.42,p.y-u*1.02);c.lineTo(p.x+u*1.02,p.y-u*.16);c.stroke();
  c.save();c.translate(p.x+u*1.02,p.y-u*.14);c.rotate(-.32);
  c.fillStyle=active?'#ffb703':'#e9c46a';rr(c,-u*.42,-u*.10,u*.84,u*.24,5);c.fill();
  c.strokeStyle='#8a5a2b';c.lineWidth=2.5;for(let i=0;i<7;i++){c.beginPath();c.moveTo(-u*.36+i*u*.12,u*.14);c.lineTo(-u*.40+i*u*.12,u*.30);c.stroke();}
  c.restore();
  if(active){c.strokeStyle='rgba(255,183,3,.85)';c.lineWidth=4;
    for(let i=0;i<3;i++){c.beginPath();c.arc(p.x+u*1.02,p.y-u*.05,u*(.55+i*.22),-.4,.9);c.stroke();}}
}
function lanternPost(c,wx,wy,hgt,col){
  const b=proj(wx,wy),t=proj(wx,wy,hgt);
  c.strokeStyle='#3a2c20';c.lineWidth=5*b.s;c.beginPath();c.moveTo(b.x,b.y);c.lineTo(t.x,t.y);c.stroke();
  const g=c.createRadialGradient(t.x,t.y,2,t.x,t.y,34*b.s);
  g.addColorStop(0,col);g.addColorStop(1,'rgba(255,190,80,0)');
  c.fillStyle=g;c.beginPath();c.arc(t.x,t.y,34*b.s,0,7);c.fill();
  c.fillStyle=col;c.beginPath();c.ellipse(t.x,t.y,13*b.s,17*b.s,0,0,7);c.fill();
  c.strokeStyle='#8a5a2b';c.lineWidth=2;c.stroke();
  c.beginPath();c.moveTo(t.x-10*b.s,t.y);c.lineTo(t.x+10*b.s,t.y);c.stroke();
}
function boards3D(c){
  const ads=[['SENJA CUP','#c0392b'],['ES TEH 88','#147d64'],['BATU GRANIT','#24476e'],['LAMPU KOTA','#7d3c98'],['KOPI SENJA','#8a5a2b'],['ICE & CO','#0e7490']];
  // far board behind house + near board bottom, both in perspective
  ads.forEach((a,i)=>{
    const x0=SHEET.x+40+i*196,x1=x0+188;
    const p1=proj(x0,SHEET.y-34,0),p2=proj(x1,SHEET.y-34,0),p3=proj(x1,SHEET.y-34,44),p4=proj(x0,SHEET.y-34,44);
    poly(c,[p1,p2,p3,p4],a[1],'rgba(255,255,255,.7)',2);
    txt(c,a[0],(p1.x+p2.x)/2,(p1.y+p3.y)/2,Math.max(11,17*p1.s),'#fff','center');
  });
  // crowd silhouettes behind far board
  for(let i=0;i<70;i++){const wx=SHEET.x+30+((i*167)%1140),p=proj(wx,SHEET.y-58,52+((i*37)%26));
    c.fillStyle=['#ffd166','#ef476f','#06d6a0','#8ecbff','#f4f1de'][i%5];
    c.beginPath();c.arc(p.x,p.y,6*p.s,0,7);c.fill();
    c.fillStyle='#f2c49b';c.beginPath();c.arc(p.x,p.y-9*p.s,4.5*p.s,0,7);c.fill();}
}
export function render(c,G){
  const W=1280,H=720;
  // soft senja sky + distant hills/trees
  const sky=c.createLinearGradient(0,0,0,430);
  sky.addColorStop(0,'#7fb2dd');sky.addColorStop(.55,'#f6c99b');sky.addColorStop(1,'#f9e2c0');
  c.fillStyle=sky;c.fillRect(0,0,W,H);
  c.fillStyle='rgba(255,214,140,.9)';c.beginPath();c.arc(1120,120,42,0,7);c.fill();
  c.fillStyle='rgba(255,190,110,.35)';c.beginPath();c.arc(1120,120,78,0,7);c.fill();
  c.fillStyle='#6d8fae';c.beginPath();c.moveTo(0,330);
  [180,300,470,650,850,1030,1280].forEach((x,i)=>c.lineTo(x,300-((i*53)%70)));c.lineTo(1280,360);c.lineTo(0,360);c.fill();
  for(let i=0;i<26;i++){const x=20+i*50,y=338+((i*29)%18);
    c.fillStyle='#3f6b4f';c.beginPath();c.moveTo(x,y-44);c.lineTo(x-15,y);c.lineTo(x+15,y);c.fill();
    c.fillStyle='#5b4632';c.fillRect(x-3,y,6,12);}
  c.fillStyle='#33506e';c.fillRect(0,352,W,H-352); // arena floor around sheet

  c.save();
  if(G.zoom){const hp=proj(HOUSE.x,HOUSE.y);c.translate(640,380);c.scale(1.5,1.5);c.translate(-hp.x,-hp.y);}
  boards3D(c);
  // near foreground boards (bottom edge, perspective) + crowd heads
  const nearAds=[['HAMMER SENJA','#a8231a'],['PASCAL ARENA','#24476e'],['SENJA CUP FINAL','#147d64']];
  nearAds.forEach((a,i)=>{const x=700+i*196;c.fillStyle=a[1];rr(c,x,566,188,34,7);c.fill();
    c.strokeStyle='rgba(255,255,255,.75)';c.lineWidth=2;c.stroke();txt(c,a[0],x+94,583,16,'#fff','center');});
  for(let i=0;i<36;i++){const x=716+((i*61)%540),y=548+((i*23)%14);
    c.fillStyle=['#ffd166','#ef476f','#06d6a0','#8ecbff'][i%4];c.beginPath();c.arc(x,y,6,0,7);c.fill();
    c.fillStyle='#f2c49b';c.beginPath();c.arc(x,y-9,4.5,0,7);c.fill();}
  // ice sheet as 3D slab: side face + top face
  const c1=proj(SHEET.x,SHEET.y),c2=proj(SHEET.x+SHEET.w,SHEET.y),
        c3=proj(SHEET.x+SHEET.w,SHEET.y+SHEET.h),c4=proj(SHEET.x,SHEET.y+SHEET.h);
  const d1=proj(SHEET.x,SHEET.y+SHEET.h,-26),d2=proj(SHEET.x+SHEET.w,SHEET.y+SHEET.h,-26);
  poly(c,[c4,c3,d2,d1],'#8fb8cf','#5d84a0',2);                    // slab front face
  const ice=c.createLinearGradient(c1.x,c1.y,c3.x,c3.y);
  ice.addColorStop(0,'#eaf7ff');ice.addColorStop(.55,'#c4e7f8');ice.addColorStop(1,'#e2f4ff');
  poly(c,[c1,c2,c3,c4],ice,'#ffffff',5);
  c.save();poly(c,[c1,c2,c3,c4],null);c.clip();
  // ice sparkle + skate arcs in plane
  for(let i=0;i<650;i++){const p=proj(SHEET.x+((i*173)%SHEET.w),SHEET.y+((i*97)%SHEET.h));
    c.fillStyle=i%3?'rgba(255,255,255,.55)':'rgba(110,175,220,.35)';
    c.beginPath();c.arc(p.x,p.y,1.7*p.s,0,7);c.fill();}
  c.strokeStyle='rgba(120,180,225,.35)';c.lineWidth=2;
  for(let i=0;i<7;i++){const a=proj(180+i*140,SHEET.y+60),b=proj(420+i*130,SHEET.y+SHEET.h-50);
    c.beginPath();c.moveTo(a.x,a.y);c.quadraticCurveTo((a.x+b.x)/2,(a.y+b.y)/2-46,b.x,b.y);c.stroke();}
  // sheet lines in plane
  const line=(x1,y1,x2,y2,col='rgba(36,71,110,.6)',w=3)=>{const a=proj(x1,y1),b=proj(x2,y2);
    c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke();};
  line(HOUSE.x,SHEET.y+8,HOUSE.x,SHEET.y+SHEET.h-8);              // tee
  line(HOUSE.x-HOUSE.r-52,SHEET.y+8,HOUSE.x-HOUSE.r-52,SHEET.y+SHEET.h-8,'rgba(214,58,47,.75)',4); // hog
  line(205,SHEET.y+8,205,SHEET.y+SHEET.h-8);                      // hack
  line(SHEET.x+10,HOUSE.y,SHEET.x+SHEET.w-10,HOUSE.y);           // centre
  const hog=proj(HOUSE.x-HOUSE.r-52,SHEET.y+SHEET.h-26);
  txt(c,'HOG LINE',hog.x,hog.y,15,INK,'center');
  const fg=proj(HOUSE.x-250,SHEET.y+64);txt(c,'FREE-GUARD ZONE',fg.x,fg.y,15,'#7d3c98','center');
  const club=proj(430,250);txt(c,'SENJA',club.x,club.y,54*club.s,'rgba(47,111,178,.18)','center');
  const club2=proj(430,302);txt(c,'LANTERN CURLING CLUB',club2.x,club2.y,20*club2.s,'rgba(47,111,178,.30)','center');
  // house rings lying in ice plane (perspective ellipses)
  const hp=proj(HOUSE.x,HOUSE.y);
  [[HOUSE.r,'#2f6fb2'],[HOUSE.r*.72,'#ffffff'],[HOUSE.r*.46,'#d63a2f'],[HOUSE.r*.2,'#ffffff']].forEach(([r,col])=>{
    ellipseAt(c,hp.x,hp.y,r*0.92*hp.s,r*0.56*hp.s,-.32,col,'rgba(23,50,79,.4)');});
  c.fillStyle=INK;c.beginPath();c.arc(hp.x,hp.y,7,0,7);c.fill();
  txt(c,'THE HOUSE',hp.x,hp.y+HOUSE.r*.62*hp.s+16,17,INK,'center');
  // brush trail on ice
  for(const s of G.stones)if(s.trail&&s.trail.length>1){c.lineCap='round';
    for(let i=1;i<s.trail.length;i++){const a=proj(s.trail[i-1].x,s.trail[i-1].y),b=proj(s.trail[i].x,s.trail[i].y);
      c.strokeStyle=s.trail[i].swept?'rgba(255,183,3,.9)':'rgba(255,255,255,.7)';
      c.lineWidth=(s.trail[i].swept?14:8)*b.s;c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke();}}
  // aim preview on ice
  if(G.phase==='aim'&&G.turn==='red'){
    const pts=previewPath(G.hero.x,G.hero.y,G.angle,G.power,G.spin,G.ice);
    c.fillStyle='#17324f';pts.forEach((q,i)=>{if(i%2===0){const p=proj(q.x,q.y);
      c.beginPath();c.arc(p.x,p.y,5*p.s,0,7);c.fill();}});
    const tp=proj(G.target.x,G.target.y);
    c.strokeStyle='#c0392b';c.lineWidth=4;c.beginPath();c.ellipse(tp.x,tp.y,26,16,-.32,0,7);c.stroke();
    c.beginPath();c.moveTo(tp.x-34,tp.y);c.lineTo(tp.x+34,tp.y);c.moveTo(tp.x,tp.y-22);c.lineTo(tp.x,tp.y+22);c.stroke();
  }
  c.restore();
  // lantern posts along both sides (near ones taller = depth)
  const cols=['#ffcf5c','#ff8fa3','#7fe0c3','#8ecbff'];
  for(let i=0;i<6;i++){const wx=SHEET.x+90+i*215;
    lanternPost(c,wx,SHEET.y-78,104,cols[i%4]);}

  // stones sorted far->near so foreground overlaps correctly
  const sorted=[...G.stones].filter(s=>s.alive).sort((a,b)=>b.x-a.x);
  for(const s of sorted)if(s!==G.hero)drawStone3D(c,s,false);
  if(G.hero&&G.hero.alive)drawStone3D(c,G.hero,true);
  if(G.sweeperOn&&G.hero)sweeper3D(c,G.hero.x+34,G.hero.y+52,G.sweeping,G.heroBig?1.15:1);
  c.restore();

  // HUD (slim, never covering hero centre)
  c.fillStyle='rgba(15,35,60,.93)';rr(c,14,10,1252,56,14);c.fill();c.strokeStyle='#ffd166';c.lineWidth=3;c.stroke();
  txt(c,'🏮 HAMMER SENJA 3D',28,38,26,'#ffd166');
  txt(c,`END ${G.end}/8`,392,38,25);
  txt(c,`🔴 YOU ${G.score.red}`,540,38,25,'#ff9d94');
  txt(c,`🟡 ${G.skip.name.split(' ').at(-1).toUpperCase()} ${G.score.yellow}`,712,38,25,'#ffd166');
  txt(c,`🔨 HAMMER: ${G.hammer==='red'?'YOU':'RIVAL'}`,958,38,22,'#7fe0c3');
  c.fillStyle='rgba(15,35,60,.85)';rr(c,384,72,190,24,12);c.fill();rr(c,696,72,190,24,12);c.fill();
  for(let i=0;i<8;i++){c.fillStyle=i<G.left.red?RED:'rgba(255,255,255,.25)';c.beginPath();c.arc(400+i*22,84,8,0,7);c.fill();
    c.fillStyle=i<G.left.yellow?YEL:'rgba(255,255,255,.25)';c.beginPath();c.arc(712+i*22,84,8,0,7);c.fill();}
  c.fillStyle='rgba(15,35,60,.92)';rr(c,14,618,760,88,14);c.fill();c.strokeStyle='#8ecbff';c.lineWidth=2;c.stroke();
  txt(c,G.message,30,642,21,'#fff');txt(c,G.sub,30,674,17,'#bfe3ff','left',600);
  c.fillStyle='rgba(15,35,60,.92)';rr(c,788,618,478,88,14);c.fill();c.strokeStyle='#ffd166';c.stroke();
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
