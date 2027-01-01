// 手繪場景產生器：用程式畫出水彩筆觸的四季、窗戶與貓。改顏色就改 SEASONS / CATS。
let R; const seed=n=>{R=()=>{n|=0;n=n+0x6D2B79F5|0;let t=Math.imul(n^n>>>15,1|n);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const r=(a,b)=>a+(b-a)*R(), pick=a=>a[Math.floor(R()*a.length)];
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const mix=(a,b,t)=>{const x=typeof a=='string'?rgb(a):a,y=typeof b=='string'?rgb(b):b;return x.map((v,i)=>v+(y[i]-v)*t)};
const css=(c,a=1)=>{c=typeof c=='string'?rgb(c):c;return`rgba(${c.map(v=>Math.max(0,Math.min(255,v|0))).join()},${a})`};
const jit=(c,j)=>{c=typeof c=='string'?rgb(c):c;const d=r(-j,j);return c.map(v=>v+d+r(-j/3,j/3))};
const grad=(stops,t)=>{t=Math.max(0,Math.min(1,t));const n=stops.length-1,i=Math.min(n-1,Math.floor(t*n));return mix(stops[i],stops[i+1],t*n-i)};
// 一筆：許多細毛組成
function brush(c,x0,y0,x1,y1,w,col,o={}){const dx=x1-x0,dy=y1-y0,L=Math.hypot(dx,dy)||1,nx=-dy/L,ny=dx/L,b=o.bend??r(-.04,.04)*L,n=Math.max(2,w/(o.d||3));c.lineCap='round';
 if(o.solid){c.strokeStyle=css(col);c.lineWidth=w*.9;c.beginPath();c.moveTo(x0,y0);c.quadraticCurveTo((x0+x1)/2+nx*b,(y0+y1)/2+ny*b,x1,y1);c.stroke()}
 for(let i=0;i<n;i++){const f=(i/(n-1)-.5)*w,s=r(0,.12),e=r(.86,1),k=o.taper?1-Math.abs(f/w)*.8:1;c.strokeStyle=css(jit(col,o.j??9),r(.35,o.a??.85));c.lineWidth=r(1,(o.d||3)*1.5);c.beginPath();
 c.moveTo(x0+dx*s+nx*f*k,y0+dy*s+ny*f*k);c.quadraticCurveTo((x0+x1)/2+nx*(f+b),(y0+y1)/2+ny*(f+b),x0+dx*e+nx*f*k,y0+dy*e+ny*f*k);c.stroke()}}
const poly=(p,close=1)=>{const q=new Path2D();q.moveTo(...p[0]);for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i];i==1?q.lineTo((a[0]+b[0])/2,(a[1]+b[1])/2):q.quadraticCurveTo(a[0],a[1],(a[0]+b[0])/2,(a[1]+b[1])/2)}q.lineTo(...p[p.length-1]);close&&q.closePath();return q};
function dab(c,x,y,s,col,a=.9,ang=r(0,6.3),e=.6){c.fillStyle=css(jit(col,10),a);c.beginPath();c.ellipse(x,y,s,s*e,ang,0,6.3);c.fill()}
function blob(c,x,y,s,col,j=7){c.fillStyle=css(col);const p=[];for(let i=0;i<=28;i++){const a=i/28*6.283,k=s+(i%28?r(-s/60,s/60)*j/3:0);p.push([x+Math.cos(a)*k,y+Math.sin(a)*k])}c.fill(poly(p))}

