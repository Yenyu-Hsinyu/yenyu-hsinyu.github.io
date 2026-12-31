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
