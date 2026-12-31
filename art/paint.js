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

const CATS={a:{base:'#ea8f35',dark:'#c2621c',light:'#fff3e0',belly:'#fff6e8',eye:'#7fae3c',ear:'#f6b7a0',stripe:1},b:{base:'#5b6475',dark:'#363d4c',light:'#8791a3',belly:'#f4f3ee',eye:'#e8b530',ear:'#d9a3a3',stripe:0}};
const head=()=>{const q=new Path2D();q.moveTo(66,96);q.bezierCurveTo(58,62,56,34,62,14);q.bezierCurveTo(84,22,104,38,120,54);q.bezierCurveTo(140,49,162,49,180,54);q.bezierCurveTo(196,38,216,22,238,14);q.bezierCurveTo(244,34,242,62,234,96);q.bezierCurveTo(256,132,244,176,206,194);q.bezierCurveTo(172,208,128,208,94,194);q.bezierCurveTo(56,176,44,132,66,96);q.closePath();return q};
const body=()=>{const q=new Path2D();q.moveTo(84,150);q.bezierCurveTo(62,214,40,290,34,362);q.bezierCurveTo(28,412,52,434,88,434);q.lineTo(212,434);q.bezierCurveTo(248,434,272,412,266,362);q.bezierCurveTo(260,290,238,214,216,150);q.closePath();return q};
function fur(c,path,C,n,dir,box=[20,0,280,440]){c.save();c.clip(path);c.fillStyle=css(C.base);c.fillRect(0,0,300,440);for(let i=0;i<n;i++){const x=r(box[0],box[2]),y=r(box[1],box[3]),[dx,dy]=dir(x,y),lit=Math.max(0,Math.min(1,(175-x)/190+.1));brush(c,x,y,x+dx*r(14,30),y+dy*r(14,30),r(6,13),mix(mix(C.base,C.dark,.55),mix(C.base,C.light,.35),lit+r(-.15,.15)),{d:2.2,j:8,a:.7})}}
function cat(c,id,view,shut,part){const C=CATS[id];seed(id=='a'?21:22);
 if(part!='head'){fur(c,body(),C,420,(x,y)=>[(x-150)/160,.9]);
 if(view=='back'){if(C.stripe)for(let i=0;i<6;i++){const y=236+i*32;for(const s of[-1,1])brush(c,150+s*30,y,150+s*(74+i*8),y+22,12-i*.6,C.dark,{d:2,a:.85,bend:-s*7})}
  brush(c,150,200,150,424,C.stripe?16:26,C.dark,{d:2,a:.6,bend:0});c.restore()}
 else{c.fillStyle=css(mix(C.belly,C.base,.12));c.fill(poly([[108,170],[108,170],[104,260],[118,340],[150,372],[182,340],[196,260],[192,170],[192,170]]));for(let i=0;i<150;i++){const y=r(180,350),w=y<270?46:Math.max(8,46-(y-270)*.45);const x=150+r(-w,w);brush(c,x,y,x+r(-4,4),y+r(14,26),9,mix(C.belly,C.base,r(0,.12)),{d:2,j:6})}
  if(C.stripe)for(let i=0;i<4;i++)for(const s of[-1,1]){const y=270+i*36;brush(c,150+s*62,y,150+s*(108+i*4),y+14,10,C.dark,{d:2,a:.8})}
  for(const s of[-1,1]){brush(c,150+s*66,320,150+s*56,434,3,C.dark,{d:2,a:.7,bend:-s*10})}brush(c,150,318,150,434,3,mix(C.belly,C.dark,.45),{d:2,a:.7,bend:0});c.restore();
  for(const s of[-1,1]){c.save();c.beginPath();c.ellipse(150+s*31,420,30,17,0,0,7);c.clip();c.fillStyle=css(C.belly);c.fillRect(80,390,140,50);for(let i=0;i<16;i++){const x=150+s*31+r(-28,28);brush(c,x,404,x,436,7,mix(C.belly,C.base,r(0,.2)),{d:2,j:5})}c.restore();for(const t of[-9,9])brush(c,150+s*31+t,424,150+s*31+t,434,2.5,C.dark,{d:2,a:.7,bend:0})}}
 }
 if(part=='body')return;
 // 頭
 seed(id=='a'?51:52);
 c.save();c.shadowColor=css(C.dark,.55);c.shadowBlur=16;c.shadowOffsetY=9;c.fillStyle=css(C.base);c.fill(head());c.restore();
 fur(c,head(),C,260,(x,y)=>[(x-150)/90,(y-90)/90],[40,0,260,210]);
 if(view=='back'){if(C.stripe)for(const s of[-1,0,1])brush(c,150+s*24,60,150+s*30,128-Math.abs(s)*14,11,C.dark,{d:2,a:.85,bend:0});for(const s of[-1,1])brush(c,150+s*84,26,150+s*56,84,20,mix(C.base,C.dark,.6),{d:2,a:.55});c.restore();return}
 for(const s of[-1,1]){c.fillStyle=css(C.ear);c.fill(poly([[150+s*78,78],[150+s*78,78],[150+s*80,32],[150+s*46,60],[150+s*46,60]]));for(let i=0;i<8;i++)brush(c,150+s*r(52,76),80,150+s*r(62,80),r(44,60),4,C.belly,{d:2,a:.6})}
 if(C.stripe)for(const s of[-1,0,1])brush(c,150+s*20,56,150+s*16,96-Math.abs(s)*8,9,C.dark,{d:2,a:.9,bend:0});
 for(const s of[-1,1]){c.fillStyle=css(mix(C.belly,C.base,.08));c.beginPath();c.ellipse(150+s*18,174,27,21,0,0,7);c.fill()}for(let i=0;i<70;i++){const a=r(0,6.3),q=Math.sqrt(R()),x=150+Math.cos(a)*q*44,y=172+Math.sin(a)*q*25;brush(c,x,y,x+(x-150)*.25,y+8,8,mix(C.belly,C.base,r(0,.1)),{d:2,j:5})}
 if(!C.stripe)for(let i=0;i<22;i++){const y=r(74,160),w=3+(y-74)*.16;brush(c,150+r(-w,w),y,150+r(-w,w),y+16,6,C.belly,{d:2,j:5})}
 if(C.stripe)for(const s of[-1,1])for(const y of[140,160])brush(c,150+s*96,y,150+s*68,y+4,7,C.dark,{d:2,a:.8,bend:0});
 c.restore();
 for(const s of[-1,1]){const x=150+s*42,y=134;if(shut){c.strokeStyle=css('#2a201c');c.lineWidth=5;c.lineCap='round';c.beginPath();c.arc(x,y-6,15,.35,2.8);c.stroke();continue}
  c.fillStyle='#2a201c';c.beginPath();c.ellipse(x,y,20,21,0,0,7);c.fill();c.fillStyle=C.eye;c.beginPath();c.ellipse(x,y,16.5,18,0,0,7);c.fill();c.fillStyle='#1a1412';c.beginPath();c.ellipse(x,y,10.5,14.5,0,0,7);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(x-5,y-7,5,0,7);c.arc(x+5,y+6,2.4,0,7);c.fill()}
 c.fillStyle='#d8777a';c.fill(poly([[139,158],[139,158],[161,158],[150,171],[150,171]]));c.strokeStyle=css('#54362e',.9);c.lineWidth=3.2;c.lineCap='round';c.beginPath();c.moveTo(150,169);c.quadraticCurveTo(148,182,134,181);c.moveTo(150,169);c.quadraticCurveTo(152,182,166,181);c.stroke();
 c.strokeStyle='rgba(255,255,255,.9)';c.lineWidth=1.8;for(const s of[-1,1])for(const[a,b]of[[-6,-8],[2,2],[10,13]]){c.beginPath();c.moveTo(150+s*50,170+a*.6);c.quadraticCurveTo(150+s*90,164+a,150+s*124,170+b);c.stroke()}}