const SEASONS={
 spring:{sky:['#8fd0dc','#c3e4dc','#f7ded8'],sun:['#fff3cf',.15,.66],hill:['#4f9a80','#8cc49a'],far:'#a5cfc4',water:['#b9dfd8','#5fb0b0'],glint:'#fff6e4',shore:['#e9a6b4','#7fb58c','#f2cdd0'],bank:['#cfd3c4','#9fae9f'],trunk:'#6b4a45',leaf:['#f7b9c6','#f090a8','#fde0e4','#e87695'],dens:1,fall:['#f7b9c6','#fde0e4']},
 summer:{sky:['#1f8fc9','#55bfe0','#c9eef0'],sun:['#fff7c2',.15,.60],hill:['#14694f','#3f9a5d'],far:'#6db7b5',water:['#5cc3d3','#1481a6'],glint:'#ffffff',shore:['#2f8a54','#f2f2e6','#1f6f4c'],bank:['#dcd8c2','#a9b2a0'],trunk:'#5a4030',leaf:['#2c8d4b','#57b252','#1a6b43','#9bd05a'],dens:1.25,fall:['#57b252']},
 autumn:{sky:['#e98a3f','#f6b65c','#fbe0a0'],sun:['#fff0b8',.17,.60],hill:['#7d4a4d','#b9674a'],far:'#d99a6c',water:['#f3bd72','#a96a55'],glint:'#ffefb8',shore:['#a5482f','#d9822b','#7b3b34'],bank:['#d6bd9c','#a08372'],trunk:'#4c302b',leaf:['#c8401c','#e06a22','#8f2a1c','#f3a92f'],dens:.85,fall:['#d9531e','#f6bf45']},
 winter:{sky:['#16224f','#2b3d78','#6d78ad'],sun:['#fdf6dd',.45,.84],hill:['#1b2650','#33467c'],far:'#51609a',water:['#5563a0','#1a2756'],glint:'#ffd98a',shore:['#202c58','#2c3a6b','#1a2347'],bank:['#7f89ad','#525d88'],trunk:'#1b1d38',leaf:['#8c97c4','#aeb8da'],dens:.0,fall:[],night:1}
};
const DIM={p:{W:900,H:2100,u:1,b:330,tx:.95},l:{W:2000,H:1250,u:.7,b:235,tx:.80}};
// part：bg 背景、tree 樹、l0/l1 冬天樹上兩組燈
// 不畫的時候也要消耗同樣多的亂數，燈的位置才會對到樹枝
const seedSkip=a=>{const o=document.createElement('canvas').getContext('2d');brush(o,...a.slice(1))};
function boat(c,night){seed(4);const u=1,x=62,y=74,T=night?'#1b1d38':'#6b4a45';c.fillStyle=css(night?'#10193c':'#f6f3e8');c.fill(poly([[x-46,y-12],[x-46,y-12],[x-30,y+12],[x+34,y+12],[x+56,y-16],[x+56,y-16]]));c.fillStyle=css(night?'#ffd98a':'#1d6b57');c.fillRect(x-20,y-34,34,22);if(!night){c.fillStyle='#bfe3dc';c.fillRect(x-14,y-30,9,9);c.fillRect(x+1,y-30,9,9)}brush(c,x+24,y-12,x+24,y-60,3,T);c.fillStyle='#d8412f';c.fill(poly([[x+25,y-60],[x+25,y-60],[x+46,y-53],[x+25,y-46],[x+25,y-46]]))}
function cloud(c){seed(15);for(let i=0;i<46;i++){const f=r(-1,1);dab(c,170+f*130,78-Math.cos(f*1.5)*r(0,40),r(20,40),'#ffffff',.42,0,.5)}}
function fish(c){seed(6);const p=poly([[14,40],[14,40],[50,12],[96,14],[128,36],[96,58],[50,62],[14,40]]);c.fillStyle='#e8622c';c.fill(poly([[108,37],[108,37],[156,6],[146,38],[156,68],[108,39]]));c.fill(poly([[60,16],[60,16],[80,0],[98,18],[98,18]]));c.save();c.clip(p);c.fillStyle='#f08c2a';c.fillRect(0,0,170,80);for(let i=0;i<70;i++){const x=r(10,125),y=r(8,64);brush(c,x,y,x+16,y+r(-3,3),6,y>44?'#fff0dc':pick(['#f08c2a','#e8622c','#f7a94a']),{d:2})}for(const x of[52,84])brush(c,x,8,x+4,66,11,'#fff6e8',{d:2});c.restore();c.fillStyle='#fff';c.beginPath();c.arc(32,33,7,0,7);c.fill();c.fillStyle='#1a1412';c.beginPath();c.arc(31,33,4,0,7);c.fill()}
function scene(c,name,k,part='bg'){const S=SEASONS[name],{W,H,u,b,tx}=DIM[k],F=H-b,shore=F-330*u,cx=W/2;seed(7);if(part=='bg'){
 // 天空
 c.fillStyle=css(S.sky[1]);c.fillRect(0,0,W,H);
 const skyTop=k=='p'?300:0;
 for(let y=-20;y<shore+30;y+=13*u)for(let x=-200;x<W+100;x+=r(120,260)){const t=(y-skyTop)/(shore-skyTop);const yy=y+r(-14,14);brush(c,x,yy,x+r(260,520)*u,yy+r(-22,22)*u,r(26,50)*u,grad(S.sky,t+r(-.05,.05)),{j:6,a:.7,d:4})}
 // 太陽／月亮
 const sx=W*S.sun[1],sy=shore-S.sun[2]*880*u+ (name=='autumn'?70*u:0);
 for(let i=9;i>0;i--){c.fillStyle=css(S.sun[0],.045);c.beginPath();c.arc(sx,sy,(62+i*22)*u,0,7);c.fill()}
 blob(c,sx,sy,60*u,S.sun[0]);
 if(S.night){for(let i=0;i<150;i++){const x=r(0,W),y=r(0,shore-280*u);dab(c,x,y,r(1.2,3.6)*u,'#fff6d8',r(.5,1),0,1)}}
 // 遠山
 const ridge=(pts,h,w,ox)=>pts.map(([x,y])=>[cx+ox+(x-.5)*w*u,shore-y*h*u]);
 let p=ridge([[0,0],[.0,.35],[.15,.55],[.3,.4],[.5,.62],[.7,.5],[.85,.7],[1,.45],[1,0]],230,3000,0);c.save();c.clip(poly(p));c.fillStyle=css(S.far);c.fillRect(0,0,W,H);for(let i=0;i<260;i++){const x=r(0,W),y=shore-r(0,170)*u;brush(c,x,y,x+r(40,130)*u,y+r(10,34)*u,16*u,S.far,{j:8})}c.restore();
 // 觀音山
 p=ridge([[-.1,0],[-.1,.14],[.06,.2],[.15,.34],[.22,.42],[.27,.62],[.31,.66],[.35,.84],[.385,.86],[.42,1.02],[.455,1],[.50,.86],[.54,.84],[.58,.68],[.64,.63],[.71,.46],[.79,.38],[.88,.22],[1.0,.13],[1.15,.06],[1.15,0]],345,1500,-30*u);
 c.save();c.clip(poly(p));c.fillStyle=css(S.hill[0]);c.fillRect(0,0,W,H);
 for(let i=0;i<1500;i++){const x=r(-50,W+50),y=shore-r(0,360)*u,t=(shore-y)/(350*u),lit=(Math.sin(x/(47*u)+t*3)+1)/2;const s=x<cx-60*u?-1:1;brush(c,x,y,x+s*r(24,70)*u,y+r(26,66)*u,r(8,20)*u,mix(S.hill[0],S.hill[1],lit*.75+r(-.1,.25)*(1-t)),{j:7,a:.75})}
 c.restore();
 // 水
 for(let y=shore-2;y<F+20;y+=6*u)for(let x=-150;x<W;x+=r(70,190)*u){const t=(y-shore)/(F-shore);let col=grad(S.water,t+r(-.12,.12));const m=Math.max(0,1-t*2.1)*(Math.abs(x-cx+40*u)<560*u?1:.35);col=mix(col,S.hill[0],m*.55*R());const yy=y+r(-3,3);brush(c,x,yy,x+r(90,280)*u,yy+r(-2,2),r(6,13)*u,col,{j:7,a:.8,bend:r(-3,3)})}
 for(let i=0;i<110;i++){const t=R(),y=shore+10*u+t*300*u,l=r(8,52)*u*(.4+t);brush(c,sx+r(-1,1)*(26+t*70)*u-l/2,y,sx+r(-1,1)*(26+t*70)*u+l/2,y,r(3,7)*u,S.sun[0],{a:.9,bend:0})}
 // 對岸
 for(let x=-10;x<W+20;x+=r(7,19)*u){const h=r(8,30)*u;R()<.32&&!S.night?(c.fillStyle=css(jit(pick(['#f3ece0','#e6d8cc','#d8dcd8']),8),.9),c.fillRect(x,shore-h*.8,r(10,24)*u,h)):dab(c,x,shore-h*.3,r(9,22)*u,pick(S.shore),.9,0,.7)}
 brush(c,-20,shore+4*u,W+20,shore+4*u,9*u,S.shore[2],{bend:0});
 if(S.night)for(let i=0;i<46;i++){const x=r(0,W),y=shore-r(-2,20)*u,l=r(40,190)*u;dab(c,x,y,r(2.5,5)*u,S.glint,1,0,1);dab(c,x,y,13*u,S.glint,.16,0,1);for(let j=0;j<l;j+=8*u)R()<.75&&brush(c,x-r(3,11)*u,shore+14*u+j,x+r(3,11)*u,shore+14*u+j,3*u,S.glint,{a:.55*(1-j/l)+.05,bend:0})}
 // 堤岸
 c.fillStyle=css(S.bank[0]);c.fillRect(0,F,W,H-F);
 for(let i=0;i<620;i++){const x=r(-60,W),y=F+r(0,b),t=(y-F)/b;brush(c,x,y,x+r(40,150)*u,y+r(-5,5),r(12,30)*u,mix(S.bank[0],S.bank[1],Math.min(1,t*1.2+r(-.1,.1))),{j:8,a:.6})}
 for(let q=0;q<4;q++){const y=F+(34+q*92)*u;brush(c,-20,y,W+20,y+r(-4,4),6*u,mix(S.bank[1],S.trunk,.35),{a:.55,bend:r(-3,3)});for(let x=(q%2?70:-20)*u+r(-20,20);x<W;x+=r(170,240)*u)brush(c,x,y+4,x+r(-5,5),y+88*u,5*u,mix(S.bank[1],S.trunk,.35),{a:.5})}
 brush(c,-20,F+5*u,W+20,F+5*u,14*u,mix(S.bank[0],'#ffffff',S.night?.18:.55),{bend:0});
 for(let x=0;x<W;x+=r(3,16)*u){const d=Math.abs(x-cx)/(W/2);if(R()<d*d*1.5)brush(c,x,F+6*u,x+r(-14,14)*u,F-r(14,60)*u*d,3*u,pick([S.shore[1],S.shore[0],S.hill[1]]),{d:2,a:.9})}
 seed(77);
 // 落花落葉
 for(let i=0;i<(S.fall.length?70*S.dens:0);i++){const y=F+Math.pow(R(),2)*b*.9,x=r(.0,1)*W;dab(c,x,y+4,r(5,11)*u,pick(S.fall),.95,r(-.5,.5),.5)}
 return}
 const wood_=(...a)=>part=='tree'?brush(...a):seedSkip(a);
 // 樹（四季同一棵）
 const tips=[],bx=W*tx,limb=(x,y,a,l,w,d)=>{const ex=x+Math.cos(a)*l,ey=y-Math.sin(a)*l;wood_(c,x,y,ex,ey,w*2,S.trunk,{solid:1,j:12,a:1,d:2.4,bend:r(-.09,.09)*l});if(d<5){const n=d<2?3:2;for(let i=0;i<n;i++)limb(ex,ey,a+(i-(n-1)/2)*r(.42,.72)+r(-.15,.15),l*r(.66,.82),w*.64,d+1)}if(d>2)tips.push([ex,ey,d]);if(d>3)tips.push([(x+ex)/2,(y+ey)/2,d])};
 seed(41);
 wood_(c,bx+24*u,F+20*u,bx-6*u,F-420*u,62*u,S.trunk,{solid:1,a:1,j:13,bend:18*u});wood_(c,bx-6*u,F-400*u,bx-40*u,F-800*u,48*u,S.trunk,{solid:1,a:1,j:13,bend:-14*u});
 limb(bx-40*u,F-780*u,2.3,165*u,15*u,0);limb(bx-36*u,F-770*u,1.6,215*u,17*u,0);limb(bx-20*u,F-700*u,.8,190*u,13*u,1);
 // 掛照片的長枝
 const lx=bx-585*u;wood_(c,bx-60*u,F-840*u,bx-340*u,F-985*u,20*u,S.trunk,{solid:1,a:1,j:12,bend:14*u});wood_(c,bx-330*u,F-980*u,lx,F-1000*u,11*u,S.trunk,{solid:1,a:1,j:12,bend:-8*u});
 for(let i=0;i<9;i++){const x=bx-(150+i*52)*u,y=F-(885+Math.min(i,4)*25)*u;wood_(c,x,y,x-r(20,50)*u,y-r(30,80)*u,5*u,S.trunk,{a:1});tips.push([x-30*u,y-50*u,4],[x,y-8*u,4])}
 seed(99);
 if(S.dens&&part=='tree')for(let L=0;L<3;L++)for(const[x,y]of tips)for(let i=0;i<13*S.dens;i++){const a=r(0,6.3),q=Math.sqrt(R())*62*u;dab(c,x+Math.cos(a)*q,y+Math.sin(a)*q*.8,r(5,name=='spring'?12:14)*u,S.leaf[(L==0?2:L==1?R()<.6?0:1:R()<.45?3:1)%4],r(.75,1))}
 else tips.forEach(([x,y],i)=>{const ox=r(-14,14),z=r(4,8),lit=R()<.42;part=='tree'?R()<.55&&dab(c,x+ox*u,y,z*u,pick(S.leaf),.8):lit&&(i%2==+part[1])&&(dab(c,x,y+12*u,22*u,S.glint,.2,0,1),dab(c,x,y+12*u,5.5*u,S.glint,1,0,1))})
}