function tail(c,id){const C=CATS[id];seed(31);c.save();if(id=='b'){c.translate(200,0);c.scale(-1,1)}const P=t=>{const m=1-t,q=[[44,10],[16,130],[70,262],[150,196]];return[0,1].map(i=>m*m*m*q[0][i]+3*m*m*t*q[1][i]+3*m*t*t*q[2][i]+t*t*t*q[3][i])};
 for(let pass=0;pass<2;pass++)for(let i=0;i<60;i++){const[a,b]=P(i/60),[x,y]=P(Math.min(1,(i+3)/60)),w=30-Math.abs(i/60-.4)*10;const tip=i>50;let col=tip?(C.stripe?C.dark:C.belly):C.stripe&&i%12<4&&i>8?C.dark:C.base;pass?brush(c,a,b,x,y,w,col,{d:2.2,j:12,a:.7,bend:0}):(c.strokeStyle=css(col),c.lineWidth=w,c.lineCap='round',c.beginPath(),c.moveTo(a,b),c.lineTo(x,y),c.stroke())}c.restore()}
// 配件：畫在兩隻貓的合併畫布 560x440（a 在 0、b 在 260）
function scarf(c){seed(8);const red='#d8412f';for(const x of[150,410]){c.save();c.beginPath();c.ellipse(x,198,74,27,0,0,7);c.clip();c.fillStyle=red;c.fillRect(0,0,600,440);for(let i=0;i<50;i++){const a=x+r(-74,74);brush(c,a,170,a+9,226,8,i%7<2?'#fbe9d2':red,{d:2,j:14})}c.restore()}
 const q=poly([[196,190],[196,190],[280,226],[366,188],[366,216],[280,258],[196,220],[196,220]]);c.save();c.clip(q);c.fillStyle=red;c.fillRect(0,0,600,440);for(let i=0;i<60;i++){const a=r(190,370);brush(c,a,186,a+9,262,8,Math.floor(a/14)%4==0?'#fbe9d2':red,{d:2,j:14})}c.restore()}
function wed(c){seed(9);// 領結
 const X=150,Y=206;for(const s of[-1,1]){c.fillStyle='#14493c';c.fill(poly([[X,Y],[X,Y],[X+s*50,Y-27],[X+s*56,Y],[X+s*50,Y+27],[X,Y],[X,Y]]));for(let i=0;i<9;i++)brush(c,X+s*8,Y+r(-4,4),X+s*46,Y+r(-18,18),5,'#1f7a63',{d:2,a:.6})}blob(c,X,Y,11,'#0f3a30');
 // 頭紗與花
 const B=410;for(let i=0;i<120;i++){const s=i%2?1:-1,f=R();c.strokeStyle=`rgba(255,255,255,${r(.15,.5)})`;c.lineWidth=r(1.5,5);c.beginPath();c.moveTo(B+s*r(30,64),r(56,74));c.bezierCurveTo(B+s*(110+f*16),110,B+s*(112+f*20),220,B+s*(118+f*28),r(330,420));c.stroke()}
 for(let i=0;i<9;i++){const t=(i-4)/4,x=B+t*62,y=60+Math.abs(t)*Math.abs(t)*14;for(let j=0;j<4;j++)dab(c,x+r(-12,12),y+r(-6,12),7,'#4f9a80',1);const col=pick(['#ffffff','#f7b9c6','#f090a8']);for(let j=0;j<6;j++)dab(c,x+Math.cos(j)*7,y+Math.sin(j)*7,8,col,1,j,.7);dab(c,x,y,4,'#f6bf45',1,0,1)}}