// 白牆與窗（窗洞鏤空）
const HOLE={w:640,h:820};
function facade(c,k){const{W,H,u,b,tx}=DIM[k],F=H-b,w=HOLE.w*u,h=HOLE.h*u,x0=W/2-w/2,y0=F-h;seed(5);
 c.fillStyle='#f4f6f1';c.fillRect(0,0,W,H);
 for(let i=0;i<W*H/1500;i++){const x=r(-60,W),y=r(0,H);brush(c,x,y,x+r(40,140),y+r(-26,26),r(14,34),mix('#ffffff','#dfe8e2',Math.pow(R(),1.8)),{j:3,a:.5})}
 // 樹影
 seed(12);for(let g=0;g<34;g++){const gx=W-Math.pow(R(),1.3)*W*.75,gy=H-(k=='p'?1950:1250)+Math.pow(R(),1.4)*(k=='p'?900:620)-60;const f=.5+.5*(gx/W);for(let i=0;i<34;i++)dab(c,gx+r(-90,90)*u,gy+r(-60,60)*u,r(8,20)*u,'#b9d3cb',.26*f,r(.3,1.1),.5)}
 // 窗框
 const fr=44*u;for(const[a,e,g,j]of[[x0-fr/2,y0-fr,x0-fr/2,F],[x0+w+fr/2,y0-fr,x0+w+fr/2,F],[x0-fr,y0-fr/2,x0+w+fr,y0-fr/2]]){brush(c,a+7*u,e+8*u,g+7*u,j+8*u,fr*1.12,'#8fb3a7',{bend:0,a:.7});brush(c,a,e,g,j,fr,'#c6d9d0',{solid:1,bend:0,a:1,j:6})}
 // 窗台
 const s=30*u;for(let i=0;i<4;i++)brush(c,x0-fr*1.7,F+s*1.7+i*5*u,x0+w+fr*1.7,F+s*1.7+i*5*u,16*u,'#86aa9d',{bend:0,a:.6});
 for(let i=0;i<3;i++)brush(c,x0-fr*1.6,F+s*.55,x0+w+fr*1.6,F+s*.55,s*1.1,'#bcd2c8',{solid:1,bend:0,a:1,j:6});brush(c,x0-fr*1.6,F+5*u,x0+w+fr*1.6,F+5*u,10*u,'#ffffff',{bend:0,a:1,j:3});
 c.clearRect(x0,y0,w,h);}
function shutter(c){const w=320,h=820;seed(3);const g='#1f7a63';c.fillStyle=css(g);c.fillRect(0,0,w,h);
 for(let i=0;i<26;i++){const x=r(0,w);brush(c,x,-10,x+r(-6,6),h+10,28,g,{j:10,a:.6,bend:0})}
 for(const[a,b]of[[46,386],[430,774]]){c.fillStyle='#114c3e';c.fillRect(42,a,w-84,b-a);for(let y=a+4;y<b-10;y+=23){brush(c,44,y+16,w-44,y+16,8,'#0f4538',{bend:0,a:.9});brush(c,46,y+7,w-46,y+7,14,'#2b8c72',{bend:0,j:9,a:1});brush(c,48,y+2,w-48,y+2,4,'#6cbf9f',{bend:0,a:.8})}}
 for(const[x,y,X,Y]of[[38,40,38,h-40],[w-38,40,w-38,h-40]])brush(c,x,y,X,Y,5,'#0f4538',{bend:0,a:.7});
 brush(c,4,0,4,h,7,'#6cbf9f',{bend:0,a:.7});brush(c,w-4,0,w-4,h,8,'#0d3d32',{bend:0,a:.9});brush(c,0,4,w,4,7,'#6cbf9f',{bend:0,a:.7})}

function canvas(w,h,s,f){const e=document.createElement('canvas');e.width=w*s;e.height=h*s;const c=e.getContext('2d');c.scale(s,s);f(c);return e}
const ART={};
// 樹圖只裁出需要的範圍 [x,y,w,h]，手機比較省記憶體；CSS 的 --tx/--ty/--tw 要跟著改
const TREE={p:[180,200,810,1600],l:[1090,0,910,1040]};
const treeArt=(n,k,part)=>()=>{const[x,y,w,h]=TREE[k];return canvas(w,h,k=='p'?1.1:1,c=>{c.translate(-x,-y);scene(c,n,k,part)})};
for(const k in DIM){for(const n in SEASONS){ART[`${n}-${k}`]=()=>canvas(DIM[k].W,DIM[k].H,k=='p'?1.2:1,c=>scene(c,n,k));ART[`tree-${n}-${k}`]=treeArt(n,k,'tree')}for(const l of['l0','l1'])ART[`light-${l}-${k}`]=treeArt('winter',k,l)}
ART.boat=()=>canvas(124,92,1.5,c=>boat(c));ART['boat-night']=()=>canvas(124,92,1.5,c=>boat(c,1));ART.cloud=()=>canvas(340,130,1.2,cloud);ART.fish=()=>canvas(164,72,1.5,fish);
for(const k in DIM)ART[`wall-${k}`]=()=>canvas(DIM[k].W,DIM[k].H,k=='p'?1.2:1,c=>facade(c,k));
ART.shutter=()=>canvas(320,820,1.2,shutter);