function nap(c){const C=CATS.a;seed(61);const q=new Path2D();q.moveTo(20,196);q.bezierCurveTo(10,90,110,50,220,56);q.bezierCurveTo(340,60,400,120,392,196);q.closePath();c.save();c.clip(q);c.fillStyle=C.base;c.fillRect(0,0,420,220);for(let i=0;i<420;i++){const x=r(10,400),y=r(40,200);brush(c,x,y,x+r(14,30),y+(x-200)*.05+8,10,mix(C.base,y>150?C.dark:C.light,r(0,.4)),{d:2.2,j:8,a:.7})}for(let i=0;i<6;i++)brush(c,190+i*32,58+i*i*2,200+i*34,110+i*6,12,C.dark,{d:2,a:.85,bend:8});c.restore();
 c.save();c.translate(-10,40);c.scale(.78,.78);c.translate(30,0);cat2head(c);c.restore();
 for(let i=0;i<40;i++){const t=i/40,x=380-t*250,y=182+Math.sin(t*3)*10;c.strokeStyle=css(i%9<3?C.dark:C.base);c.lineWidth=26;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(x-8,y);c.stroke();brush(c,x,y,x-14,y,24,i%9<3?C.dark:C.base,{d:2,j:12,a:.7,bend:0})}}
function cat2head(c){c.save();c.beginPath();c.rect(0,0,300,206);c.clip();const o=document.createElement('canvas');o.width=600;o.height=880;const x=o.getContext('2d');x.scale(2,2);x.beginPath();x.save();x.clip(head());cat(x,'a','front',1);x.restore();c.drawImage(o,0,0,300,440);c.restore()}
function canvas(w,h,s,f){const e=document.createElement('canvas');e.width=w*s;e.height=h*s;const c=e.getContext('2d');c.scale(s,s);f(c);return e}
const ART={};
// 樹圖只裁出需要的範圍 [x,y,w,h]，手機比較省記憶體；CSS 的 --tx/--ty/--tw 要跟著改
const TREE={p:[180,200,810,1600],l:[1090,0,910,1040]};
const treeArt=(n,k,part)=>()=>{const[x,y,w,h]=TREE[k];return canvas(w,h,k=='p'?1.1:1,c=>{c.translate(-x,-y);scene(c,n,k,part)})};
for(const k in DIM){for(const n in SEASONS){ART[`${n}-${k}`]=()=>canvas(DIM[k].W,DIM[k].H,k=='p'?1.2:1,c=>scene(c,n,k));ART[`tree-${n}-${k}`]=treeArt(n,k,'tree')}for(const l of['l0','l1'])ART[`light-${l}-${k}`]=treeArt('winter',k,l)}
ART.boat=()=>canvas(124,92,1.5,c=>boat(c));ART['boat-night']=()=>canvas(124,92,1.5,c=>boat(c,1));ART.cloud=()=>canvas(340,130,1.2,cloud);ART.fish=()=>canvas(164,72,1.5,fish);
for(const k in DIM)ART[`wall-${k}`]=()=>canvas(DIM[k].W,DIM[k].H,k=='p'?1.2:1,c=>facade(c,k));
ART.shutter=()=>canvas(320,820,1.2,shutter);
for(const i of'ab'){ART[`cat-${i}-front`]=()=>canvas(300,440,1.4,c=>cat(c,i,'front'));for(const v of['back','front']){ART[`cat-${i}-body-${v}`]=()=>canvas(300,440,1.4,c=>cat(c,i,v,0,'body'));ART[`cat-${i}-head-${v}`]=()=>canvas(300,230,1.4,c=>cat(c,i,v,0,'head'))}ART[`cat-${i}-head-blink`]=()=>canvas(300,230,1.4,c=>cat(c,i,'front',1,'head'));ART[`tail-${i}`]=()=>canvas(200,260,1.4,c=>tail(c,i))}
ART.scarf=()=>canvas(560,440,1.4,scarf);ART.wedding=()=>canvas(560,440,1.4,wed);ART.nap=()=>canvas(420,220,2,nap);