// ── 窗景以下各段的插畫 ──
Object.assign(SEASONS,{dusk:{sky:['#5b6fae','#e59aa6','#fbd29a'],sun:['#fff1c4',.5,.30],hill:['#4a4f7f','#a9718c'],far:'#b98ba3',water:['#f4b79c','#4f6199'],glint:'#ffe9b0',shore:['#6a5a85','#8a6b8c','#55507c'],bank:['#8d86a3','#5c5a80'],trunk:'#3a3350',leaf:['#f7b9c6'],dens:1,fall:['#f7b9c6','#fde0e4']}});
for(const k in DIM)ART[`dusk-${k}`]=()=>canvas(DIM[k].W,DIM[k].H,1,c=>scene(c,'dusk',k));
// 可以無縫重複的圖：同一組亂數往四周各畫一次
const tile=(w,h,s,n,f,ys=[-1,0,1])=>()=>canvas(w,h,s,c=>{for(const j of ys)for(const i of[-1,0,1]){c.save();c.translate(i*w,j*h);seed(n);f(c,w,h);c.restore()}});
function leaf(c,x,y,s,a,col){c.save();c.translate(x,y);c.rotate(a);c.fillStyle=css(jit(col,8));c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(s*.55,-s*.5,s*1.3,0);c.quadraticCurveTo(s*.55,s*.5,0,0);c.fill();c.strokeStyle=css(mix(col,'#ffffff',.18),.5);c.lineWidth=1.2;c.beginPath();c.moveTo(s*.1,0);c.lineTo(s*1.1,0);c.stroke();c.restore()}
function blossom(c,x,y,s,cols=['#fbd3da','#f7b9c6','#fde8ea']){const a0=r(0,6.3),col=pick(cols);for(let i=0;i<5;i++){const a=a0+i*1.257;c.save();c.translate(x+Math.cos(a)*s*.55,y+Math.sin(a)*s*.55);c.rotate(a);c.fillStyle=css(jit(col,7),.96);c.beginPath();c.ellipse(0,0,s*.56,s*.44,0,0,6.3);c.fill();c.restore()}for(let i=0;i<7;i++){const a=r(0,6.3);dab(c,x+Math.cos(a)*s*.25,y+Math.sin(a)*s*.25,s*.07,'#d9577c',1,0,1)}dab(c,x,y,s*.13,'#f6cf5a',1,0,1)}
ART.ivy=tile(700,700,1,21,(c,w,h)=>{c.fillStyle='#114a3c';c.globalAlpha=1;if(!c._f){c._f=1;c.fillRect(-w,-h,w*3,h*3)}for(let i=0;i<1500;i++){const t=i/1500;leaf(c,r(0,w),r(0,h),r(20,40),r(.4,2.7),mix('#0f4437','#247259',t*.7+r(-.15,.3)))}},[-1,0,1]);
ART.ledge=tile(1000,190,1.2,22,(c,w)=>{for(let i=0;i<5;i++)brush(c,-20,34+i*9,w+20,34+i*9,15,mix('#e9e6d6','#b6bba6',i/4),{bend:0,a:1,j:6,solid:1});for(let x=30;x<w;x+=r(150,190))brush(c,x,28,x+r(-3,3),78,4,'#8c967f',{bend:0,a:.8});
 for(let g=0;g<13;g++){const x=g*w/13+r(-16,16),l=r(26,92);for(let i=0;i<l/5;i++)leaf(c,x+Math.sin(i*.7)*9,70+i*5,r(15,23),r(.3,2.8),pick(['#2b7d5f','#3f9a6a','#1f6a50']));if(g%2)for(let i=0;i<3;i++)blossom(c,x+r(-22,22),80+r(-6,l*.75),r(10,15))}});
function sprig(c){seed(33);const T='#6b4a45',pts=[];const limb=(x,y,a,l,w,d)=>{const ex=x+Math.cos(a)*l,ey=y+Math.sin(a)*l;brush(c,x,y,ex,ey,w,T,{solid:1,a:1,j:12,d:2.4,bend:r(-.1,.1)*l});for(let i=.3;i<1;i+=.22)d&&pts.push([x+(ex-x)*i+r(-8,8),y+(ey-y)*i+r(-8,8)]);pts.push([ex,ey]);if(d<4){limb(ex,ey,a+r(-.3,.1),l*.74,w*.68,d+1);if(d<3)limb(ex,ey,a+(d%2?-1:1)*r(.5,.9),l*.62,w*.5,d+2)}};
 limb(790,20,2.72,210,22,0);limb(640,70,2.1,130,10,1);limb(700,40,3.1,150,10,1);
 for(const[x,y]of pts)for(let i=0;i<3;i++)leaf(c,x,y,r(12,20),r(0,6.3),pick(['#8fb66a','#b3c77e','#9a6b52']));
 for(let L=0;L<2;L++)for(const[x,y]of pts)for(let i=0;i<3;i++){const a=r(0,6.3),q=r(0,34);blossom(c,x+Math.cos(a)*q,y+Math.sin(a)*q,r(12,21))}}
ART.sprig=()=>canvas(800,520,1.2,sprig);
ART.air=()=>canvas(1100,1700,.55,c=>{seed(51);c.fillStyle='#d3ece4';c.fillRect(0,0,1100,900);c.fillStyle='#fadcd8';c.fillRect(0,900,1100,800);const S=['#a9dbe0','#d3ece4','#f8e6dc','#fbd9d6'];for(let y=-20;y<1720;y+=16)for(let x=-200;x<1200;x+=r(120,240)){const yy=y+r(-14,14);brush(c,x,yy,x+r(260,520),yy+r(-20,20),r(30,54),grad(S,y/1700+r(-.05,.05)),{j:5,a:.7,d:4})}
 for(let g=0;g<9;g++){const x=r(0,1100),y=90+g*175+r(-30,30),W=r(130,240);for(let i=0;i<60;i++){const f=r(-1,1);dab(c,x+f*W,y-Math.cos(f*1.5)*r(0,W*.28),r(20,W*.24),'#ffffff',.34,0,.5)}}});
ART.linen=tile(600,600,1,61,(c,w,h)=>{if(!c._f){c._f=1;c.fillStyle='#e9efe4';c.fillRect(-w,-h,w*3,h*3)}for(let i=0;i<260;i++){const x=r(0,w),y=r(0,h);brush(c,x,y,x+r(60,160),y+r(-10,10),r(14,30),mix('#f3f5ec','#d3e2d6',R()),{j:3,a:.5})}for(let i=0;i<3;i++)for(let j=0;j<4;j++){const x=i*200+(j%2?100:0)+r(-12,12),y=j*150+40+r(-12,12);blossom(c,x,y,8,['#f4c3cd','#f9d9dd']);leaf(c,x+8,y+9,13,.9,'#8fb897');leaf(c,x-8,y+9,13,2.3,'#8fb897')}});
ART.drape=tile(1200,800,.9,71,(c,w,h)=>{for(let x=-40;x<w+40;x+=5){const t=(Math.sin(x/w*6.283*9)+Math.sin(x/w*6.283*4+1)*.5+1.5)/3;brush(c,x,-260,x+r(-3,3),h+260,13,mix('#c9553f','#f29a6b',t),{j:6,a:.75,bend:0,d:4})}},[0]);
const wave=(n,a,b,top)=>tile(1200,210,1,n,(c,w,h)=>{const f=x=>26+Math.sin(x/w*6.283*5)*13+Math.sin(x/w*6.283*2+n)*9;c.fillStyle=css(a);c.beginPath();c.moveTo(0,h);for(let x=0;x<=w;x+=6)c.lineTo(x,f(x));c.lineTo(w,h);c.fill();for(let i=0;i<330;i++){const x=r(0,w),t=R(),y=f(x)+12+t*(h-30);brush(c,x,y,x+r(50,150),y+r(-5,5),r(6,15),mix(a,b,t+r(-.25,.25)),{j:7,a:.75})}for(let x=0;x<w;x+=r(14,30)){brush(c,x,f(x)+3,x+34,f(x+34)+3,r(4,8),top,{a:.95,bend:0})}},[0]);
ART.wave1=wave(5,'#9ad3cf','#68b7ba','#eef8f0');ART.wave2=wave(6,'#4fa3ab','#2d7f8f','#d5f0ec');
ART.edge=tile(1200,70,1,81,(c,w,h)=>{const f=x=>27+Math.sin(x/w*6.283*3)*9+Math.sin(x/w*6.283*7+1)*4;c.fillStyle='#000';c.beginPath();c.moveTo(0,h);for(let x=0;x<=w;x+=6)c.lineTo(x,f(x)+5);c.lineTo(w,h);c.fill();for(let x=0;x<w;x+=2.5){const l=r(40,150);brush(c,x,f(x)+r(2,12),x+l,f(x+l)+r(2,12),r(3,10),'#000000',{j:0,a:1,d:2,bend:0})}},[0]);
// 小圖示
ART.rings=()=>canvas(200,160,1.4,c=>{seed(3);for(const[x,y,k]of[[76,98,'#e7ad3e'],[124,98,'#f0c463']])for(let i=0;i<150;i++){const a=r(0,6.3),R0=r(36,44);dab(c,x+Math.cos(a)*R0,y+Math.sin(a)*R0,r(3,6),mix(k,a>3.4&&a<5.4?'#fff6d0':'#b87420',r(0,.5)),.95,a+1.57,.4)}for(let i=0;i<8;i++)leaf(c,124,54,22,-2.9+i*.38,i%2?'#dff3f4':'#a8dbe2');dab(c,124,44,10,'#ffffff',1,0,.8)});
ART.feast=()=>canvas(220,160,1.4,c=>{seed(4);for(let i=0;i<60;i++)dab(c,110+r(-64,64),142+r(-4,4),r(8,18),'#7e9d91',.16,0,.3);for(const[x,y]of[[78,66],[112,56],[146,66],[95,76],[130,76]]){blob(c,x,y,23,'#e9a24a');for(let i=0;i<36;i++){const a=r(0,6.3),q=r(0,18);dab(c,x+Math.cos(a)*q,y+Math.sin(a)*q,r(2,5),pick(['#f5c579','#d98a32','#fbe3b0']),.9)}}c.save();c.clip(poly([[34,80],[34,80],[60,142],[110,148],[160,142],[186,80],[186,80]]));c.fillStyle='#f7faf5';c.fillRect(0,0,220,160);for(let i=0;i<80;i++){const x=r(30,180),y=r(80,145);brush(c,x,y,x+30,y+r(-3,3),9,mix('#ffffff','#cfe0da',x/190),{j:3,a:.7})}brush(c,30,98,190,98,8,'#1f7a63',{bend:12,a:1});c.restore();brush(c,32,81,188,81,6,'#dbe8e2',{bend:0,a:1})});
const wheel=(c,x,y)=>{blob(c,x,y,17,'#2a2f36');blob(c,x,y,8,'#c9d2d3')};
const car=(kind)=>()=>canvas(230,150,1.3,c=>{seed(9);const bus=kind=='bus',col={bus:'#2f8f86',taxi:'#f2b62e',car:'#d8573f'}[kind];for(let i=0;i<50;i++)dab(c,115+r(-92,92),130+r(-3,3),r(8,18),'#24483c',.13,0,.3);
 const p=bus?poly([[16,26],[16,26],[18,18],[200,18],[214,28],[216,76],[216,122],[216,122],[16,122],[16,122]]):poly([[14,112],[14,112],[14,84],[52,74],[76,40],[150,40],[178,74],[214,84],[216,112],[216,112]]);
 c.save();c.clip(p);c.fillStyle=col;c.fillRect(0,0,230,150);for(let i=0;i<90;i++){const x=r(0,210),y=r(10,120);brush(c,x,y,x+36,y+r(-3,3),9,mix(col,y<60?'#ffffff':'#0c2c2c',r(0,.18)),{j:5,a:.6})}if(bus){brush(c,0,92,230,92,12,'#f6f3e8',{bend:0,a:1})}c.restore();
 c.fillStyle='#d7eef0';if(bus)for(let i=0;i<4;i++)c.fillRect(30+i*36,34,28,36);else{c.fill(poly([[66,72],[66,72],[84,48],[108,48],[108,72],[108,72]]));c.fill(poly([[116,72],[116,72],[116,48],[146,48],[164,72],[164,72]]))}
 if(bus){c.fillStyle='#bfe3e6';c.fillRect(178,34,30,44);c.fillStyle='#ffd98a';c.fillRect(206,98,10,9)}else{c.fillStyle='#fff1c4';c.fillRect(203,88,11,9);if(kind=='taxi'){c.fillStyle='#fff6d8';c.fillRect(100,28,30,13)}}
 wheel(c,56,120);wheel(c,174,120)});
ART.bus=car('bus');ART.taxi=car('taxi');ART.car=car('car');
ART.round=()=>canvas(170,170,1.2,c=>{seed(13);for(let i=0;i<50;i++){const a=r(0,6.3);dab(c,88+Math.cos(a)*r(0,58),94+Math.sin(a)*r(0,58),16,'#7a2c20',.07,0,1)}for(let i=0;i<10;i++){const a=i*.628;blob(c,85+Math.cos(a)*66,85+Math.sin(a)*66,13,i%2?'#8d5a3c':'#a06a46')}blob(c,85,85,57,'#fffaf0');for(let i=0;i<70;i++){const a=r(0,6.3),q=r(0,46);brush(c,85+Math.cos(a)*q-12,85+Math.sin(a)*q,85+Math.cos(a)*q+14,85+Math.sin(a)*q+r(-3,3),8,mix('#ffffff','#efe3d2',R()),{j:3,a:.6})}for(let i=0;i<10;i++){const a=i*.628;blob(c,85+Math.cos(a)*43,85+Math.sin(a)*43,7,'#dfe9e2')}});
// 手繪地圖：淡水河在左，路從捷運站往北到嘉廬。ROAD 和 index.html 的路線相同
const ROAD='M655 1300C590 1190 640 1090 560 960S430 760 480 610S410 380 440 240';
function house(c,x,y,s,wall,roof){c.fillStyle=css(wall);c.fillRect(x-s*.5,y-s*.55,s,s*.55);brush(c,x+s*.3,y-s*.5,x+s*.3,y,s*.34,mix(wall,'#8b7a70',.25),{bend:0,a:.7});c.fillStyle=css(roof);c.fill(poly([[x-s*.66,y-s*.5],[x-s*.66,y-s*.5],[x-s*.3,y-s],[x+s*.3,y-s],[x+s*.66,y-s*.5],[x+s*.66,y-s*.5]]));c.fillStyle='#4f6a6a';for(const f of[-.28,.04])c.fillRect(x+f*s,y-s*.36,s*.15,s*.2)}
ART.map=()=>canvas(900,1450,1.1,c=>{const W=900,H=1450,road=new Path2D(ROAD);seed(91);
 c.fillStyle='#a9cf9b';c.fillRect(0,0,W,H);for(let i=0;i<1500;i++){const x=r(-40,W),y=r(0,H);brush(c,x,y,x+r(40,130),y+r(-22,22),r(16,36),mix('#c5dda6','#7fb88a',R()*.6+x/W*.4),{j:7,a:.6})}
 const shore=y=>{const t=y/H;return 260+Math.sin(t*5.2+.4)*60+t*200-(y<220?(220-y)*.9:0)};
 const pts=[[-60,-40]];for(let y=-40;y<=H+40;y+=30)pts.push([shore(y),y]);pts.push([-60,H+40]);const river=poly(pts);c.save();c.lineWidth=34;c.strokeStyle='#f0e6c8';c.stroke(river);c.clip(river);c.fillStyle='#6fc0c4';c.fillRect(0,0,W,H);
 for(let y=0;y<H;y+=9)for(let x=-100;x<620;x+=r(70,170)){const t=x/560;brush(c,x,y+r(-5,5),x+r(80,220),y+r(-7,7),r(8,17),mix('#4fa9b4','#a7ddd5',t+r(-.25,.2)),{j:7,a:.75})}for(let i=0;i<90;i++){const x=r(0,520),y=r(0,H);brush(c,x,y,x+r(16,44),y,4,'#f4fbf4',{bend:-4,a:.8})}c.restore();
 // 對岸觀音山
 const m=poly([[-40,1010],[-40,1010],[-20,820],[30,700],[70,660],[100,690],[150,800],[200,930],[170,1020],[60,1080],[-40,1090],[-40,1090]]);c.save();c.lineWidth=16;c.strokeStyle='#d9e6c0';c.stroke(m);c.clip(m);c.fillStyle='#4f9a80';c.fillRect(0,0,400,H);for(let i=0;i<330;i++){const x=r(-40,210),y=r(650,1080),s=x<75?-1:1;brush(c,x,y,x+s*r(16,40),y+r(26,54),r(8,16),mix('#3f8a72','#9acb9c',(s>0?.55:.1)+r(-.15,.3)),{j:7,a:.8})}c.restore();
 // 樹和房子
 const near=(x,y)=>{for(const[a,b]of[[0,0],[46,0],[-46,0],[0,46],[0,-40]])if(c.isPointInStroke(road,(x+a)*1.1,(y+b)*1.1))return 1;return 0};c.lineWidth=70;const put=[];
 for(let i=0;i<230;i++){const y=r(30,H-10),x=r(shore(y)+50,W);if(!near(x,y))put.push([y,x,R()<(y>650?.42:.13)])}
 put.sort((a,b)=>a[0]-b[0]);
 c.lineCap='round';for(const[w,k]of[[58,'#8fa987'],[50,'#f7f0dc']]){c.lineWidth=w;c.strokeStyle=k;c.stroke(road)}
 for(const[y,x,h]of put)if(h)house(c,x,y,r(36,54),pick(['#f6efe2','#efdccb','#e5ebe2']),pick(['#c5573c','#a8483a','#4d8a82','#d98a4a']));else{for(let i=0;i<26;i++){const a=r(0,6.3),q=Math.sqrt(R())*r(16,26);dab(c,x+Math.cos(a)*q,y-20+Math.sin(a)*q*.9,r(5,10),pick(R()<.22?['#f7b9c6','#f9d3d9']:['#2f8a5f','#4da56c','#1f6f4f','#7cc07b']),.95)}}
 // 紅毛城
 const fx=625,fy=640;for(let i=0;i<40;i++)dab(c,fx+r(-70,70),fy+r(-4,12),r(10,20),'#4da56c',.8);c.fillStyle='#b2432f';c.fillRect(fx-50,fy-88,100,90);for(let i=0;i<40;i++){const y=fy-r(0,84),x=fx+r(-50,20);brush(c,x,y,x+28,y,6,mix('#c8563c','#98351f',R()),{bend:0,a:.7})}for(let i=0;i<5;i++){c.fillStyle='#b2432f';c.fillRect(fx-50+i*22,fy-100,13,14)}c.fillStyle='#f6e6cf';for(const[a,b]of[[-30,-60],[8,-60],[-30,-28],[8,-28]])c.fill(new Path2D(`M${fx+a} ${fy+b+20}v-12a10 10 0 0 1 20 0v12z`));
 // 捷運站
 const sx=735,sy=1250;c.fillStyle='#b9573f';c.fillRect(sx-80,sy-42,160,46);for(let i=0;i<5;i++){c.fillStyle='#fbe9cf';c.fill(new Path2D(`M${sx-70+i*30} ${sy+4}v-22a10 10 0 0 1 20 0v22z`))}for(const[a,w,h]of[[0,190,26],[0,110,52]]){c.fillStyle=a||h>40?'#8f3a2b':'#a8483a';c.fill(poly([[sx-w/2,sy-40-(h>40?22:0)],[sx-w/2,sy-40-(h>40?22:0)],[sx-w/2+30,sy-40-h],[sx+w/2-30,sy-40-h],[sx+w/2,sy-40-(h>40?22:0)],[sx+w/2,sy-40-(h>40?22:0)]]))}
 // 會場的花園
 for(let i=0;i<70;i++){const a=r(0,6.3),q=r(66,112);const x=440+Math.cos(a)*q*1.15,y=170+Math.sin(a)*q*.75;dab(c,x,y,r(10,19),pick(['#2f8a5f','#4da56c','#1f6f4f']),.95)}for(let i=0;i<30;i++){const a=r(0,6.3),q=r(66,112);blossom(c,440+Math.cos(a)*q*1.15,170+Math.sin(a)*q*.75,r(8,13))}blob(c,440,170,62,'#dcebc2')
});
ART.meadow=tile(700,700,1,62,(c,w,h)=>{if(!c._f){c._f=1;c.fillStyle='#9cc98f';c.fillRect(-w,-h,w*3,h*3)}for(let i=0;i<420;i++){const x=r(0,w),y=r(0,h);brush(c,x,y,x+r(-16,16),y-r(34,70),r(10,22),mix('#b9d98f','#6fb383',R()),{j:6,a:.55})}for(let i=0;i<230;i++){const x=r(0,w),y=r(0,h);brush(c,x,y,x+r(-7,7),y-r(12,24),3,mix('#4f9a63','#d3e8a2',R()),{d:2,a:.9})}for(let i=0;i<34;i++)blossom(c,r(0,w),r(0,h),r(7,13),pick([['#fbd3da','#f7b9c6'],['#ffffff','#f6f3e6'],['#fff0b8','#f9dd84']]))});
ART.floor=tile(600,600,.8,63,(c,w,h)=>{for(let y=0;y<h;y+=50){const o=(y/50%3)*90;for(let x=0;x<w;x+=200){const k=mix('#efd2a4','#d9ac75',R());for(let i=0;i<5;i++)brush(c,x+o-8,y+5+i*10,x+o+208,y+5+i*10,13,k,{bend:0,j:7,a:.9,solid:1});brush(c,x+o,y,x+o,y+50,2.5,'#a87a4c',{bend:0,a:.7})}brush(c,-10,y,w+10,y,2.5,'#a87a4c',{bend:0,a:.7})}});
